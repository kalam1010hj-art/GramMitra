from django.db import migrations


def fix_legacy_category(apps, schema_editor):
    # Older databases may still have a category column that is not in the model.
    if schema_editor.connection.vendor != "postgresql":
        return

    with schema_editor.connection.cursor() as cursor:
        cursor.execute("""
            ALTER TABLE notices_notice
            ALTER COLUMN category DROP NOT NULL
        """) if has_category(schema_editor.connection, cursor) else None


def has_category(connection, cursor):
    columns = connection.introspection.get_table_description(cursor, "notices_notice")
    for column in columns:
        if column.name == "category":
            return True
    return False


class Migration(migrations.Migration):
    dependencies = [
        ("notices", "0002_notice_is_important"),
    ]

    operations = [
        migrations.RunPython(fix_legacy_category),
    ]
