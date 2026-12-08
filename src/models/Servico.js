module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Servico', {
    nome: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    descricao: { type: DataTypes.TEXT, allowNull: true },
    valor: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: { args: [0], msg: 'O valor não pode ser negativo' } }
    }
  }, { tableName: 'servicos' });
};
