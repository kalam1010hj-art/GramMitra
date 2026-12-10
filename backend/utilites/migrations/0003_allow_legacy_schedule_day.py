from django.db import migrations


def allow_legacy_schedule_day(apps, schema_editor):
    """Allow daily schedules on older PostgreSQL schemas without deleting day values."""
    connection = schema_editor.connection
    if connection.vendor != "postgresql":
        return

    schedule = apps.get_model("utilites", "UtilitySchedule")
    table = schedule._meta.db_table
    with connection.cursor() as cursor:
        columns = connection.introspection.get_table_description(cursor, table)
        if any(column.name == "day" and not column.null_ok for column in columns):
            schema_editor.execute(
                f"ALTER TABLE {schema_editor.quote_name(table)} "
                f"ALTER COLUMN {schema_editor.quote_name('day')} DROP NOT NULL"
            )


class Migration(migrations.Migration):
    dependencies = [
        ("utilites", "0002_remove_utilityschedule_day"),
    ]

    operations = [
        # Restoring NOT NULL would reject schedules created without a day.
        migrations.RunPython(allow_legacy_schedule_day, migrations.RunPython.noop),
    ]
