const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const Usuario = sequelize.define('Usuario', {
    nome: { type: DataTypes.STRING(100), allowNull: false },
    email: {
      type: DataTypes.STRING(120),
      allowNull: false,
      unique: true,
      validate: { isEmail: { msg: 'E-mail inválido' } }
    },
    senha: { type: DataTypes.STRING(255), allowNull: false },
    perfil: {
      type: DataTypes.ENUM('administrador', 'funcionario'),
      allowNull: false,
      defaultValue: 'funcionario'
    }
  }, {
    tableName: 'usuarios',
    hooks: {
      
      beforeValidate: (usuario) => {
        if (usuario.email) usuario.email = usuario.email.trim().toLowerCase();
      },
      
      beforeSave: async (usuario) => {
        if (usuario.changed('senha')) {
          usuario.senha = await bcrypt.hash(usuario.senha, 10);
        }
      }
    }
  });

  Usuario.prototype.verificarSenha = function (senhaDigitada) {
    return bcrypt.compare(senhaDigitada, this.senha);
  };

  return Usuario;
};
