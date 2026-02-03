import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  location_name: text("location_name").notNull(),
  lat: text("lat"),
  lng: text("lng"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  status: text("status").default("Active").notNull(),
});

export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});
