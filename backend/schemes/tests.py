from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from .models import GovernmentScheme


class SchemeManagementTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.users = {}
        for i, role in enumerate(["admin", "official", "resident"], 1):
            self.users[role] = User.objects.create(username=role, full_name=role,
                email=f"{role}@example.test", phone=f"900000002{i}", role=role)
        self.url = "/schemes/manage/"
        self.scheme = GovernmentScheme.objects.create(name="Draft example", is_active=False)
        self.detail = f"{self.url}{self.scheme.pk}/"
        self.public = f"/schemes/{self.scheme.pk}"

    def test_public_visibility_and_admin_permissions(self):
        self.assertEqual(self.client.get(self.public).status_code, 404)
        self.assertEqual(self.client.get("/schemes/").data["count"], 0)
        for role in ["official", "resident"]:
            self.client.force_authenticate(user=self.users[role])
            self.assertEqual(self.client.get(self.url).status_code, 403)
            self.assertEqual(self.client.post(self.url, {"name": "Test"}, format="json").status_code, 403)
            self.assertEqual(self.client.patch(self.detail, {"is_active": True}, format="json").status_code, 403)
            self.assertEqual(self.client.delete(self.detail).status_code, 403)
            self.assertEqual(self.client.patch(self.public, {"is_active": True}, format="json").status_code, 403)
        self.client.force_authenticate(user=self.users["admin"])
        self.assertEqual(self.client.get(self.detail).status_code, 200)
        self.assertEqual(self.client.patch(self.detail, {"is_active": True}, format="json").status_code, 200)
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get(self.public).status_code, 200)
        self.assertEqual(self.client.get("/schemes/").data["count"], 1)

    def test_crud_and_validation(self):
        self.client.force_authenticate(user=self.users["admin"])
        response = self.client.post(self.url, {"name": "Example", "category": "WOMEN", "is_active": False}, format="json")
        self.assertEqual(response.status_code, 201)
        detail = f"{self.url}{response.data['id']}/"
        self.assertEqual(self.client.patch(detail, {"video_id": "invalid"}, format="json").status_code, 400)
        self.assertEqual(self.client.patch(detail, {"start_date": "2026-12-20T00:00:00Z", "end_date": "2026-12-01T00:00:00Z"}, format="json").status_code, 400)
        self.assertEqual(self.client.patch(detail, {"name": "Updated"}, format="json").status_code, 200)
        result = self.client.get(self.url, {"search": "Updated", "category": "WOMEN", "status": "inactive"})
        self.assertEqual(result.data["count"], 1)
        self.assertEqual(result.data["stats"]["total"], 2)
        self.assertEqual(self.client.delete(detail).status_code, 204)
        self.assertEqual(self.client.get(detail).status_code, 404)
