from importlib import import_module
from unittest import skipUnless

from django.apps import apps
from django.contrib.auth import get_user_model
from django.db import IntegrityError, connection, transaction
from rest_framework.test import APITestCase
from .models import Utility, UtilitySchedule


class UtilityManagementTests(APITestCase):
    """Regression tests for management permissions, CRUD and public visibility."""

    def setUp(self):
        """Create one active utility and accounts representing all roles."""
        User = get_user_model()
        self.users = {role: User.objects.create(username=role, full_name=role,
            role=role, email=f"{role}@example.test", phone=f"900000004{i}")
            for i, role in enumerate(["admin", "official", "resident"], 1)}
        self.utility = Utility.objects.create(name="Water supply", utility_type="WATER")
        self.url = "/utility/manage/"
        self.detail = f"{self.url}{self.utility.pk}/"
        self.schedules = self.url + "schedules/"
        self.payload = {"utility": self.utility.pk, "start_time": "06:00", "end_time": "07:00"}

    def test_permissions(self):
        """Non-admin users must not write through either API family."""
        for role in ("official", "resident"):
            self.client.force_authenticate(user=self.users[role])
            self.assertEqual(self.client.get(self.url).status_code, 403)
            self.assertEqual(self.client.patch(self.detail, {"is_active": False}, format="json").status_code, 403)
            self.assertEqual(self.client.post(self.schedules, self.payload, format="json").status_code, 403)
            self.assertEqual(self.client.post("/utility/schedule", self.payload, format="json").status_code, 403)
            self.assertEqual(self.client.delete(self.detail).status_code, 403)

    def test_management_and_visibility(self):
        """Admin changes affect the public endpoint without exposing inactive data."""
        self.client.force_authenticate(user=self.users["admin"])
        response = self.client.post(self.schedules, self.payload, format="json")
        self.assertEqual(response.status_code, 201)
        schedule_url = f"{self.schedules}{response.data['id']}/"
        self.assertEqual(len(self.client.get("/utility/").data[0]["schedules"]), 1)
        self.assertEqual(self.client.patch(schedule_url, {"is_active": False}, format="json").status_code, 200)
        self.assertEqual(self.client.get("/utility/").data[0]["schedules"], [])
        self.assertEqual(len(self.client.get(self.detail).data["schedules"]), 1)
        self.assertEqual(self.client.patch(self.detail, {"is_active": False}, format="json").status_code, 200)
        self.assertEqual(self.client.get("/utility/").data, [])
        self.assertEqual(self.client.get(self.url, {"status": "inactive"}).data["count"], 1)
        self.assertEqual(self.client.delete(self.detail).status_code, 204)
        self.assertFalse(UtilitySchedule.objects.filter(utility_id=self.utility.pk).exists())

    def test_validation_and_overnight(self):
        """Equal timings are rejected, but overnight schedules are allowed."""
        self.client.force_authenticate(user=self.users["admin"])
        self.assertEqual(self.client.post(self.schedules, {**self.payload, "end_time": "06:00"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(self.schedules, {**self.payload, "start_time": "22:00", "end_time": "02:00"}, format="json").status_code, 201)
        self.assertEqual(self.client.post(self.url, {"name": "Electricity", "utility_type": "ELECTRICITY"}, format="json").status_code, 201)

    def test_dashboard_schedule_payload(self):
        """Exercise the same JSON payload and canonical times sent by React."""
        self.client.force_authenticate(user=self.users["admin"])
        response = self.client.post(self.schedules, {"utility": self.utility.pk,
            "start_time": "06:30:00", "end_time": "08:00:00", "description": "",
            "is_active": True}, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(len(self.client.get(self.detail).data["schedules"]), 1)

    @skipUnless(connection.vendor == "postgresql", "Legacy schema repair is PostgreSQL-specific")
    def test_dashboard_can_save_with_legacy_day_column(self):
        """Preserve old day values and allow inserts that omit the obsolete field."""
        legacy = UtilitySchedule.objects.create(
            utility=self.utility, start_time="08:30", end_time="09:00",
        )
        table = connection.ops.quote_name(UtilitySchedule._meta.db_table)
        with connection.cursor() as cursor:
            cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")
            cursor.execute(f"ALTER TABLE {table} ADD COLUMN day varchar(10) NOT NULL DEFAULT 'MONDAY'")
            cursor.execute(f"ALTER TABLE {table} ALTER COLUMN day DROP DEFAULT")
        self.client.force_authenticate(user=self.users["admin"])

        with self.assertRaisesRegex(IntegrityError, r'null value in column "day"'):
            with transaction.atomic():
                self.client.post(self.schedules, self.payload, format="json")

        repair = import_module("utilites.migrations.0003_allow_legacy_schedule_day")
        with connection.schema_editor(atomic=False) as schema_editor:
            repair.allow_legacy_schedule_day(apps, schema_editor)
            repair.allow_legacy_schedule_day(apps, schema_editor)

        response = self.client.post(self.schedules, self.payload, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        with connection.cursor() as cursor:
            cursor.execute(f"SELECT day FROM {table} WHERE id IN (%s, %s) ORDER BY id",
                           [legacy.pk, response.data["id"]])
            self.assertEqual(cursor.fetchall(), [("MONDAY",), (None,)])
        self.assertEqual(len(self.client.get("/utility/").data[0]["schedules"]), 2)
