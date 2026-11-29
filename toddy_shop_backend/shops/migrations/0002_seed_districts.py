from django.db import migrations
from django.utils.text import slugify

KERALA_DISTRICTS = [
    "Alappuzha",
    "Ernakulam",
    "Idukki",
    "Kannur",
    "Kasaragod",
    "Kollam",
    "Kottayam",
    "Kozhikode",
    "Malappuram",
    "Palakkad",
    "Pathanamthitta",
    "Thiruvananthapuram",
    "Thrissur",
    "Wayanad",
]


def seed(apps, schema_editor):
    District = apps.get_model("shops", "District")
    for name in KERALA_DISTRICTS:
        District.objects.get_or_create(slug=slugify(name), defaults={"name": name})


def unseed(apps, schema_editor):
    District = apps.get_model("shops", "District")
    District.objects.filter(slug__in=[slugify(n) for n in KERALA_DISTRICTS]).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("shops", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed, unseed),
    ]
