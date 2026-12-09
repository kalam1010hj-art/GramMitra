from pathlib import Path
from rest_framework import serializers
from ..models import Notice


class NoticeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notice
        fields = "__all__"
        read_only_fields = ["id", "published_at"]

    def validate_attachment(self, value):
        if value is None:
            return value
        if value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("Attachment must be 10 MB or smaller.")
        ext = Path(value.name).suffix.lower()
        signatures = {".pdf": b"%PDF-", ".png": b"\x89PNG\r\n\x1a\n",
                      ".jpg": b"\xff\xd8\xff", ".jpeg": b"\xff\xd8\xff"}
        if ext not in signatures:
            raise serializers.ValidationError("Upload a PDF, PNG or JPEG file.")
        header = value.read(8)
        value.seek(0)
        if not header.startswith(signatures[ext]):
            raise serializers.ValidationError("File content does not match the selected file type.")
        return value
