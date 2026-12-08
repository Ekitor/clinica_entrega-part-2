require('dotenv').config();
const path = require('path');
const { Sequelize } = require('sequelize');

const storage = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, '..', '..', 'database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: storage,
  logging: false
});

module.exports = sequelize;
