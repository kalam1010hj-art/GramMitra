from django.db.models import Q, Count
from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, BasePermission
from rest_framework.exceptions import ValidationError
from .serializers import NoticeSerializer
from ..models import Notice
from .pagination import NoticePagination


class IsNoticeAdmin(BasePermission):
    """Handle is notice admin requests."""
    def has_permission(self, request, view):
        """Check whether the current user may access this endpoint."""
        user = request.user
        return bool(user.is_authenticated and user.is_active and user.role == "admin")


def filtered_notices(request):
    """Apply search and ordering to notice records."""
    notices = Notice.objects.all()
    search = request.query_params.get("search", "").strip()
    if search:
        notices = notices.filter(Q(title__icontains=search) | Q(description__icontains=search))
    return notices.order_by("-published_at", "-pk")


def serialize(notices, request, many=False):
    """Serialize notice records with the request context."""
    return NoticeSerializer(notices, many=many, context={"request": request})


class NoticeView(APIView):
    """Handle notice requests."""
    permission_classes = [AllowAny]

    def get(self, request):
        """Retrieve records and return serialized data."""
        paginator = NoticePagination()
        page = paginator.paginate_queryset(filtered_notices(request), request)
        return paginator.get_paginated_response(serialize(page, request, many=True).data)


class NoticeDetailsView(APIView):
    """Handle notice details requests."""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        """Retrieve records and return serialized data."""
        return Response(serialize(get_object_or_404(Notice, pk=pk), request).data)


class NoticeTricker(APIView):
    """Handle notice tricker requests."""
    permission_classes = [AllowAny]

    def get(self, request):
        """Retrieve records and return serialized data."""
        notices = Notice.objects.filter(display_it=True).order_by("-published_at", "-pk")
        return Response(serialize(notices, request, many=True).data)


class ManageNoticesView(APIView):
    """Handle manage notices requests."""
    permission_classes = [IsNoticeAdmin]

    def get(self, request):
        """Retrieve records and return serialized data."""
        stats = Notice.objects.aggregate(total=Count("id"),
            important=Count("id", filter=Q(is_important=True)),
            ticker=Count("id", filter=Q(display_it=True)))
        notices = filtered_notices(request)
        for param, field in [("important", "is_important"), ("ticker", "display_it")]:
            value = request.query_params.get(param, "")
            if value not in ("", "true", "false"):
                raise ValidationError({param: "Use true or false."})
            if value:
                notices = notices.filter(**{field: value == "true"})
        paginator = NoticePagination()
        paginator.page_size = 10
        page = paginator.paginate_queryset(notices, request)
        response = paginator.get_paginated_response(serialize(page, request, many=True).data)
        response.data["stats"] = stats
        return response

    def post(self, request):
        """Validate submitted data and create the requested record."""
        serializer = NoticeSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)


class ManageNoticeDetailsView(APIView):
    """Handle manage notice details requests."""
    permission_classes = [IsNoticeAdmin]

    def get(self, request, pk):
        """Retrieve records and return serialized data."""
        return Response(serialize(get_object_or_404(Notice, pk=pk), request).data)

    def patch(self, request, pk):
        """Apply partial changes after validation and permission checks."""
        notice = get_object_or_404(Notice, pk=pk)
        serializer = NoticeSerializer(notice, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        """Remove the requested record and return the appropriate response."""
        get_object_or_404(Notice, pk=pk).delete()
        return Response(status=204)
