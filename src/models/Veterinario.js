module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Veterinario', {
    nome: { type: DataTypes.STRING(100), allowNull: false },
    crmv: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    especialidade: { type: DataTypes.STRING(80), allowNull: true },
    telefone: { type: DataTypes.STRING(20), allowNull: true },
    email: {
      type: DataTypes.STRING(120),
      allowNull: true,
      validate: { isEmail: { msg: 'E-mail inválido' } }
    }
  }, { tableName: 'veterinarios' });
};
