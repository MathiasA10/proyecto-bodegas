export function extraerMensajeError(error, fallback = 'Ocurrió un error. Intenta nuevamente.') {
  if (!error) return fallback;

  const data = error.response?.data;
  if (typeof data === 'string' && data.trim()) return data;

  if (data?.error) return data.error;
  if (data?.detail) return data.detail;

  if (data && typeof data === 'object') {
    const mensajes = Object.entries(data)
      .map(([campo, valor]) => {
        if (campo === 'non_field_errors') {
          return Array.isArray(valor) ? valor.join(' ') : valor;
        }
        const detalle = Array.isArray(valor) ? valor.join(' ') : valor;
        return `${campo}: ${detalle}`;
      })
      .filter(Boolean);

    if (mensajes.length > 0) return mensajes.join(' | ');
  }

  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
    return 'No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.';
  }

  if (error.response?.status === 401) {
    return 'Tu sesión expiró. Inicia sesión nuevamente.';
  }

  if (error.response?.status === 429) {
    return 'Demasiados intentos. Espera un momento e intenta nuevamente.';
  }

  if (error.response?.status >= 500) {
    return 'El servidor tuvo un problema. Intenta nuevamente en unos minutos.';
  }

  return fallback;
}
