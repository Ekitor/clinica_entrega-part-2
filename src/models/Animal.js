module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Animal', {
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: { msg: 'O nome do animal é obrigatório' } }
    },
    especie: { type: DataTypes.STRING(50), allowNull: false },
    raca: { type: DataTypes.STRING(80), allowNull: true },
    sexo: { type: DataTypes.ENUM('macho', 'femea'), allowNull: false },
    dataNascimento: { type: DataTypes.DATEONLY, allowNull: true },
    peso: { type: DataTypes.DECIMAL(6, 2), allowNull: true }
  }, { tableName: 'animais' });
};
