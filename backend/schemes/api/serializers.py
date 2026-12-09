import re
from rest_framework import serializers
from ..models import GovernmentScheme


class SchemeSerializer(serializers.ModelSerializer):
    """Define the API data representation and validation for Scheme."""
    class Meta:
        """Declare model fields and serializer options."""
        model = GovernmentScheme
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_video_id(self, value):
        """Handle validate video id for this API."""
        if value and not re.fullmatch(r"[A-Za-z0-9_-]{11}", value):
            raise serializers.ValidationError("Enter an 11-character YouTube video ID, not a full URL.")
        return value

    def validate_official_website(self, value):
        """Handle validate official website for this API."""
        if value and not value.lower().startswith(("https://", "http://")):
            raise serializers.ValidationError("Use an HTTP or HTTPS website URL.")
        return value

    def validate(self, attrs):
        """Check submitted fields together before saving."""
        start = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if start and end and end < start:
            raise serializers.ValidationError({"end_date": "End date must not precede start date."})
        return attrs
