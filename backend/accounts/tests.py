from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from grievances.models import Grievance


class ResidentManagementTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.users = {}
        for i, role in enumerate(["admin", "official", "resident"], 1):
            self.users[role] = User.objects.create(username=role, full_name=role,
                email=f"{role}@example.test", phone=f"900000001{i}", role=role)
        self.resident = self.users["resident"]
        self.url = "/accounts/manage-residents/"
        self.detail = f"{self.url}{self.resident.pk}/"

    def auth(self, role):
        self.client.force_authenticate(user=self.users[role])

    def test_permissions(self):
        for role in ("official", "resident"):
            self.auth(role)
            self.assertEqual(self.client.get(self.url).status_code, 403)
            self.assertEqual(self.client.get(self.detail).status_code, 403)
            self.assertEqual(self.client.patch(self.detail, {"is_active": False}, format="json").status_code, 403)
        self.auth("admin")
        self.assertEqual(self.client.get(f"{self.url}{self.users['official'].pk}/").status_code, 404)

    def test_search_stats_and_edit(self):
        self.auth("admin")
        response = self.client.get(self.url, {"search": "resident"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["stats"]["total"], 1)
        self.assertEqual(self.client.patch(self.detail, {"role": "admin"}, format="json").status_code, 400)
        response = self.client.patch(self.detail, {"ward_number": 4, "full_name": "Updated Resident"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get(self.url, {"ward": 4}).data["count"], 1)

    def test_deactivate_preserves_grievances_and_revokes_token(self):
        self.auth("admin")
        token = Token.objects.create(user=self.resident)
        grievance = Grievance.objects.create(user=self.resident, title="Water", description="No water",
            category="WATER", reference_id="GRV-TEST000002")
        response = self.client.patch(self.detail, {"is_active": False}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["grievance_count"], 1)
        self.assertFalse(Token.objects.filter(key=token.key).exists())
        self.assertTrue(Grievance.objects.filter(pk=grievance.pk).exists())
        self.assertEqual(self.client.get(self.url, {"status": "inactive"}).data["count"], 1)
        self.assertEqual(self.client.patch(self.detail, {"is_active": True}, format="json").status_code, 200)
        self.resident.refresh_from_db()
        self.assertTrue(self.resident.is_active)
