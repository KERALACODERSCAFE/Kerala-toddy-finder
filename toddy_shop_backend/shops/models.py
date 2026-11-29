from django.db import models


class District(models.Model):
    """One of Kerala's 14 districts. Rows are created by a data migration."""

    name = models.CharField(max_length=50, unique=True)
    slug = models.SlugField(max_length=50, unique=True)

    class Meta:
        db_table = "districts"
        ordering = ["name"]

    def __str__(self):
        return self.name
