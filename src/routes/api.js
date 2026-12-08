const express = require('express');
const { Animal, Tutor } = require('../models');
const { autenticar, autorizar } = require('../middlewares/auth');

const router = express.Router();

router.get('/animais', autenticar, autorizar('animais'), function (req, res) {
  Animal.findAll({
    include: [{ model: Tutor, as: 'tutor', attributes: ['id', 'nome'] }],
    order: [['nome', 'ASC']]
  })
    .then(function (animais) { res.json(animais); })
    .catch(function (err) {
      console.error(err);
      res.status(500).json({ erro: 'Erro ao listar os animais.' });
    });
});

module.exports = router;
