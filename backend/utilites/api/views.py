from django.db.models import Count, Q, Prefetch
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import BasePermission, SAFE_METHODS
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import ValidationError
from ..models import Utility, UtilitySchedule
from .serializers import UtitlitySerializer, UtilityScheduleSerializer


class IsUtilityAdmin(BasePermission):
    """Allow only authenticated, active GramMitra administrators."""

    def has_permission(self, request, view):
        """Check the application's custom role, not Django's staff flag."""
        user = request.user
        return bool(user.is_authenticated and user.is_active and user.role == "admin")


class UtilityReadOrAdmin(IsUtilityAdmin):
    """Public read access with admin-only write operations."""

    def has_permission(self, request, view):
        """GET requests are public; POST, PATCH, PUT and DELETE require admin."""
        return request.method in SAFE_METHODS or super().has_permission(request, view)


def utilities():
    """Prefetch schedules in chronological order to avoid repeated database queries."""
    return Utility.objects.prefetch_related(
        Prefetch("schedules", queryset=UtilitySchedule.objects.order_by("start_time", "pk"))
    ).order_by("name", "pk")


class UtitlityView(APIView):
    """Public utility collection and legacy admin create endpoint."""

    permission_classes = [UtilityReadOrAdmin]

    def get(self, request):
        """Return active services and active schedules to the public homepage."""
        return Response(UtitlitySerializer(utilities().filter(is_active=True), many=True).data)

    def post(self, request):
        """Validate a new utility before saving it."""
        serializer = UtitlitySerializer(data=request.data, context={"management": True})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)


class UtilityDetailsView(APIView):
    """Read, edit or delete an individual utility."""

    permission_classes = [UtilityReadOrAdmin]

    def get(self, request, pk):
        """Public users may retrieve only active utilities."""
        utility = get_object_or_404(utilities(), pk=pk, is_active=True)
        return Response(UtitlitySerializer(utility).data)

    def save(self, request, pk, partial):
        """Use one helper for full and partial updates."""
        utility = get_object_or_404(Utility, pk=pk)
        serializer = UtitlitySerializer(utility, data=request.data, partial=partial,
                                        context={"management": True})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def put(self, request, pk):
        """Replace the editable utility fields."""
        return self.save(request, pk, partial=False)

    def patch(self, request, pk):
        """Change only the fields supplied by the admin."""
        return self.save(request, pk, partial=True)

    def delete(self, request, pk):
        """Delete the utility and its schedules through Django's CASCADE relation."""
        get_object_or_404(Utility, pk=pk).delete()
        return Response(status=204)


class utilityScheduleView(APIView):
    """Public schedule collection and admin-only schedule creation."""

    permission_classes = [UtilityReadOrAdmin]

    def get(self, request):
        """Return visible schedules belonging to active utilities."""
        schedules = UtilitySchedule.objects.filter(is_active=True, utility__is_active=True)
        return Response(UtilityScheduleSerializer(schedules.order_by("start_time", "pk"), many=True).data)

    def post(self, request):
        """Validate timing and utility ID before creating a schedule."""
        serializer = UtilityScheduleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)


class UtilityScheduleDetailsView(APIView):
    """Read, update or delete an individual schedule."""

    permission_classes = [UtilityReadOrAdmin]

    def get(self, request, pk):
        """Public readers cannot access disabled schedules."""
        schedule = get_object_or_404(UtilitySchedule, pk=pk, is_active=True, utility__is_active=True)
        return Response(UtilityScheduleSerializer(schedule).data)

    def save(self, request, pk, partial):
        """Validate changes against the existing schedule before saving."""
        schedule = get_object_or_404(UtilitySchedule, pk=pk)
        serializer = UtilityScheduleSerializer(schedule, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def put(self, request, pk):
        """Replace editable schedule fields."""
        return self.save(request, pk, partial=False)

    def patch(self, request, pk):
        """Modify selected schedule fields or toggle its visibility."""
        return self.save(request, pk, partial=True)

    def delete(self, request, pk):
        """Remove a schedule without deleting its parent utility."""
        get_object_or_404(UtilitySchedule, pk=pk).delete()
        return Response(status=204)


class UtilityPagination(PageNumberPagination):
    """Limit the dashboard list to manageable pages."""

    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


class ManageUtilitiesView(UtitlityView):
    """Admin-only directory, statistics and creation API."""

    permission_classes = [IsUtilityAdmin]

    def get(self, request):
        """Calculate global stats, then filter and paginate the directory."""
        stats = Utility.objects.aggregate(total=Count("pk"),
            active=Count("pk", filter=Q(is_active=True)),
            inactive=Count("pk", filter=Q(is_active=False)))
        stats["schedules"] = UtilitySchedule.objects.count()
        queryset = utilities()
        search = request.query_params.get("search", "").strip()
        kind = request.query_params.get("type", "")
        state = request.query_params.get("status", "")
        if search:
            queryset = queryset.filter(Q(name__icontains=search) | Q(description__icontains=search))
        if kind:
            if kind not in dict(Utility.UTILITY_TYPES):
                raise ValidationError({"type": "Invalid utility type."})
            queryset = queryset.filter(utility_type=kind)
        if state not in ("", "active", "inactive"):
            raise ValidationError({"status": "Invalid status."})
        if state:
            queryset = queryset.filter(is_active=state == "active")
        paginator = UtilityPagination()
        page = paginator.paginate_queryset(queryset, request)
        response = paginator.get_paginated_response(
            UtitlitySerializer(page, many=True, context={"management": True}).data)
        response.data["stats"] = stats
        return response


class ManageUtilityDetailsView(UtilityDetailsView):
    """Admin details endpoint that also exposes disabled schedules."""

    permission_classes = [IsUtilityAdmin]

    def get(self, request, pk):
        """Retrieve a utility regardless of its publication status."""
        return Response(UtitlitySerializer(get_object_or_404(utilities(), pk=pk),
                        context={"management": True}).data)


class ManageScheduleView(utilityScheduleView):
    """Admin collection for all schedules including inactive ones."""

    permission_classes = [IsUtilityAdmin]

    def post(self, request):
        """Create a schedule using the supplied parent utility and validated times."""
        return super().post(request)

    def get(self, request):
        """Optionally restrict the schedule list to one utility."""
        queryset = UtilitySchedule.objects.all()
        utility = request.query_params.get("utility")
        if utility:
            if not utility.isascii() or not utility.isdecimal() or len(utility) > 18:
                raise ValidationError({"utility": "Enter a valid utility ID."})
            queryset = queryset.filter(utility_id=int(utility))
        paginator = UtilityPagination()
        page = paginator.paginate_queryset(queryset.order_by("start_time", "pk"), request)
        return paginator.get_paginated_response(UtilityScheduleSerializer(page, many=True).data)


class ManageScheduleDetailsView(UtilityScheduleDetailsView):
    """Admin schedule details, edit and delete endpoint."""

    permission_classes = [IsUtilityAdmin]

    def get(self, request, pk):
        """Retrieve any schedule including disabled ones."""
        return Response(UtilityScheduleSerializer(get_object_or_404(UtilitySchedule, pk=pk)).data)
