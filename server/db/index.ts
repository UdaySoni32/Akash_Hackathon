import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";
import dotenv from "dotenv";

dotenv.config();

// Default to a placeholder if not set, to avoid immediate crash on import if just building
const connectionString = process.env.DATABASE_URL || "postgres://user:pass@localhost:5432/aksh_db";

const pool = new pg.Pool({
  connectionString,
});

export const db = drizzle(pool, { schema });
