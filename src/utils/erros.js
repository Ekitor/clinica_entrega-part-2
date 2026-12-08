class ErroNegocio extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroNegocio';
  }
}

function mensagensDeErro(err) {
  if (err instanceof ErroNegocio) return [err.message];

  if (err.name === 'SequelizeUniqueConstraintError') {
    const campos = (err.errors || []).map(function (e) { return e.path; }).filter(Boolean);
    return ['Já existe um registro com o mesmo valor' + (campos.length ? ' em: ' + campos.join(', ') : '') + '.'];
  }
  if (err.name === 'SequelizeValidationError') {
    return err.errors.map(function (e) { return e.message; });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return ['Operação não permitida: existem registros vinculados a este item, ou a referência informada é inválida.'];
  }
  console.error(err);
  return ['Erro interno do servidor. Tente novamente.'];
}

module.exports = { ErroNegocio, mensagensDeErro };
