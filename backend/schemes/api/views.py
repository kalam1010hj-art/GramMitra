from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q
from .permisions import IsAdminorReadonly
from rest_framework.permissions import IsAuthenticated
from .serializers import SchemeSerializer
from ..models import GovernmentScheme
from .pagination import SchemesPagination




class SchemeView(APIView):
    permission_classes = [IsAdminorReadonly]
    def get(self,request):

        category = request.query_params.get("category")
        search   = request.query_params.get("search")
        schemes = GovernmentScheme.objects.all()
        if category:
            schemes = schemes.filter(category=category)
        if search:
            schemes = schemes.filter(Q(name__icontains = search) | Q(description__icontains = search))

        




        

        paginator = SchemesPagination()
        page = paginator.paginate_queryset(schemes,request)
        serializer = SchemeSerializer(page,many=True)
        
        return paginator.get_paginated_response(serializer.data)

    def post(self,request):
        serializer = SchemeSerializer(data = request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response({"error":serializer.errors})
    
    
class SchemeDetailsView(APIView):
    permission_classes = [IsAdminorReadonly]
    def get(self,request,pk):
        try:
            scheme = GovernmentScheme.objects.get(id=pk)
            serializer = SchemeSerializer(scheme)
            return Response(serializer.data)
        except GovernmentScheme.DoesNotExist:
            return Response({"error":"not found"},status=404)

    def put(self,request,pk):
        scheme = GovernmentScheme.objects.get(id =pk)
        serializer = SchemeSerializer(scheme,data = request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response({"error":serializer.errors})

    def patch(self,request,pk):
        scheme = GovernmentScheme.objects.get(id =pk)
        serializer = SchemeSerializer(scheme,data = request.data,partial = True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response({"error":serializer.errors})
    def delete(self,request,pk):
        scheme = GovernmentScheme.objects.get(id=pk)
        scheme.delete()
        return Response({"Message":"sucessfully deleted!"})
    