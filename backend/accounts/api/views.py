from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import authenticate
from .serializers import LoginSerializer,UserSerializer,RegisterSerializer,ProfileSerializer
from ..models import User
from rest_framework.authtoken.models import Token


class LoginView(APIView):
    """Handle login requests."""

    

    def post(self,request):
        """Validate submitted data and create the requested record."""
        serializer = LoginSerializer(data = request.data)
    
        if serializer.is_valid():
            username = serializer.validated_data["username"]
            password = serializer.validated_data["password"]
            user = authenticate(username=username,password=password)
            
            if user:
               token,is_created = Token.objects.get_or_create(user=user)
               serializer = UserSerializer(user)
               return Response({"token":token.key,"user":serializer.data})
            return Response({"error":"Invalid credintials"},status=401)
        return Response({"detail": "Invalid username or password.","error":serializer.errors},status=400)


class RegisterView(APIView):
    """Handle register requests."""

    def post(self,request):
        """Validate submitted data and create the requested record."""
        serializer = RegisterSerializer(data = request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        else:
            return Response({"error":serializer.errors,"detail":"Data is Invalid"},status=400)
class ProfileEditView(APIView):
    """Handle profile edit requests."""
    permission_classes = [IsAuthenticated]
    def patch(self,request):
        """Apply partial changes after validation and permission checks."""
        user = request.user
        serializer = ProfileSerializer(instance=user, data=request.data, partial=True,
                                       context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(user, context={"request": request}).data)




        


from django.db import transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework.permissions import BasePermission
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import ValidationError
from .serializers import ResidentReadSerializer, ResidentWriteSerializer


class IsResidentManager(BasePermission):
    """Handle is resident manager requests."""
    def has_permission(self, request, view):
        """Check whether the current user may access this endpoint."""
        return bool(request.user.is_authenticated and request.user.is_active
                    and request.user.role == "admin")


class ResidentPagination(PageNumberPagination):
    """Handle resident pagination requests."""
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


def resident_queryset():
    """Select resident accounts and annotate grievance counts."""
    return User.objects.filter(role="resident").annotate(grievance_count=Count("grievances"))


class ManageResidentsView(APIView):
    """Handle manage residents requests."""
    permission_classes = [IsResidentManager]

    def get(self, request):
        """Retrieve records and return serialized data."""
        residents = resident_queryset()
        stats = residents.aggregate(total=Count("id"),
                                    active=Count("id", filter=Q(is_active=True)),
                                    inactive=Count("id", filter=Q(is_active=False)))
        search = request.query_params.get("search", "").strip()
        if search:
            residents = residents.filter(Q(full_name__icontains=search) |
                                         Q(username__icontains=search) |
                                         Q(phone__icontains=search) |
                                         Q(email__icontains=search))
        state = request.query_params.get("status", "")
        if state not in ("", "active", "inactive"):
            raise ValidationError({"status": "Invalid account status."})
        if state:
            residents = residents.filter(is_active=state == "active")
        ward = request.query_params.get("ward", "").strip()
        if ward:
            if not ward.isascii() or not ward.isdecimal() or len(ward) > 9:
                raise ValidationError({"ward": "Enter a valid ward number."})
            residents = residents.filter(ward_number=int(ward))
        paginator = ResidentPagination()
        page = paginator.paginate_queryset(residents.order_by("-created_at", "-pk"), request)
        response = paginator.get_paginated_response(ResidentReadSerializer(page, many=True).data)
        response.data["stats"] = stats
        return response


class ManageResidentDetailsView(APIView):
    """Handle manage resident details requests."""
    permission_classes = [IsResidentManager]

    def get(self, request, pk):
        """Retrieve records and return serialized data."""
        resident = get_object_or_404(resident_queryset(), pk=pk)
        return Response(ResidentReadSerializer(resident).data)

    def patch(self, request, pk):
        """Apply partial changes after validation and permission checks."""
        with transaction.atomic():
            resident = get_object_or_404(User.objects.select_for_update(), pk=pk, role="resident")
            serializer = ResidentWriteSerializer(resident, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            if not resident.is_active:
                Token.objects.filter(user=resident).delete()
            result = ResidentReadSerializer(resident_queryset().get(pk=pk)).data
        return Response(result)


from .serializers import OfficialReadSerializer, OfficialCreateSerializer
from grievances.models import Grievance


def official_queryset():
    """Select official accounts and annotate assigned workload."""
    return User.objects.filter(role="official").annotate(
        grievance_count=Count("assigned_grievances"),
        pending_count=Count("assigned_grievances", filter=Q(assigned_grievances__status="PENDING")),
        in_progress_count=Count("assigned_grievances", filter=Q(assigned_grievances__status="IN_PROGRESS")),
        resolved_count=Count("assigned_grievances", filter=Q(assigned_grievances__status="RESOLVED")),
        rejected_count=Count("assigned_grievances", filter=Q(assigned_grievances__status="REJECTED")),
    )


class ManageOfficialsView(APIView):
    """Handle manage officials requests."""
    permission_classes = [IsResidentManager]

    def get(self, request):
        """Retrieve records and return serialized data."""
        officials = official_queryset()
        stats = User.objects.filter(role="official").aggregate(
            total=Count("id"), active=Count("id", filter=Q(is_active=True)),
            inactive=Count("id", filter=Q(is_active=False)))
        search = request.query_params.get("search", "").strip()
        if search:
            officials = officials.filter(Q(full_name__icontains=search) |
                Q(username__icontains=search) | Q(email__icontains=search) | Q(phone__icontains=search))
        state = request.query_params.get("status", "")
        if state not in ("", "active", "inactive"):
            raise ValidationError({"status": "Invalid account status."})
        if state:
            officials = officials.filter(is_active=state == "active")
        ward = request.query_params.get("ward", "").strip()
        if ward:
            if not ward.isascii() or not ward.isdecimal() or len(ward) > 9:
                raise ValidationError({"ward": "Enter a valid ward number."})
            officials = officials.filter(ward_number=int(ward))
        paginator = ResidentPagination()
        page = paginator.paginate_queryset(officials.order_by("-created_at", "-pk"), request)
        response = paginator.get_paginated_response(OfficialReadSerializer(page, many=True).data)
        response.data["stats"] = stats
        return response

    def post(self, request):
        """Validate submitted data and create the requested record."""
        serializer = OfficialCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            official = serializer.save()
        return Response(OfficialReadSerializer(official_queryset().get(pk=official.pk)).data, status=201)


class ManageOfficialDetailsView(APIView):
    """Handle manage official details requests."""
    permission_classes = [IsResidentManager]

    def get(self, request, pk):
        """Retrieve records and return serialized data."""
        return Response(OfficialReadSerializer(get_object_or_404(official_queryset(), pk=pk)).data)

    def patch(self, request, pk):
        """Apply partial changes after validation and permission checks."""
        with transaction.atomic():
            official = get_object_or_404(User.objects.select_for_update(), pk=pk, role="official")
            serializer = ResidentWriteSerializer(official, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            if serializer.validated_data.get("is_active") is False and official.is_active:
                if Grievance.objects.filter(assigned_to=official, status__in=["PENDING", "IN_PROGRESS"]).exists():
                    raise ValidationError({"is_active": "Reassign or resolve open grievances before deactivating this official."})
            serializer.save()
            if not official.is_active:
                Token.objects.filter(user=official).delete()
            result = OfficialReadSerializer(official_queryset().get(pk=pk)).data
        return Response(result)


from .serializers import ChangePasswordSerializer
from rest_framework.throttling import UserRateThrottle


class PasswordChangeThrottle(UserRateThrottle):
    """Limit repeated password-change attempts per authenticated account."""

    rate = "5/min"
    scope = "password_change"


class ChangePasswordView(APIView):
    """Allow a signed-in user to change only their own password."""

    permission_classes = [IsAuthenticated]
    throttle_classes = [PasswordChangeThrottle]

    def post(self, request):
        """Hash the new password and revoke the existing token atomically."""
        with transaction.atomic():
            # Lock the account so concurrent changes validate the latest password.
            user = User.objects.select_for_update().get(pk=request.user.pk, is_active=True)
            serializer = ChangePasswordSerializer(data=request.data, context={"user": user})
            serializer.is_valid(raise_exception=True)
            user.set_password(serializer.validated_data["new_password"])
            user.save(update_fields=["password", "updated_at"])
            Token.objects.filter(user=user).delete()
        return Response({"detail": "Password changed. Please sign in again."})
