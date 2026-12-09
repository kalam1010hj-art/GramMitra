from django.db.models import Q, Count
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from .permisions import IsAdminorReadonly, IsSchemeAdmin
from .serializers import SchemeSerializer
from ..models import GovernmentScheme
from .pagination import SchemesPagination


def filtered_schemes(queryset, request):
    """Apply search and category filters to the supplied queryset."""
    category = request.query_params.get("category", "").strip()
    search = request.query_params.get("search", "").strip()
    if category:
        queryset = queryset.filter(category=category)
    if search:
        queryset = queryset.filter(Q(name__icontains=search) | Q(description__icontains=search))
    return queryset.order_by("-created_at", "-pk")


class SchemeView(APIView):
    """Handle scheme requests."""
    permission_classes = [IsAdminorReadonly]

    def get(self, request):
        """Retrieve records and return serialized data."""
        schemes = filtered_schemes(GovernmentScheme.objects.filter(is_active=True), request)
        paginator = SchemesPagination()
        page = paginator.paginate_queryset(schemes, request)
        return paginator.get_paginated_response(SchemeSerializer(page, many=True).data)

    def post(self, request):
        """Validate submitted data and create the requested record."""
        serializer = SchemeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)


class SchemeDetailsView(APIView):
    """Handle scheme details requests."""
    permission_classes = [IsAdminorReadonly]

    def get(self, request, pk):
        """Retrieve records and return serialized data."""
        scheme = get_object_or_404(GovernmentScheme, pk=pk, is_active=True)
        return Response(SchemeSerializer(scheme).data)

    def put(self, request, pk):
        """Validate and replace the editable fields."""
        return self.save(request, pk, partial=False)

    def patch(self, request, pk):
        """Apply partial changes after validation and permission checks."""
        return self.save(request, pk, partial=True)

    def save(self, request, pk, partial):
        """Validate the submitted changes and persist the record."""
        scheme = get_object_or_404(GovernmentScheme, pk=pk)
        serializer = SchemeSerializer(scheme, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        """Remove the requested record and return the appropriate response."""
        get_object_or_404(GovernmentScheme, pk=pk).delete()
        return Response(status=204)


class ManageSchemesView(SchemeView):
    """Handle manage schemes requests."""
    permission_classes = [IsSchemeAdmin]

    def get(self, request):
        """Retrieve records and return serialized data."""
        all_schemes = GovernmentScheme.objects.all()
        stats = all_schemes.aggregate(total=Count("id"),
            active=Count("id", filter=Q(is_active=True)),
            inactive=Count("id", filter=Q(is_active=False)))
        schemes = filtered_schemes(all_schemes, request)
        state = request.query_params.get("status", "")
        if state not in ("", "active", "inactive"):
            raise ValidationError({"status": "Invalid publication status."})
        if state:
            schemes = schemes.filter(is_active=state == "active")
        paginator = SchemesPagination()
        page = paginator.paginate_queryset(schemes, request)
        response = paginator.get_paginated_response(SchemeSerializer(page, many=True).data)
        response.data["stats"] = stats
        return response


class ManageSchemeDetailsView(SchemeDetailsView):
    """Handle manage scheme details requests."""
    permission_classes = [IsSchemeAdmin]

    def get(self, request, pk):
        """Retrieve records and return serialized data."""
        return Response(SchemeSerializer(get_object_or_404(GovernmentScheme, pk=pk)).data)
