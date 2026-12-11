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

    def test_public_notices_show_ten_per_page(self):
        Notice.objects.bulk_create([
            Notice(title=f"Schedule update {index}", description="Maintenance")
            for index in range(11)
        ])

        first = self.client.get("/notices/")
        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.data["count"], 12)
        self.assertEqual(len(first.data["results"]), 10)
        self.assertIsNotNone(first.data["next"])

        second = self.client.get(first.data["next"])
        self.assertEqual(second.status_code, 200)
        self.assertEqual(len(second.data["results"]), 2)
        self.assertIsNone(second.data["next"])

        displayed_ids = [notice["id"] for page in (first, second)
                         for notice in page.data["results"]]
        self.assertEqual(displayed_ids, list(
            Notice.objects.order_by("-published_at", "-pk").values_list("pk", flat=True)
        ))

        filtered = self.client.get("/notices/", {"search": "Schedule update"})
        self.assertEqual(filtered.data["count"], 11)
        self.assertEqual(len(filtered.data["results"]), 10)
        self.assertEqual(len(self.client.get(filtered.data["next"]).data["results"]), 1)
