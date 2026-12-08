require('dotenv').config();
const { sequelize, Usuario } = require('./models');
const app = require('./app');

const PORT = process.env.PORT || 3000;

async function criarUsuariosIniciais() {
  const total = await Usuario.count();
  if (total > 0) return;
  await Usuario.create({ nome: 'Administrador', email: 'admin@clinica.com', senha: 'admin123', perfil: 'administrador' });
  await Usuario.create({ nome: 'Funcionário', email: 'funcionario@clinica.com', senha: 'func123', perfil: 'funcionario' });
  console.log('Usuários iniciais criados:');
  console.log('  administrador -> admin@clinica.com / admin123');
  console.log('  funcionário   -> funcionario@clinica.com / func123');
}

async function iniciar() {
  try {
    await sequelize.authenticate();
    console.log('Conectado ao banco de dados SQLite.');

    await sequelize.sync();
    console.log('Tabelas sincronizadas.');

    await criarUsuariosIniciais();

    app.listen(PORT, function () {
      console.log('Servidor rodando em http://localhost:' + PORT);
    });
  } catch (err) {
    console.error('Falha ao iniciar a aplicação:', err.message);
    process.exit(1);
  }
}

iniciar();
