import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
require("dotenv").config();

let { DB_HOST, DB_DATABASE, DB_USER, DB_PASSWORD } = process.env;

export const connection = postgres({
    host: DB_HOST,
    database: DB_DATABASE,
    username: DB_USER,
    password: DB_PASSWORD,
    port: 5432,
    ssl: "require",
    idle_timeout: 20,
    max_lifetime: 60 * 30,
});

export const db = drizzle(connection);
