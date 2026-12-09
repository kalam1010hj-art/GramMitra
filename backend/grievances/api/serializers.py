from rest_framework import serializers
from ..models import Grievance,GrievanceUpdates
from accounts.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id","full_name","username","profile_image","phone","email","role"]


class GrievanceSerializer(serializers.ModelSerializer):

    class Meta:
        model = Grievance
        fields = "__all__"
        extra_kwargs = {
            "user":{"read_only":True},
            "status":{"read_only":True},
            "priority":{"read_only":True},
            "assigned_to":{"read_only":True},
            "resolution_note":{"read_only":True},
            "resolved_at":{"read_only":True}
        }

    

class GrievanceUpdateSerializer(serializers.ModelSerializer):
    new_status = serializers.ChoiceField(choices=Grievance.Status.choices)
    message = serializers.CharField(max_length=1000, allow_blank=False)
    updated_by_name = serializers.CharField(source="updated_by.full_name", read_only=True, default=None)

    class Meta:
        model = GrievanceUpdates
        fields = "__all__"
        read_only_fields = ["id", "grievance", "old_status", "updated_by", "created_at"]


class GrievanceManagementWriteSerializer(serializers.ModelSerializer):
    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role__in=["official", "admin"], is_active=True),
        required=False, allow_null=True
    )

    class Meta:
        model = Grievance
        fields = ["priority", "assigned_to", "title", "description", "category", "location"]

    def to_internal_value(self, data):
        invalid = set(data) - set(self.fields)
        if invalid:
            raise serializers.ValidationError({field: "This field cannot be changed here." for field in invalid})
        return super().to_internal_value(data)

class GrievanceDetailsSerializer(serializers.ModelSerializer):
    updates = GrievanceUpdateSerializer(many=True,read_only = True)
    assigned_to = UserSerializer(read_only = True)
    class Meta:
        model = Grievance
        fields = "__all__"

# serializers Especially used for the dashboard

# This serializer is used for retriving grievance data including user's information and assigned user information instead of returning `IDs`

class ManageGrievanceSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    assigned_to = UserSerializer(read_only=True)
    updates = GrievanceUpdateSerializer(many=True, read_only=True)
    class Meta:
        model = Grievance
        fields ="__all__"
        extra_kwargs = {
            "user":{"read_only":True},
            "assigned_user":{"read_only":True}
        }
        