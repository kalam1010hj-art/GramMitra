from rest_framework import serializers
from ..models import User

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length = 20)
    password = serializers.CharField(max_length = 200)
class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ["id","username","email","profile_image","phone","full_name","role","is_active","is_staff"]
        
class RegisterSerializer(serializers.ModelSerializer):

    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username","email","phone","full_name","password","confirm_password"]
        extra_kwargs = {
            "password": {"write_only": True}
        }


    def validate(self, attrs):

        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs

    
    def create(self, validated_data):

        validated_data.pop("confirm_password")

        user = User.objects.create_user(**validated_data)

        return user
class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields = [
            "username",
            "full_name",
            "email",
            "phone",
            "profile_image",
            "role",
        ]
        read_only_fields = [
             "username",
            "phone",
            "role",
        ]
        

class ResidentReadSerializer(serializers.ModelSerializer):
    grievance_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "full_name", "email", "phone", "ward_number",
                  "is_active", "created_at", "grievance_count"]


class ResidentWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["full_name", "email", "phone", "ward_number", "is_active"]

    def to_internal_value(self, data):
        invalid = set(data) - set(self.fields)
        if invalid:
            raise serializers.ValidationError({key: "This field cannot be edited." for key in invalid})
        return super().to_internal_value(data)


from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError


class OfficialReadSerializer(ResidentReadSerializer):
    pending_count = serializers.IntegerField(read_only=True)
    in_progress_count = serializers.IntegerField(read_only=True)
    resolved_count = serializers.IntegerField(read_only=True)
    rejected_count = serializers.IntegerField(read_only=True)

    class Meta(ResidentReadSerializer.Meta):
        fields = ResidentReadSerializer.Meta.fields + [
            "pending_count", "in_progress_count", "resolved_count", "rejected_count"
        ]


class OfficialCreateSerializer(ResidentWriteSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False, min_length=8)
    confirm_password = serializers.CharField(write_only=True, trim_whitespace=False)

    class Meta(ResidentWriteSerializer.Meta):
        fields = ResidentWriteSerializer.Meta.fields + ["username", "password", "confirm_password"]
        extra_kwargs = {"username": {"max_length": 20}, "email": {"required": True, "allow_blank": False}}

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        try:
            validate_password(attrs["password"], user=User(
                username=attrs["username"], full_name=attrs["full_name"], email=attrs["email"]))
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": exc.messages})
        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        return User.objects.create_user(role="official", is_staff=False, is_superuser=False, **validated_data)
