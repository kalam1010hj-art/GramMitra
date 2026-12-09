from rest_framework import serializers
from ..models import Utility, UtilitySchedule


class UtilityScheduleSerializer(serializers.ModelSerializer):
    """Convert schedule records to JSON and validate submitted timings."""

    class Meta:
        model = UtilitySchedule
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]

    # Accept an existing utility ID explicitly rather than relying on inferred relation fields.
    utility = serializers.PrimaryKeyRelatedField(queryset=Utility.objects.all())
    start_time = serializers.TimeField(input_formats=["%H:%M", "%H:%M:%S", "iso-8601"])
    end_time = serializers.TimeField(input_formats=["%H:%M", "%H:%M:%S", "iso-8601"])

    def validate(self, attrs):
        """Check both submitted and existing times during partial updates."""
        start = attrs.get("start_time", getattr(self.instance, "start_time", None))
        end = attrs.get("end_time", getattr(self.instance, "end_time", None))
        # Overnight schedules are supported; identical times are ambiguous.
        if start is not None and end is not None and start == end:
            raise serializers.ValidationError({"end_time": "Start and end times must differ."})
        return attrs


class UtitlitySerializer(serializers.ModelSerializer):
    """Serialize a utility and its nested schedules; schedules use their own API."""

    schedules = serializers.SerializerMethodField()

    class Meta:
        model = Utility
        fields = ["id", "name", "utility_type", "description", "is_active", "schedules"]

    def get_schedules(self, obj):
        """Hide inactive schedules from residents but include them for management."""
        schedules = obj.schedules.all()
        if not self.context.get("management"):
            schedules = [schedule for schedule in schedules if schedule.is_active]
        return UtilityScheduleSerializer(schedules, many=True).data
