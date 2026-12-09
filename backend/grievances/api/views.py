from django.db import transaction
from django.utils import timezone
from django.db.models import Q,Count

from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated,IsAuthenticatedOrReadOnly
from ..models import Grievance,GrievanceUpdates
from django.shortcuts import get_object_or_404
from .serializers import GrievanceSerializer,GrievanceUpdateSerializer,GrievanceDetailsSerializer,ManageGrievanceSerializer,UserSerializer,GrievanceManagementWriteSerializer
from .permission import GrievancePermissions,GrievanceUpdatePermissions,ManageGrievancePermissions
from .pagination import grievnacePagination
from django.contrib.auth import get_user_model

class GrievanceView(APIView):
    """Handle grievance requests."""
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self,request):
        """Retrieve records and return serialized data."""
        grievances = Grievance.objects.all()
        search = request.query_params.get("search","").strip()
        category = request.query_params.get("category")
        paginator = grievnacePagination()
        #search
        if search:
            query = Q(title__icontains=search)|Q(category__icontains = search)|Q(reference_id = search)
            grievances = grievances.filter(query)
        if category:
            grievances = grievances.filter(category=category)
        grievances = grievances.order_by("-created_at", "-id")
        page = paginator.paginate_queryset(grievances,request)
        serializer = GrievanceSerializer(page,many = True)
        return paginator.get_paginated_response(serializer.data)

    def post(self,request):
        """Validate submitted data and create the requested record."""
        serializer = GrievanceSerializer(data=request.data)
        user = request.user
        print(user)
        if serializer.is_valid():
            print(serializer.validated_data)
            serializer.save(user=user)
            
            return Response(serializer.data,status=201)
        return Response(serializer.errors,status=400)
    

class GrievanceDetailsView(APIView):
   """Handle grievance details requests."""

   permission_classes = [GrievancePermissions]

   def get(self,request,pk):
       """Retrieve records and return serialized data."""
       grievance = get_object_or_404(Grievance, id=pk)
       serializer = GrievanceDetailsSerializer(grievance)
       return Response(serializer.data)
       

   

   def patch(self,request,pk):
       """Apply partial changes after validation and permission checks."""
       grievance = get_object_or_404(Grievance, id=pk)
       self.check_object_permissions(request, grievance)
       serializer = GrievanceSerializer(grievance,data=request.data,partial = True)
       if serializer.is_valid():
           serializer.save()
           return Response(serializer.data)
       return Response(serializer.errors,status=400)


# view for handling Grievance updates these updates are only allowed for assigned official and admin to update ,delete  and post

class GrievanceUpdateView(APIView):
    """Handle grievance update requests."""
    permission_classes = [ManageGrievancePermissions]

    def post(self, request, pk=None):
        """Validate submitted data and create the requested record."""
        serializer = GrievanceUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            grievance = get_object_or_404(
                Grievance.objects.select_for_update(),
                pk=pk if pk is not None else request.data.get("grievance")
            )
            self.check_object_permissions(request, grievance)
            old_status = grievance.status
            new_status = serializer.validated_data["new_status"]
            serializer.save(grievance=grievance, old_status=old_status,
                            updated_by=request.user)
            grievance.status = new_status
            if new_status == Grievance.Status.RESOLVED:
                if grievance.resolved_at is None:
                    grievance.resolved_at = timezone.now()
            else:
                grievance.resolved_at = None
            grievance.save(update_fields=["status", "resolved_at", "updated_at"])
        return Response({"update": serializer.data, "current_status": grievance.status,
                         "resolved_at": grievance.resolved_at}, status=201)


class GrievanceUpdateDetailsView(APIView):
    """Handle grievance update details requests."""
    permission_classes = [ManageGrievancePermissions]
    def patch(self,request,pk):
        """Apply partial changes after validation and permission checks."""
        grievanceUpdate = GrievanceUpdates.objects.get(id=pk)
        serializer = GrievanceUpdateSerializer(grievanceUpdate,data = request.data,partial = True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors,status=400)

    def delete(self,request,pk):
        """Remove the requested record and return the appropriate response."""
        grievanceUpdate = GrievanceUpdates.objects.get(id=pk)
        grievanceUpdate.delete()
        return Response({"message":"Deleted successFully"},status=201)




# Dashboard Views


# This view is used manage Grievances and provides overview of the grievances and send list of grievances and stats of grievances as response to frontend.
class ManageGrievanceView(APIView):
    """Handle manage grievance requests."""
    permission_classes = [ManageGrievancePermissions]
    def get(self,request):
        """Retrieve records and return serialized data."""
        category = request.query_params.get("category",None)
        status = request.query_params.get("status",None)
        priority = request.query_params.get("priority",None)
        search = request.query_params.get("search",None)
        user = request.user
        grievances = Grievance.objects.all()
        if(user.role == "official"):
            grievances = grievances.filter(assigned_to_id = user.id)
        stats = grievances.aggregate(
            total = Count("id"),
            pending = Count("id",filter=Q(status = "PENDING")),
            in_progress = Count("id",filter=Q(status = "IN_PROGRESS")),
            rejected = Count("id",filter=Q(status = "REJECTED")),
            resolved = Count("id",filter=Q(status = "RESOLVED")),
            un_assigned = Count("id",filter=Q(assigned_to__isnull = True,status__in=["PENDING", "IN_PROGRESS"]))
        )
        search = (search or "").strip()
        exact_match = grievances.filter(reference_id__iexact=search) if search else None
        if exact_match is not None and exact_match.exists():
            grievances = exact_match
        else:
            if category:
                grievances = grievances.filter(category=category)
            if status:
                grievances = grievances.filter(status=status)
            if priority:
                grievances = grievances.filter(priority=priority)
            if search:
                grievances = grievances.filter(Q(title__icontains=search) | Q(description__icontains=search))
        grievances = grievances.order_by("-created_at", "-id")
        paginator = grievnacePagination()
        page = paginator.paginate_queryset(grievances, request)
        serializer = GrievanceSerializer(page, many=True)
        response = paginator.get_paginated_response(serializer.data)
        response.data["results"] = {"stats": stats, "grievances": serializer.data}
        return response

# This Views  is used to Manage specific grievances in the dashboard
# "GET" method is used to retrive a specific grievance and admin can access any grievances and "official can access only assigned grievances to them". and Resident can access these View.


class ManageGrievanceDetailsView(APIView):
    """Handle manage grievance details requests."""
    permission_classes = [ManageGrievancePermissions]
    
    def get(self,request,pk):
            """Retrieve records and return serialized data."""
        
            User = get_user_model()
            grievance = get_object_or_404(Grievance, id=pk)
            officialUsers = User.objects.filter(role__in = ["official","admin"], is_active=True)
            self.check_object_permissions(request,grievance)
            userSerializer = UserSerializer(officialUsers,many = True)
            serializer = ManageGrievanceSerializer(grievance)
            return Response({
                "grievances":serializer.data,
                "official_users":userSerializer.data
            })
    def patch(self, request, pk):
        """Apply partial changes after validation and permission checks."""
        if request.user.role != "admin":
            raise PermissionDenied("Only admins can edit grievance details.")
        with transaction.atomic():
            grievance = get_object_or_404(Grievance.objects.select_for_update(), pk=pk)
            self.check_object_permissions(request, grievance)
            serializer = GrievanceManagementWriteSerializer(grievance, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            assignee = serializer.validated_data.get("assigned_to")
            if assignee is not None:
                assignee = get_user_model().objects.select_for_update().get(pk=assignee.pk)
                if not assignee.is_active or assignee.role not in ("official", "admin"):
                    from rest_framework.exceptions import ValidationError
                    raise ValidationError({"assigned_to": "Choose an active official or admin."})
                serializer.save(assigned_to=assignee)
            else:
                serializer.save()
        official_users = get_user_model().objects.filter(role__in=["official", "admin"], is_active=True)
        return Response({"grievances": ManageGrievanceSerializer(grievance).data,
                         "official_users": UserSerializer(official_users, many=True).data})

    def delete(self, request, pk):
        """Remove the requested record and return the appropriate response."""
        if request.user.role != "admin":
            raise PermissionDenied("Only admins can delete grievances.")
        with transaction.atomic():
            grievance = get_object_or_404(Grievance.objects.select_for_update(), pk=pk)
            self.check_object_permissions(request, grievance)
            grievance.delete()
        return Response(status=204)


from django.db.models import Count, Q
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import ValidationError
from .serializers import MyGrievanceSerializer


class MyGrievancePagination(PageNumberPagination):
    """Limit personal complaint results to ten per page."""

    page_size = 10


class MyGrievancesView(APIView):
    """List only grievances submitted by the authenticated user, regardless of role."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Scope by request.user before applying status and search filters."""
        records = Grievance.objects.filter(user=request.user)
        stats = records.aggregate(total=Count("pk"),
            pending=Count("pk", filter=Q(status="PENDING")),
            in_progress=Count("pk", filter=Q(status="IN_PROGRESS")),
            resolved=Count("pk", filter=Q(status="RESOLVED")),
            rejected=Count("pk", filter=Q(status="REJECTED")))
        status = request.query_params.get("status", "")
        if status:
            if status not in Grievance.Status.values:
                raise ValidationError({"status": "Invalid grievance status."})
            records = records.filter(status=status)
        search = request.query_params.get("search", "").strip()
        if search:
            records = records.filter(Q(title__icontains=search) | Q(reference_id__iexact=search))
        paginator = MyGrievancePagination()
        page = paginator.paginate_queryset(records.order_by("-created_at", "-pk"), request)
        response = paginator.get_paginated_response(MyGrievanceSerializer(page, many=True).data)
        response.data["stats"] = stats
        return response
