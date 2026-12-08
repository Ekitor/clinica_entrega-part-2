function dois(n) {
  return String(n).padStart(2, '0');
}

function data(valor) {
  if (!valor) return '';
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const p = valor.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  const d = new Date(valor);
  if (isNaN(d.getTime())) return String(valor);
  return dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + '/' + d.getFullYear();
}

function dataHora(valor) {
  if (!valor) return '';
  const d = new Date(valor);
  if (isNaN(d.getTime())) return String(valor);
  return data(d) + ' ' + dois(d.getHours()) + ':' + dois(d.getMinutes());
}

function paraInputDataHora(valor) {
  if (!valor) return '';
  const d = new Date(valor);
  if (isNaN(d.getTime())) return '';
  return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()) +
    'T' + dois(d.getHours()) + ':' + dois(d.getMinutes());
}

function hoje() {
  const d = new Date();
  return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate());
}

function moeda(valor) {
  if (valor === null || valor === undefined || valor === '') return '';
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

function resumir(texto, max) {
  if (!texto) return '';
  const limite = max || 60;
  return texto.length > limite ? texto.slice(0, limite) + '...' : texto;
}

module.exports = { data, dataHora, paraInputDataHora, hoje, moeda, resumir };
