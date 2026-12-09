from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.db import IntegrityError
from rest_framework.test import APITestCase

from .models import Grievance, GrievanceUpdates


class DashboardGrievanceTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.users = {}
        for i, (name, role) in enumerate([
            ("admin", "admin"), ("assigned", "official"),
            ("other", "official"), ("resident", "resident")
        ], 1):
            self.users[name] = User.objects.create(
                username=name, full_name=name, role=role,
                phone=f"900000000{i}", email=f"{name}@example.test"
            )
        self.grievance = Grievance.objects.create(
            user=self.users["resident"], assigned_to=self.users["assigned"],
            title="Water problem", description="No supply", category="WATER",
            reference_id="GRV-TEST000001"
        )
        self.detail = f"/grievances/manage-grievance/{self.grievance.pk}/details"
        self.update = f"/grievances/{self.grievance.pk}/updates/"
        self.list_url = "/grievances/manage-grievance"
        self.payload = {"new_status": "IN_PROGRESS", "message": "Inspection done"}

    def auth(self, name):
        self.client.force_authenticate(user=self.users[name])

    def test_detail_and_list_permissions(self):
        for name, expected in [("admin", 200), ("assigned", 200), ("other", 403), ("resident", 403)]:
            self.auth(name)
            self.assertEqual(self.client.get(self.detail).status_code, expected)
        self.auth("other")
        self.assertEqual(self.client.get(self.list_url).data["count"], 0)
        self.auth("admin")
        result = self.client.get(self.list_url, {"search": self.grievance.reference_id, "category": "ROAD"})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.data["count"], 1)
        self.assertEqual(result.data["results"]["grievances"][0]["id"], self.grievance.pk)

    def test_admin_edit_and_delete(self):
        for name in ["assigned", "other", "resident"]:
            self.auth(name)
            self.assertEqual(self.client.patch(self.detail, {"title": "Changed"}, format="json").status_code, 403)
            self.assertEqual(self.client.delete(self.detail).status_code, 403)
        self.auth("admin")
        self.assertEqual(self.client.patch(self.detail, {"status": "RESOLVED"}, format="json").status_code, 400)
        response = self.client.patch(self.detail, {"title": "Edited", "priority": "HIGH"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["grievances"]["title"], "Edited")
        self.assertEqual(self.client.post(self.update, self.payload, format="json").status_code, 201)
        self.assertEqual(self.client.delete(self.detail).status_code, 204)
        self.assertFalse(Grievance.objects.filter(pk=self.grievance.pk).exists())
        self.assertFalse(GrievanceUpdates.objects.filter(grievance_id=self.grievance.pk).exists())

    def test_update_permissions_and_history(self):
        for name in ["other", "resident"]:
            self.auth(name)
            self.assertEqual(self.client.post(self.update, self.payload, format="json").status_code, 403)
        self.auth("assigned")
        response = self.client.post(self.update, {
            **self.payload, "old_status": "RESOLVED", "updated_by": self.users["admin"].pk
        }, format="json")
        self.assertEqual(response.status_code, 201)
        update = GrievanceUpdates.objects.get(grievance=self.grievance)
        self.assertEqual(update.old_status, "PENDING")
        self.assertEqual(update.updated_by, self.users["assigned"])
        self.grievance.refresh_from_db()
        self.assertEqual(self.grievance.status, "IN_PROGRESS")
        self.assertEqual(self.client.get(self.detail).data["grievances"]["updates"][0]["id"], update.pk)

    def test_resolution_and_validation(self):
        self.auth("admin")
        for payload in [{"new_status": "INVALID", "message": "Test"}, {"new_status": "RESOLVED", "message": " "}]:
            self.assertEqual(self.client.post(self.update, payload, format="json").status_code, 400)
        self.assertEqual(self.client.post(self.update, {"new_status": "RESOLVED", "message": "Fixed"}, format="json").status_code, 201)
        self.grievance.refresh_from_db()
        self.assertIsNotNone(self.grievance.resolved_at)
        self.assertEqual(self.client.post(self.update, self.payload, format="json").status_code, 201)
        self.grievance.refresh_from_db()
        self.assertIsNone(self.grievance.resolved_at)

    def test_transaction_rolls_back_history_on_status_save_failure(self):
        self.auth("assigned")
        with patch.object(Grievance, "save", side_effect=IntegrityError("forced failure")):
            with self.assertRaises(IntegrityError):
                self.client.post(self.update, self.payload, format="json")
        self.grievance.refresh_from_db()
        self.assertEqual(self.grievance.status, "PENDING")
        self.assertFalse(GrievanceUpdates.objects.filter(grievance=self.grievance).exists())

    def test_dashboard_overview_scope(self):
        """Admins see village totals; officials see only their assigned workload."""
        self.auth("admin")
        response = self.client.get("/dashboard/overview/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["grievances"]["total"], 1)
        self.assertIn("village", response.data)
        self.auth("assigned")
        response = self.client.get("/dashboard/overview/")
        self.assertEqual(response.data["grievances"]["total"], 1)
        self.assertNotIn("village", response.data)
        self.auth("other")
        self.assertEqual(self.client.get("/dashboard/overview/").data["grievances"]["total"], 0)
        self.auth("resident")
        self.assertEqual(self.client.get("/dashboard/overview/").status_code, 403)

    def test_analytics_period_and_permissions(self):
        """Verify date validation and prevent cross-official analytics access."""
        self.auth("admin")
        response = self.client.get("/dashboard/analytics/", {"days": 7})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["totals"]["total"], 1)
        self.assertEqual(len(response.data["trend"]), 7)
        self.assertIn("workload", response.data)
        self.assertEqual(self.client.get("/dashboard/analytics/", {"days": 1}).status_code, 400)
        self.auth("other")
        response = self.client.get("/dashboard/analytics/")
        self.assertEqual(response.data["totals"]["total"], 0)
        self.assertNotIn("workload", response.data)
        self.auth("resident")
        self.assertEqual(self.client.get("/dashboard/analytics/").status_code, 403)
