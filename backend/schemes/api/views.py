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
    category = request.query_params.get("category", "").strip()
    search = request.query_params.get("search", "").strip()
    if category:
        queryset = queryset.filter(category=category)
    if search:
        queryset = queryset.filter(Q(name__icontains=search) | Q(description__icontains=search))
    return queryset.order_by("-created_at", "-pk")


class SchemeView(APIView):
    permission_classes = [IsAdminorReadonly]

    def get(self, request):
        schemes = filtered_schemes(GovernmentScheme.objects.filter(is_active=True), request)
        paginator = SchemesPagination()
        page = paginator.paginate_queryset(schemes, request)
        return paginator.get_paginated_response(SchemeSerializer(page, many=True).data)

    def post(self, request):
        serializer = SchemeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)


class SchemeDetailsView(APIView):
    permission_classes = [IsAdminorReadonly]

    def get(self, request, pk):
        scheme = get_object_or_404(GovernmentScheme, pk=pk, is_active=True)
        return Response(SchemeSerializer(scheme).data)

    def put(self, request, pk):
        return self.save(request, pk, partial=False)

    def patch(self, request, pk):
        return self.save(request, pk, partial=True)

    def save(self, request, pk, partial):
        scheme = get_object_or_404(GovernmentScheme, pk=pk)
        serializer = SchemeSerializer(scheme, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        get_object_or_404(GovernmentScheme, pk=pk).delete()
        return Response(status=204)


class ManageSchemesView(SchemeView):
    permission_classes = [IsSchemeAdmin]

    def get(self, request):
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
    permission_classes = [IsSchemeAdmin]

    def get(self, request, pk):
        return Response(SchemeSerializer(get_object_or_404(GovernmentScheme, pk=pk)).data)
