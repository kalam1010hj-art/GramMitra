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

    def test_search_stats_and_personal_fields_protected(self):
        self.auth("admin")
        response = self.client.get(self.url, {"search": "resident"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["stats"]["total"], 1)
        self.assertEqual(self.client.patch(self.detail, {"role": "admin"}, format="json").status_code, 400)
        for field, value in {"ward_number": 4, "full_name": "Changed", "email": "changed@example.test", "phone": "9999999999", "username": "changed", "password": "changed"}.items():
            self.assertEqual(self.client.patch(self.detail, {field: value, "is_active": False}, format="json").status_code, 400)
        self.resident.refresh_from_db()
        self.assertEqual(self.resident.full_name, "resident")
        self.assertTrue(self.resident.is_active)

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


class OfficialManagementTests(ResidentManagementTests):
    def setUp(self):
        super().setUp()
        self.official_url = "/accounts/manage-officials/"
        self.official = self.users["official"]
        self.official_detail = f"{self.official_url}{self.official.pk}/"

    def test_official_creation_and_permissions(self):
        payload = {"username": "new-official", "full_name": "New Official",
                   "email": "new@example.test", "phone": "9000000099",
                   "password": "T3st-Only!LongPassword", "confirm_password": "T3st-Only!LongPassword"}
        for role in ("official", "resident"):
            self.auth(role)
            self.assertEqual(self.client.get(self.official_url).status_code, 403)
            self.assertEqual(self.client.post(self.official_url, payload, format="json").status_code, 403)
            self.assertEqual(self.client.patch(self.official_detail, {"is_active": False}, format="json").status_code, 403)
        self.auth("admin")
        self.assertEqual(self.client.post(self.official_url, {**payload, "role": "admin"}, format="json").status_code, 400)
        response = self.client.post(self.official_url, payload, format="json")
        self.assertEqual(response.status_code, 201)
        official = get_user_model().objects.get(username="new-official")
        self.assertEqual(official.role, "official")
        self.assertFalse(official.is_staff)
        self.assertTrue(official.check_password(payload["password"]))
        self.assertNotIn("password", response.data)

    def test_workload_and_deactivation(self):
        self.auth("admin")
        token = Token.objects.create(user=self.official)
        grievance = Grievance.objects.create(user=self.resident, assigned_to=self.official,
            title="Road", description="Repair", category="ROAD", reference_id="GRV-TEST000003")
        response = self.client.get(self.official_detail)
        self.assertEqual(response.data["pending_count"], 1)
        self.assertEqual(self.client.patch(self.official_detail, {"is_active": False}, format="json").status_code, 400)
        grievance.status = "RESOLVED"
        grievance.save()
        response = self.client.patch(self.official_detail, {"is_active": False}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["resolved_count"], 1)
        self.assertFalse(Token.objects.filter(key=token.key).exists())
        self.assertTrue(Grievance.objects.filter(pk=grievance.pk).exists())
        self.assertEqual(self.client.patch(self.official_detail, {"is_active": True}, format="json").status_code, 200)

    def test_official_personal_fields_protected(self):
        self.auth("admin")
        for field, value in {"ward_number": 4, "full_name": "Changed", "email": "changed@example.test", "phone": "9999999999", "username": "changed", "password": "changed", "role": "admin"}.items():
            self.assertEqual(self.client.patch(self.official_detail, {field: value, "is_active": False}, format="json").status_code, 400)
        self.official.refresh_from_db()
        self.assertEqual(self.official.full_name, "official")
        self.assertTrue(self.official.is_active)


class ChangePasswordTests(APITestCase):
    """Verify password validation, hashing and token revocation."""

    def test_password_change(self):
        User = get_user_model()
        user = User.objects.create_user(username="password-user", full_name="Test User",
            phone="9000000091", email="password@example.test", password="Original!Pass923")
        token = Token.objects.create(user=user)
        url = "/accounts/change-password/"
        payload = {"current_password": "Original!Pass923", "new_password": "Different!Pass824",
                   "confirm_password": "Different!Pass824"}
        self.assertIn(self.client.post(url, payload, format="json").status_code, (401, 403))
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        self.assertEqual(self.client.post(url, {**payload, "current_password": "wrong"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(url, {**payload, "confirm_password": "wrong"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password(payload["new_password"]))
        self.assertFalse(user.check_password(payload["current_password"]))
        self.assertFalse(Token.objects.filter(key=token.key).exists())
