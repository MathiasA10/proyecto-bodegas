from decimal import Decimal, ROUND_HALF_UP

from django.db import migrations


IGV_RATE = Decimal('0.18')


def backfill(apps, schema_editor):
    Bodega = apps.get_model('api', 'Bodega')
    Pedido = apps.get_model('api', 'Pedido')
    SecuenciaComprobante = apps.get_model('api', 'SecuenciaComprobante')

    for bodega in Bodega.objects.all().iterator():
        SecuenciaComprobante.objects.get_or_create(bodega=bodega)

        pedidos = Pedido.objects.filter(bodega=bodega).order_by('created_at', 'id')
        for pedido in pedidos.iterator():
            total = Decimal(str(pedido.total or '0.00'))
            subtotal = (total / (Decimal('1') + IGV_RATE)).quantize(
                Decimal('0.01'), rounding=ROUND_HALF_UP
            )
            igv = (total - subtotal).quantize(
                Decimal('0.01'), rounding=ROUND_HALF_UP
            )
            pedido.subtotal = subtotal
            pedido.igv = igv
            pedido.save(update_fields=['subtotal', 'igv'])


def reverse_backfill(apps, schema_editor):
    Pedido = apps.get_model('api', 'Pedido')
    Pedido.objects.update(subtotal=Decimal('0.00'), igv=Decimal('0.00'))


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0012_pedido_correlativo_comprobante_pedido_igv_and_more'),
    ]

    operations = [
        migrations.RunPython(backfill, reverse_backfill),
    ]
