from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import NoticeSerializer
from ..models import Notice
from django.db.models import Q
from .pagination import NoticePagination


# This view is used for Notice Page  to display all available notices in the Database.
# And also used for Notice Tricker component to display important notices

class NoticeView(APIView):

    def get(self,request):
        notices = Notice.objects.all()
        search = request.query_params.get("search",None)
        if search:
            notices = Notice.objects.filter(Q(title__icontains = search)| Q(description__icontains = search))
        paginator = NoticePagination()
        page = paginator.paginate_queryset(notices,request)
        serializer = NoticeSerializer(page,many = True)
        return paginator.get_paginated_response(serializer.data)

class NoticeDetailsView(APIView):
    def get(self,request,pk):
       try:
           notice = Notice.objects.get(id=pk )
           serializer = NoticeSerializer(notice)
           return Response(serializer.data)
       except Notice.DoesNotExist:
           return Response({"details":"Notice doesn't exist."},status=404)

class NoticeTricker(APIView):

    def get(self,request):
        notices = Notice.objects.filter(display_it=True)
        serializer = NoticeSerializer(notices,many = True)
        return Response(serializer.data)











    

