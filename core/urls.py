from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import ProjectViewSet, TaskViewSet, RegisterView

router = DefaultRouter()
router.register(r'projects', ProjectViewSet, basename='projects')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),

    # Task APIs under project
    path(
        'projects/<int:project_id>/tasks/',
        TaskViewSet.as_view({
            'get': 'list',
            'post': 'create'
        }),
        name='task-list-create'
    ),
    path(
        'projects/<int:project_id>/tasks/<int:pk>/',
        TaskViewSet.as_view({
            'put': 'update',
            'patch': 'partial_update',
            'delete': 'destroy'
        }),
        name='task-detail'
    ),
]

urlpatterns += router.urls
