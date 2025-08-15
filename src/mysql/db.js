const mysql = require('mysql2/promise');
const path = require('path')
require('dotenv').config()

module.exports = mysql.createPool({
    host: "localhost",
    user: "root",
    password: process.env.MYSQL_PASSWORD,
    database: "webhooks"
});