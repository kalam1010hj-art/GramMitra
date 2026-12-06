from django.db.models import Q
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated,IsAuthenticatedOrReadOnly
from ..models import Grievance,GrievanceUpdates
from django.shortcuts import get_object_or_404
from .serializers import GrievanceSerializer,GrievanceUpdateSerializer,GrievanceDetailsSerializer
from .permission import IsAdminOrReadOnly,GrievancePermissions,GrievanceUpdatePermissions
from .pagination import grievnacePagination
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
    permission_classes = [GrievanceUpdatePermissions]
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


