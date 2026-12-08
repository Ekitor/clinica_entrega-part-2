const { podeAcessar } = require('../config/permissoes');

function ehApi(req) {
  return req.originalUrl.indexOf('/api') === 0;
}


function autenticar(req, res, next) {
  if (req.session && req.session.usuario) return next();
  if (ehApi(req)) return res.status(401).json({ erro: 'Não autenticado.' });
  return res.redirect('/login');
}


function autorizar(recurso) {
  return function (req, res, next) {
    if (podeAcessar(req.session.usuario.perfil, recurso)) return next();
    if (ehApi(req)) return res.status(403).json({ erro: 'Sem permissão.' });
    return res.status(403).render('erro', {
      titulo: 'Acesso negado',
      codigo: 403,
      mensagem: 'Você não tem permissão para acessar esta área.'
    });
  };
}

module.exports = { autenticar, autorizar, ehApi };
