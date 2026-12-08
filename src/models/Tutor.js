module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Tutor', {
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: { msg: 'O nome do tutor é obrigatório' } }
    },
    cpf: {
      type: DataTypes.STRING(14),
      allowNull: false,
      unique: true,
      validate: { len: { args: [11, 14], msg: 'CPF deve ter entre 11 e 14 caracteres' } }
    },
    telefone: { type: DataTypes.STRING(20), allowNull: false },
    email: {
      type: DataTypes.STRING(120),
      allowNull: true,
      validate: { isEmail: { msg: 'E-mail inválido' } }
    },
    endereco: { type: DataTypes.STRING(200), allowNull: true }
  }, { tableName: 'tutores' });
};
