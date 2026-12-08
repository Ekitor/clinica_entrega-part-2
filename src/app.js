const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const { engine } = require('express-handlebars');
const recursos = require('./config/recursos');
const { podeAcessar } = require('./config/permissoes');
const { autenticar, autorizar, ehApi } = require('./middlewares/auth');

const app = express();

app.engine('handlebars', engine({
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views', 'layouts'),
  partialsDir: path.join(__dirname, 'views', 'partials')
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'segredo-de-desenvolvimento',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 } // 8 horas
}));

app.use(function (req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.ano = new Date().getFullYear();

  const usuario = req.session.usuario || null;
  res.locals.usuario = usuario;
  if (usuario) {
    res.locals.menu = Object.keys(recursos)
      .filter(function (chave) { return podeAcessar(usuario.perfil, chave); })
      .map(function (chave) {
        return {
          chave: chave,
          titulo: recursos[chave].titulo,
          descricao: recursos[chave].descricao,
          ativo: req.path === '/' + chave || req.path.indexOf('/' + chave + '/') === 0
        };
      });
    res.locals.linkReact = podeAcessar(usuario.perfil, 'animais');
  }
  next();
});

const reactDist = path.join(__dirname, '..', 'frontend-react', 'dist');
const servirReact = express.static(reactDist);
app.use('/react', autenticar, autorizar('animais'), function (req, res, next) {
  if (!fs.existsSync(reactDist)) {
    return res.status(404).render('erro', {
      titulo: 'React não compilado',
      codigo: 404,
      mensagem: 'A aplicação React ainda não foi compilada. Rode "npm run build:react" no terminal.'
    });
  }
  servirReact(req, res, next);
});

app.use('/', require('./routes'));

app.use(function (req, res) {
  if (ehApi(req)) return res.status(404).json({ erro: 'Rota não encontrada.' });
  res.status(404).render('erro', { titulo: 'Não encontrado', codigo: 404, mensagem: 'A página que você procurou não existe.' });
});

app.use(function (err, req, res, next) {
  console.error(err);
  if (ehApi(req)) return res.status(500).json({ erro: 'Erro interno do servidor.' });
  res.status(500).render('erro', { titulo: 'Erro', codigo: 500, mensagem: 'Ocorreu um erro inesperado. Tente novamente.' });
});

module.exports = app;
