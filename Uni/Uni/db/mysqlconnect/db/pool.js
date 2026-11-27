import mysql, { Connection } from 'mysql2'
import 'dotenv/config'

const hostname = process.env.DB_HOSTNAME;
const username = process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;
const database = process.env.DB_NAME;

// Connection pool
export const pool = mysql.createPool({
    host        : hostname,
    user        : username,
    password    : password,
    database    : database
}).promise();

