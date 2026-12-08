module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Pagamento', {
    valor: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    formaPagamento: {
      type: DataTypes.ENUM('dinheiro', 'pix', 'cartao_credito', 'cartao_debito'),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pendente', 'pago', 'cancelado'),
      allowNull: false,
      defaultValue: 'pendente'
    },
    dataPagamento: { type: DataTypes.DATE, allowNull: true }
  }, { tableName: 'pagamentos' });
};
