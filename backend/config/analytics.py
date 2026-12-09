from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

from django.db.models import Avg, Count, F, Q, ExpressionWrapper, DurationField
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from grievances.models import Grievance
from .dashboard import IsDashboardMember


class DashboardAnalyticsView(APIView):
    """Provide compact reports for admins and personal workload reports for officials."""

    permission_classes = [IsDashboardMember]

    def get(self, request):
        """Report on grievances submitted within a selectable number of calendar days."""
        period = request.query_params.get("days", "30")
        if period not in ("7", "30", "90"):
            raise ValidationError({"days": "Choose 7, 30 or 90 days."})
        days = int(period)
        tz = ZoneInfo("Asia/Kolkata")
        today = timezone.localdate(timezone=tz)
        first = today - timedelta(days=days - 1)

        # Officials can never obtain reports about another official or the whole village.
        admin = request.user.role == "admin"
        records = Grievance.objects.filter(
            created_at__gte=datetime.combine(first, time.min, tzinfo=tz),
            created_at__lt=datetime.combine(today + timedelta(days=1), time.min, tzinfo=tz))
        if not admin:
            records = records.filter(assigned_to=request.user)

        # Counts use current status of the selected submission cohort, not status-event history.
        open_filter = Q(status__in=["PENDING", "IN_PROGRESS"])
        totals = records.aggregate(
            total=Count("pk"), pending=Count("pk", filter=Q(status="PENDING")),
            in_progress=Count("pk", filter=Q(status="IN_PROGRESS")),
            resolved=Count("pk", filter=Q(status="RESOLVED")),
            rejected=Count("pk", filter=Q(status="REJECTED")),
            urgent=Count("pk", filter=open_filter & Q(priority="URGENT")),
        )
        duration = records.filter(status="RESOLVED", resolved_at__isnull=False,
                                  resolved_at__gte=F("created_at")).aggregate(
            average=Avg(ExpressionWrapper(F("resolved_at") - F("created_at"),
                                          output_field=DurationField())))["average"]
        totals["average_resolution_hours"] = round(duration.total_seconds() / 3600, 1) if duration is not None else None

        # Daily submissions include empty days so the chart has a continuous time axis.
        grouped = records.order_by().annotate(day=TruncDate("created_at", tzinfo=tz)).values("day").annotate(count=Count("pk"))
        day_counts = {row["day"]: row["count"] for row in grouped}
        trend = [{"date": first + timedelta(days=i), "count": day_counts.get(first + timedelta(days=i), 0)}
                 for i in range(days)]

        # Return every configured choice, including categories without complaints.
        def breakdown(field, choices):
            """Convert grouped database counts into stable chart rows."""
            counts = {row[field]: row["count"] for row in records.order_by().values(field).annotate(count=Count("pk"))}
            return [{"key": key, "label": label, "count": counts.get(key, 0)} for key, label in choices]

        data = {"days": days, "start": first, "end": today, "totals": totals, "trend": trend,
                "categories": breakdown("category", Grievance.Category.choices),
                "priorities": breakdown("priority", Grievance.Priority.choices)}
        if admin:
            # Current assignee workload only; this is not a lifetime performance ranking.
            data["workload"] = list(records.filter(assigned_to__role="official").order_by()
                .values("assigned_to_id", "assigned_to__full_name")
                .annotate(total=Count("pk"), open=Count("pk", filter=open_filter),
                          resolved=Count("pk", filter=Q(status="RESOLVED")))
                .order_by("-open", "assigned_to_id")[:10])
            data["unassigned"] = records.filter(open_filter, assigned_to__isnull=True).count()
        return Response(data)
