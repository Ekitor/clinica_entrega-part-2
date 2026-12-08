const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');


const Usuario = require('./Usuario')(sequelize, DataTypes);
const Tutor = require('./Tutor')(sequelize, DataTypes);
const Animal = require('./Animal')(sequelize, DataTypes);
const Veterinario = require('./Veterinario')(sequelize, DataTypes);
const Consulta = require('./Consulta')(sequelize, DataTypes);
const Servico = require('./Servico')(sequelize, DataTypes);
const Prontuario = require('./Prontuario')(sequelize, DataTypes);
const Pagamento = require('./Pagamento')(sequelize, DataTypes);


const ConsultaServico = sequelize.define('ConsultaServico', {}, {
  tableName: 'consulta_servicos',
  timestamps: false
});


Tutor.hasMany(Animal, {
  foreignKey: { name: 'tutorId', allowNull: false },
  as: 'animais',
  onDelete: 'RESTRICT'
});
Animal.belongsTo(Tutor, {
  foreignKey: { name: 'tutorId', allowNull: false },
  as: 'tutor'
});

Animal.hasMany(Consulta, {
  foreignKey: { name: 'animalId', allowNull: false },
  as: 'consultas',
  onDelete: 'RESTRICT'
});
Consulta.belongsTo(Animal, {
  foreignKey: { name: 'animalId', allowNull: false },
  as: 'animal'
});

Veterinario.hasMany(Consulta, {
  foreignKey: { name: 'veterinarioId', allowNull: false },
  as: 'consultas',
  onDelete: 'RESTRICT'
});
Consulta.belongsTo(Veterinario, {
  foreignKey: { name: 'veterinarioId', allowNull: false },
  as: 'veterinario'
});


Consulta.belongsToMany(Servico, {
  through: ConsultaServico,
  foreignKey: 'consultaId',
  otherKey: 'servicoId',
  as: 'servicos'
});
Servico.belongsToMany(Consulta, {
  through: ConsultaServico,
  foreignKey: 'servicoId',
  otherKey: 'consultaId',
  as: 'consultas'
});


Consulta.hasOne(Pagamento, {
  foreignKey: { name: 'consultaId', allowNull: false, unique: true },
  as: 'pagamento',
  onDelete: 'RESTRICT'
});
Pagamento.belongsTo(Consulta, {
  foreignKey: { name: 'consultaId', allowNull: false, unique: true },
  as: 'consulta'
});


Animal.hasMany(Prontuario, {
  foreignKey: { name: 'animalId', allowNull: false },
  as: 'prontuarios',
  onDelete: 'RESTRICT'
});
Prontuario.belongsTo(Animal, {
  foreignKey: { name: 'animalId', allowNull: false },
  as: 'animal'
});

Consulta.hasMany(Prontuario, {
  foreignKey: { name: 'consultaId', allowNull: true },
  as: 'prontuarios'
});
Prontuario.belongsTo(Consulta, {
  foreignKey: { name: 'consultaId', allowNull: true },
  as: 'consulta'
});

module.exports = {
  sequelize,
  Usuario,
  Tutor,
  Animal,
  Veterinario,
  Consulta,
  Servico,
  Prontuario,
  Pagamento,
  ConsultaServico
};
