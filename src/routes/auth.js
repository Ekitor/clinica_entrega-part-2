const express = require('express');
const { Usuario } = require('../models');

const router = express.Router();

router.get('/login', function (req, res) {
  if (req.session.usuario) return res.redirect('/');
  res.render('login', { titulo: 'Entrar' });
});

router.post('/login', function (req, res, next) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');

  Usuario.findOne({ where: { email: email } })
    .then(async function (usuario) {
      const valido = usuario ? await usuario.verificarSenha(senha) : false;
      if (!valido) {
        return res.status(401).render('login', { titulo: 'Entrar', erro: 'E-mail ou senha inválidos.', email: email });
      }
      req.session.regenerate(function (err) {
        if (err) return next(err);
        req.session.usuario = { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil };
        req.session.save(function () { res.redirect('/'); });
      });
    })
    .catch(next);
});

router.post('/logout', function (req, res) {
  req.session.destroy(function () {
    res.redirect('/login');
  });
});

module.exports = router;
