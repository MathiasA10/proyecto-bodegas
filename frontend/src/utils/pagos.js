export const TARJETAS_PRUEBA = {
  '4111111111111111': { exito: true, mensaje: 'Pago aprobado.', marca: 'Visa' },
  '5555555555554444': { exito: true, mensaje: 'Pago aprobado.', marca: 'Mastercard' },
  '4000000000000002': { exito: false, mensaje: 'Tarjeta rechazada por el banco.' },
  '4000000000009995': { exito: false, mensaje: 'Saldo insuficiente.' },
};

export function soloDigitos(valor = '') {
  return valor.replace(/\D/g, '');
}

export function formatearNumeroTarjeta(valor = '') {
  return soloDigitos(valor).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function luhnValido(numero = '') {
  const digitos = soloDigitos(numero);
  if (digitos.length < 13 || digitos.length > 19) return false;

  let suma = 0;
  let alternar = false;
  for (let i = digitos.length - 1; i >= 0; i -= 1) {
    let digito = Number(digitos[i]);
    if (alternar) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    suma += digito;
    alternar = !alternar;
  }
  return suma % 10 === 0;
}

export function detectarMarca(numero = '') {
  const digitos = soloDigitos(numero);
  if (digitos.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digitos)) return 'Mastercard';
  if (/^3[47]/.test(digitos)) return 'American Express';
  return 'Tarjeta';
}

export function vencimientoValido(valor = '') {
  const coincidencia = valor.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!coincidencia) return false;

  const mes = Number(coincidencia[1]);
  const anio = 2000 + Number(coincidencia[2]);
  if (mes < 1 || mes > 12) return false;

  const ahora = new Date();
  const finMes = new Date(anio, mes, 0, 23, 59, 59);
  return finMes >= ahora;
}

export function simularTarjeta(numero = '') {
  const digitos = soloDigitos(numero);
  const resultado = TARJETAS_PRUEBA[digitos];
  if (!resultado) {
    return {
      exito: false,
      mensaje: 'Usa una tarjeta de prueba válida.',
    };
  }
  return {
    ...resultado,
    marca: resultado.marca || detectarMarca(digitos),
  };
}
