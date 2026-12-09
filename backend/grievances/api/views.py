from django.db.models import Q,Count

from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated,IsAuthenticatedOrReadOnly
from ..models import Grievance,GrievanceUpdates
from django.shortcuts import get_object_or_404
from .serializers import GrievanceSerializer,GrievanceUpdateSerializer,GrievanceDetailsSerializer,ManageGrievanceSerializer,UserSerializer
from .permission import GrievancePermissions,GrievanceUpdatePermissions,ManageGrievancePermissions
from .pagination import grievnacePagination
from django.contrib.auth import get_user_model

class GrievanceView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self,request):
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
        serializer = GrievanceSerializer(data=request.data)
        user = request.user
        print(user)
        if serializer.is_valid():
            print(serializer.validated_data)
            serializer.save(user=user)
            
            return Response(serializer.data,status=201)
        return Response(serializer.errors,status=400)
    

class GrievanceDetailsView(APIView):

   permission_classes = [GrievancePermissions]

   def get(self,request,pk):
       grievance = Grievance.objects.get(id=pk)
       serializer = GrievanceDetailsSerializer(grievance)
       return Response(serializer.data)
       

   

   def patch(self,request,pk):
       grievance = Grievance.objects.get(id=pk)
       self.check_object_permissions(request, grievance)
       serializer = GrievanceSerializer(grievance,data=request.data,partial = True)
       if serializer.is_valid():
           serializer.save()
           return Response(serializer.data)
       return Response(serializer.errors,status=400)


# view for handling Grievance updates these updates are only allowed for assigned official and admin to update ,delete  and post

class GrievanceUpdateView(APIView):
    permission_classes = [GrievanceUpdatePermissions]
    
    def post(self,request):
    
        grievance = get_object_or_404(Grievance,id=request.data.get("grievance"))
        user = request.user
        if (user.role != "admin" and grievance.assigned_to_id != user.id):
          raise PermissionDenied(
        "You are not assigned to this grievance."
    )
        serializer = GrievanceUpdateSerializer(data = request.data)
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response({"errors":serializer.errors,"detail":"something went wrong"},status=400)


class GrievanceUpdateDetailsView(APIView):
    permission_classes = [ManageGrievancePermissions]
    def patch(self,request,pk):
        grievanceUpdate = GrievanceUpdates.objects.get(id=pk)
        serializer = GrievanceUpdateSerializer(grievanceUpdate,data = request.data,partial = True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors,status=400)

    def delete(self,request,pk):
        grievanceUpdate = GrievanceUpdates.objects.get(id=pk)
        grievanceUpdate.delete()
        return Response({"message":"Deleted successFully"},status=201)




# Dashboard Views


# This view is used manage Grievances and provides overview of the grievances and send list of grievances and stats of grievances as response to frontend.
class ManageGrievanceView(APIView):
    permission_classes = [ManageGrievancePermissions]
    def get(self,request):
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
        if search:
            exact_match = grievances.filter(reference_id =search)
            if exact_match.exists():
                grievances = exact_match
                serializer = GrievanceSerializer(grievances,many = True)
                return Response({"stats":stats,"grievances":serializer.data})

            else:
                if category:
                   grievances = grievances.filter(category=category)
                if status:
                   grievances = grievances.filter(status = status)
                if priority:
                   grievances = grievances.filter(priority = priority)
                if search:
                   query = Q(reference_id = search) | Q(title__icontains =search) |Q(description__icontains = search)
                   grievances = grievances.filter(query)
                serializer = GrievanceSerializer(grievances,many = True)
                return Response({"stats":stats,"grievances":serializer.data})
        if category:
            grievances = grievances.filter(category=category)
        if status:
            grievances = grievances.filter(status = status)
        if priority:
            grievances = grievances.filter(priority = priority) 
        paginator = grievnacePagination()
        page = paginator.paginate_queryset(grievances,request)

               
        serializer = GrievanceSerializer(page,many = True)
        grievance_data = {"stats":stats,"grievances":serializer.data}

        return paginator.get_paginated_response(grievance_data)

# This Views  is used to Manage specific grievances in the dashboard
# "GET" method is used to retrive a specific grievance and admin can access any grievances and "official can access only assigned grievances to them". and Resident can access these View.


class ManageGrievanceDetailsView(APIView):
    permission_classes = [ManageGrievancePermissions]
    
    def get(self,request,pk):
        
            User = get_user_model()
            grievance = get_object_or_404(Grievance, id=pk)
            officialUsers = User.objects.filter(role__in = ["official","admin"])
            self.check_object_permissions(request,grievance)
            userSerializer = UserSerializer(officialUsers,many = True)
            serializer = ManageGrievanceSerializer(grievance)
            return Response({
                "grievances":serializer.data,
                "official_users":userSerializer.data
            })
    # This method is used to update grievance details and sends grievance details and official users list same as "GET method"
    def patch(self,request,pk):
        User = get_user_model()
        grievance = get_object_or_404(Grievance, id=pk)
        officialUsers = User.objects.filter(role__in = ["official","admin"])
        serializer = GrievanceSerializer(grievance,data = request.data,partial = True)
        if serializer.is_valid():
            serializer.save()
            serializer = ManageGrievanceSerializer(grievance)
            userSerializer = UserSerializer(officialUsers,many = True)
            return Response({
                            "grievances":serializer.data,
                            "official_users":userSerializer.data
                        })

            
            
        return Response(serializer.error_messages)
        




        
        




    