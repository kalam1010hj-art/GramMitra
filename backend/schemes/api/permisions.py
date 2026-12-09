from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsSchemeAdmin(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user.is_authenticated and user.is_active and user.role == "admin")


class IsAdminorReadonly(IsSchemeAdmin):
    def has_permission(self, request, view):
        return request.method in SAFE_METHODS or super().has_permission(request, view)
