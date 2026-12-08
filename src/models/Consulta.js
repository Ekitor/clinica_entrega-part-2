module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Consulta', {
    dataHora: { type: DataTypes.DATE, allowNull: false },
    motivo: { type: DataTypes.STRING(255), allowNull: false },
    status: {
      type: DataTypes.ENUM('agendada', 'realizada', 'cancelada'),
      allowNull: false,
      defaultValue: 'agendada'
    }
  }, { tableName: 'consultas' });
};
