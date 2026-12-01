export const IGV_RATE = 0.18;

const METODOS_PAGO = {
  YAPE: 'Yape',
  PLIN: 'Plin',
  CONTRA_ENTREGA: 'Contra entrega',
  TARJETA: 'Tarjeta',
};

export function desglosarIgv(total) {
  const valor = Number(total) || 0;
  const subtotal = valor / (1 + IGV_RATE);
  const igv = valor - subtotal;
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    igv: Math.round(igv * 100) / 100,
    total: Math.round(valor * 100) / 100,
  };
}

export function formatearMetodoPago(metodo) {
  return METODOS_PAGO[metodo] || metodo || '';
}

export function formatearMoneda(valor) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
  }).format(Number(valor) || 0);
}
