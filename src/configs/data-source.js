"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.myDataSource = void 0;
const typeorm_1 = require("typeorm");
require("dotenv").config();
exports.myDataSource = new typeorm_1.DataSource({
    type: "mysql",
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: ["src/modules/**/entity/*.js"],
    subscribers: ["src/modules/**/subscriber/*.js"],
    migrations: [""],
    migrationsTableName: "migrations",
    logging: true,
    synchronize: true,
    driver: require("mysql2"),
});
