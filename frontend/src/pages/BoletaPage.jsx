import { useEffect, useState } from 'react';
import { ArrowLeft, FileText, Loader2, Printer, Store } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

import api from '../api/client';
import { formatearMetodoPago, formatearMoneda } from '../utils/formatos';

export default function BoletaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [boleta, setBoleta] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    api
      .get(`cliente/pedidos/${id}/boleta/`)
      .then((res) => {
        if (activo) setBoleta(res.data);
      })
      .catch(() => {
        if (activo) setError('No pudimos cargar el comprobante.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (error || !boleta) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream-50 px-4 text-center">
        <FileText className="text-slate-300" size={44} />
        <p className="text-sm text-slate-600">{error || 'Comprobante no encontrado.'}</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Volver
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between print:hidden">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"
          >
            <ArrowLeft size={14} /> Volver
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white"
          >
            <Printer size={14} /> Imprimir
          </button>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-brand-700">
                <Store size={13} /> {boleta.bodega.nombre}
              </p>
              <p className="mt-1 text-xs text-slate-500">{boleta.bodega.direccion}</p>
              {boleta.bodega.telefono && (
                <p className="text-xs text-slate-500">{boleta.bodega.telefono}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase text-slate-400">Boleta</p>
              <p className="text-sm font-extrabold text-slate-900">
                {boleta.numero_comprobante}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">{boleta.fecha}</p>
            </div>
          </div>

          <div className="grid gap-3 border-b border-slate-200 py-4 text-xs sm:grid-cols-2">
            <div>
              <p className="font-bold text-slate-700">Cliente</p>
              <p className="text-slate-600">{boleta.cliente.nombre}</p>
              <p className="text-slate-500">{boleta.cliente.telefono}</p>
              <p className="text-slate-500">{boleta.cliente.direccion}</p>
            </div>
            <div className="sm:text-right">
              <p className="font-bold text-slate-700">Detalle</p>
              <p className="text-slate-500">
                {boleta.metodo_entrega === 'RECOJO' ? 'Recojo en tienda' : 'Delivery'}
              </p>
              <p className="text-slate-500">{formatearMetodoPago(boleta.metodo_pago)}</p>
              {boleta.telefono_pago && (
                <p className="text-slate-500">{boleta.telefono_pago}</p>
              )}
              {boleta.tarjeta_ultimos4 && (
                <p className="text-slate-500">
                  {boleta.tarjeta_marca || 'Tarjeta'} **** {boleta.tarjeta_ultimos4}
                </p>
              )}
            </div>
          </div>

          <table className="mt-4 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-400">
                <th className="pb-2">Producto</th>
                <th className="pb-2 text-center">Cant.</th>
                <th className="pb-2 text-right">P. unit.</th>
                <th className="pb-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {boleta.items.map((item, indice) => (
                <tr key={`${item.producto}-${indice}`} className="border-b border-slate-100">
                  <td className="py-2 text-slate-700">{item.producto}</td>
                  <td className="py-2 text-center text-slate-600">{item.cantidad}</td>
                  <td className="py-2 text-right text-slate-600">
                    {formatearMoneda(item.precio_unitario)}
                  </td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {formatearMoneda(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex justify-end">
            <div className="w-full max-w-xs space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatearMoneda(boleta.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>IGV incluido (18%)</span>
                <span>{formatearMoneda(boleta.igv)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1 text-sm font-extrabold text-slate-900">
                <span>Total</span>
                <span>{formatearMoneda(boleta.total)}</span>
              </div>
            </div>
          </div>

          <p className="mt-6 rounded-xl bg-accent-50 px-3 py-2 text-center text-[11px] font-medium text-accent-600">
            {boleta.leyenda}
          </p>
        </article>
      </div>
    </div>
  );
}
