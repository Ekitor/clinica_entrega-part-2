const PERMISSOES = {
  administrador: '*',
  funcionario: ['tutores', 'animais', 'consultas']
};

function podeAcessar(perfil, recurso) {
  const permitido = PERMISSOES[perfil];
  if (!permitido) return false;
  return permitido === '*' || permitido.indexOf(recurso) !== -1;
}

module.exports = { PERMISSOES, podeAcessar };
