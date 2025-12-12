import "dotenv/config";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { connection, db } from "./services/db.service";

const migration = async () => {
    // This will run migrations on the database, skipping the ones already applied
    await migrate(db, { migrationsFolder: "drizzle" });
    // Don't forget to close the connection, otherwise the script will hang
    await connection.end();
};

migration();
