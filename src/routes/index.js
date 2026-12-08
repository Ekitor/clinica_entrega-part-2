const express = require('express');
const recursos = require('../config/recursos');
const criarCrud = require('./crud');
const { autenticar, autorizar } = require('../middlewares/auth');

const router = express.Router();

router.use(require('./auth'));                       
router.get('/', autenticar, function (req, res) {   
  res.render('home', { titulo: 'Início' });
});

router.use('/api', require('./api'));                


Object.keys(recursos).forEach(function (chave) {
  router.use('/' + chave, autenticar, autorizar(chave), criarCrud(chave, recursos[chave]));
});

module.exports = router;
