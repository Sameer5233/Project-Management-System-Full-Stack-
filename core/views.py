from django.contrib.auth.models import User
from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import PermissionDenied
from django_filters.rest_framework import DjangoFilterBackend

from .models import Project, Task
from .serializers import ProjectSerializer, TaskSerializer


# =======================
# PROJECT VIEWSET
# =======================
class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


# =======================
# AUTH (REGISTER)
# =======================
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        email = request.data.get("email")

        if not username or not password:
            return Response(
                {"error": "Username and password are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(username=username).exists():
            return Response(
                {"error": "Username already exists"},
                status=status.HTTP_400_BAD_REQUEST
            )

        User.objects.create_user(
            username=username,
            password=password,
            email=email
        )

        return Response(
            {"message": "User registered successfully"},
            status=status.HTTP_201_CREATED
        )

# =======================
# TASK PAGINATION
# =======================
class TaskPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "limit"


# =======================
# TASK VIEWSET
# =======================
class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["status"]
    pagination_class = TaskPagination

    def get_queryset(self):
        project_id = self.kwargs.get("project_id")

        return Task.objects.filter(
            project__id=project_id,
            project__owner=self.request.user
        ).order_by("-created_at")

    # 🔥 KEY FIX — pagination controlled by `view` param
    def paginate_queryset(self, queryset):
        view_type = self.request.query_params.get("view")

        # Board view → NO pagination
        if view_type == "board":
            return None

        # List view → pagination
        return super().paginate_queryset(queryset)

    def perform_create(self, serializer):
        project_id = self.kwargs.get("project_id")

        try:
            project = Project.objects.get(
                id=project_id,
                owner=self.request.user
            )
        except Project.DoesNotExist:
            raise PermissionDenied("You do not have access to this project")

        serializer.save(project=project)
