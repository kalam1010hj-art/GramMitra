from rest_framework import serializers
from ..models import User

class LoginSerializer(serializers.Serializer):
    """Define the API data representation and validation for Login."""
    username = serializers.CharField(max_length = 20)
    password = serializers.CharField(max_length = 200)
class UserSerializer(serializers.ModelSerializer):
    """Define the API data representation and validation for User."""

    class Meta:
        """Declare model fields and serializer options."""
        model = User
        fields = ["id","username","email","profile_image","phone","full_name","role","is_active","is_staff"]
        
class RegisterSerializer(serializers.ModelSerializer):
    """Define the API data representation and validation for Register."""

    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        """Declare model fields and serializer options."""
        model = User
        fields = ["username","email","phone","full_name","password","confirm_password"]
        extra_kwargs = {
            "password": {"write_only": True}
        }


    def validate(self, attrs):
        """Check submitted fields together before saving."""

        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs

    
    def create(self, validated_data):
        """Create the model instance from validated data."""

        validated_data.pop("confirm_password")

        user = User.objects.create_user(**validated_data)

        return user
class ProfileSerializer(serializers.ModelSerializer):
    """Define the API data representation and validation for Profile."""
    class Meta:
        """Declare model fields and serializer options."""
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
    """Define the API data representation and validation for ResidentRead."""
    grievance_count = serializers.IntegerField(read_only=True)

    class Meta:
        """Declare model fields and serializer options."""
        model = User
        fields = ["id", "username", "full_name", "email", "phone", "ward_number",
                  "is_active", "created_at", "grievance_count"]


class ResidentWriteSerializer(serializers.ModelSerializer):
    """Define the API data representation and validation for ResidentWrite."""
    class Meta:
        """Declare model fields and serializer options."""
        model = User
        fields = ["is_active"]

    def to_internal_value(self, data):
        """Reject unsupported input fields before standard validation."""
        invalid = set(data) - set(self.fields)
        if invalid:
            raise serializers.ValidationError({key: "This field cannot be edited." for key in invalid})
        return super().to_internal_value(data)


from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError


class OfficialReadSerializer(ResidentReadSerializer):
    """Define the API data representation and validation for OfficialRead."""
    pending_count = serializers.IntegerField(read_only=True)
    in_progress_count = serializers.IntegerField(read_only=True)
    resolved_count = serializers.IntegerField(read_only=True)
    rejected_count = serializers.IntegerField(read_only=True)

    class Meta(ResidentReadSerializer.Meta):
        """Declare model fields and serializer options."""
        fields = ResidentReadSerializer.Meta.fields + [
            "pending_count", "in_progress_count", "resolved_count", "rejected_count"
        ]


class OfficialCreateSerializer(ResidentWriteSerializer):
    """Define the API data representation and validation for OfficialCreate."""
    password = serializers.CharField(write_only=True, trim_whitespace=False, min_length=8)
    confirm_password = serializers.CharField(write_only=True, trim_whitespace=False)

    class Meta(ResidentWriteSerializer.Meta):
        """Declare model fields and serializer options."""
        fields = ["full_name", "email", "phone", "ward_number", "is_active", "username", "password", "confirm_password"]
        extra_kwargs = {"username": {"max_length": 20}, "email": {"required": True, "allow_blank": False}}

    def validate(self, attrs):
        """Check submitted fields together before saving."""
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        try:
            validate_password(attrs["password"], user=User(
                username=attrs["username"], full_name=attrs["full_name"], email=attrs["email"]))
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": exc.messages})
        return attrs

    def create(self, validated_data):
        """Create the model instance from validated data."""
        validated_data.pop("confirm_password")
        return User.objects.create_user(role="official", is_staff=False, is_superuser=False, **validated_data)


class ChangePasswordSerializer(serializers.Serializer):
    """Validate a password change for the authenticated account only."""

    current_password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=200)
    new_password = serializers.CharField(write_only=True, trim_whitespace=False, min_length=8, max_length=200)
    confirm_password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=200)

    def validate(self, attrs):
        """Verify the old password, confirmation and Django password policy."""
        user = self.context["user"]
        if not user.check_password(attrs["current_password"]):
            raise serializers.ValidationError({"current_password": "Current password is incorrect."})
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        if attrs["new_password"] == attrs["current_password"]:
            raise serializers.ValidationError({"new_password": "Choose a different password."})
        try:
            validate_password(attrs["new_password"], user=user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"new_password": exc.messages})
        return attrs
