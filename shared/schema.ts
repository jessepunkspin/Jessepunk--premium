import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fid: integer("fid").notNull().unique(),
  username: text("username"),
  pfpUrl: text("pfp_url"),
  isPremium: boolean("is_premium").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notificationTokens = pgTable("notification_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fid: integer("fid").notNull(),
  token: text("token").notNull().unique(),
  url: text("url").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mints = pgTable("mints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fid: integer("fid").notNull(),
  walletAddress: text("wallet_address").notNull(),
  transactionHash: text("transaction_hash").notNull(),
  tokenId: text("token_id"),
  wasFree: boolean("was_free").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertNotificationTokenSchema = createInsertSchema(notificationTokens).omit({ id: true, createdAt: true });
export const insertMintSchema = createInsertSchema(mints).omit({ id: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type NotificationToken = typeof notificationTokens.$inferSelect;
export type InsertNotificationToken = z.infer<typeof insertNotificationTokenSchema>;

export type Mint = typeof mints.$inferSelect;
export type InsertMint = z.infer<typeof insertMintSchema>;
