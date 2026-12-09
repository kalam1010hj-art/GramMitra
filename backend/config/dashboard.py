from datetime import timedelta
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from rest_framework.views import APIView
from grievances.models import Grievance
from schemes.models import GovernmentScheme
from notices.models import Notice
from utilites.models import Utility


class IsDashboardMember(BasePermission):
    """Allow active administrators and officials to access dashboard statistics."""

    def has_permission(self, request, view):
        """Residents and anonymous visitors cannot access internal statistics."""
        user = request.user
        return bool(user.is_authenticated and user.is_active and user.role in ("admin", "official"))


class DashboardOverviewView(APIView):
    """Return database-backed dashboard counts scoped to the authenticated role."""

    permission_classes = [IsDashboardMember]

    def get(self, request):
        """Collect grievance statistics, category totals and recent records."""
        admin = request.user.role == "admin"
        grievances = Grievance.objects.all()
        if not admin:
            grievances = grievances.filter(assigned_to=request.user)
        open_status = Q(status__in=["PENDING", "IN_PROGRESS"])
        stats = grievances.aggregate(
            total=Count("pk"), pending=Count("pk", filter=Q(status="PENDING")),
            in_progress=Count("pk", filter=Q(status="IN_PROGRESS")),
            resolved=Count("pk", filter=Q(status="RESOLVED")),
            rejected=Count("pk", filter=Q(status="REJECTED")),
            urgent=Count("pk", filter=open_status & Q(priority="URGENT")),
            unassigned=Count("pk", filter=open_status & Q(assigned_to__isnull=True)),
        )
        # Group by category and include zero-count categories for a stable UI.
        counts = {row["category"]: row["count"] for row in grievances.order_by().values("category").annotate(count=Count("pk"))}
        categories = [{"key": key, "label": label, "count": counts.get(key, 0)}
                      for key, label in Grievance.Category.choices]
        recent = list(grievances.order_by("-created_at", "-pk").values(
            "id", "reference_id", "title", "category", "priority", "status", "created_at")[:5])
        data = {"grievances": stats, "categories": categories, "recent_grievances": recent}
        # Village-wide account and service data belongs to admins only.
        if admin:
            users = get_user_model().objects
            now = timezone.now()
            data["village"] = {
                "residents": users.filter(role="resident").count(),
                "officials": users.filter(role="official", is_active=True).count(),
                "schemes": GovernmentScheme.objects.filter(is_active=True).count(),
                "notices": Notice.objects.count(),
                "utilities": Utility.objects.filter(is_active=True).count(),
            }
            data["expiring_schemes"] = GovernmentScheme.objects.filter(
                is_active=True, end_date__gte=now, end_date__lte=now + timedelta(days=7)).count()
        return Response(data)
