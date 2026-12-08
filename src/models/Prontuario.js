module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Prontuario', {
    data: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
    diagnostico: { type: DataTypes.TEXT, allowNull: false },
    tratamento: { type: DataTypes.TEXT, allowNull: true },
    observacoes: { type: DataTypes.TEXT, allowNull: true }
  }, { tableName: 'prontuarios' });
};
