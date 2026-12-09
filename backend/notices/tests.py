from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from tempfile import TemporaryDirectory
from rest_framework.test import APITestCase
from .models import Notice


class NoticeManagementTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.users = {role: User.objects.create(username=role, full_name=role,
            role=role, email=f"{role}@example.test", phone=f"900000003{i}")
            for i, role in enumerate(["admin", "official", "resident"], 1)}
        self.notice = Notice.objects.create(title="Water update", description="Maintenance")
        self.url = "/notices/manage/"
        self.detail = f"{self.url}{self.notice.pk}/"

    def test_permissions_and_public_board(self):
        self.assertEqual(self.client.get("/notices/").status_code, 200)
        for role in ("official", "resident"):
            self.client.force_authenticate(user=self.users[role])
            self.assertEqual(self.client.get(self.url).status_code, 403)
            self.assertEqual(self.client.post(self.url, {"title": "Test", "description": "Test"}, format="json").status_code, 403)
            self.assertEqual(self.client.patch(self.detail, {"display_it": True}, format="json").status_code, 403)
            self.assertEqual(self.client.delete(self.detail).status_code, 403)

    def test_crud_ticker_and_filter(self):
        self.client.force_authenticate(user=self.users["admin"])
        response = self.client.post(self.url, {"title": "Road closure", "description": "Repair", "is_important": True, "display_it": True}, format="json")
        self.assertEqual(response.status_code, 201)
        pk = response.data["id"]
        detail = f"{self.url}{pk}/"
        self.assertEqual(self.client.get(self.url, {"search": "Road", "important": "true"}).data["count"], 1)
        self.assertEqual(self.client.get(self.url).data["stats"]["ticker"], 1)
        self.assertEqual(self.client.get("/notices/tricker").data[0]["id"], pk)
        self.assertEqual(self.client.patch(detail, {"display_it": False}, format="json").status_code, 200)
        self.assertEqual(self.client.get("/notices/tricker").data, [])
        self.assertEqual(self.client.get(f"/notices/{pk}").status_code, 200)
        self.assertEqual(self.client.delete(detail).status_code, 204)
        self.assertEqual(self.client.get(f"/notices/{pk}").status_code, 404)

    def test_attachment_validation_and_replacement(self):
        self.client.force_authenticate(user=self.users["admin"])
        with TemporaryDirectory() as media:
            with override_settings(MEDIA_ROOT=media, STORAGES={
                "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
                "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"}}):
                invalid = SimpleUploadedFile("bad.pdf", b"not a pdf")
                self.assertEqual(self.client.patch(self.detail, {"attachment": invalid}, format="multipart").status_code, 400)
                valid = SimpleUploadedFile("notice.pdf", b"%PDF-1.4\n", content_type="application/pdf")
                self.assertEqual(self.client.patch(self.detail, {"attachment": valid}, format="multipart").status_code, 200)
                self.notice.refresh_from_db()
                self.assertTrue(self.notice.attachment)
                self.assertEqual(self.client.patch(self.detail, {"attachment": ""}, format="multipart").status_code, 200)
                self.notice.refresh_from_db()
                self.assertFalse(self.notice.attachment)
