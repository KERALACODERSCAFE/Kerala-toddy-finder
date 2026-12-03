from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    """Staff account for the Django admin.

    There are no public accounts in v1. The custom model exists now because
    Django cannot switch to one after the first migration has run.
    """

    class Meta:
        db_table = "users"
