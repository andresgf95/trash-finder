import { Sequelize } from "sequelize";

const db = new Sequelize({
    dialect: process.env.NODE_ENV === 'production' ? 'postgres' : 'sqlite',
    storage: process.env.NODE_ENV === 'production' ? process.env.DB_URL : './DataBase.sqlite',
  });

export default db