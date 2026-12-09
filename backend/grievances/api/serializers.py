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
            "user":{"read_only":True}
        }

    

class GrievanceUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GrievanceUpdates
        fields ="__all__"

class GrievanceDetailsSerializer(serializers.ModelSerializer):
    updates = GrievanceUpdateSerializer(many=True,read_only = True)
    assigned_to = UserSerializer(read_only = True)
    class Meta:
        model = Grievance
        fields = "__all__"

# serializers Especially used for the dashboard

# This serializer is used for retriving grievance data including user's information and assigned user information instead of returning `IDs`

class ManageGrievanceSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    assigned_to = UserSerializer()
    class Meta:
        model = Grievance
        fields ="__all__"
        extra_kwargs = {
            "user":{"read_only":True},
            "assigned_user":{"read_only":True}
        }
        