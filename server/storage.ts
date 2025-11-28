import { db } from "./db";
import { users, mints, notificationTokens, type User, type InsertUser, type Mint, type InsertMint, type NotificationToken, type InsertNotificationToken } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUserByFid(fid: number): Promise<User | undefined>;
  upsertUser(user: InsertUser): Promise<User>;
  
  saveMint(mint: InsertMint): Promise<Mint>;
  getMintsByFid(fid: number): Promise<Mint[]>;
  
  saveNotificationToken(token: InsertNotificationToken): Promise<NotificationToken>;
  getNotificationTokenByFid(fid: number): Promise<NotificationToken | undefined>;
  deleteNotificationToken(fid: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUserByFid(fid: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.fid, fid)).limit(1);
    return result[0];
  }

  async upsertUser(insertUser: InsertUser): Promise<User> {
    const existing = await this.getUserByFid(insertUser.fid);
    if (existing) {
      const [updated] = await db
        .update(users)
        .set(insertUser)
        .where(eq(users.fid, insertUser.fid))
        .returning();
      return updated;
    }
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async saveMint(mint: InsertMint): Promise<Mint> {
    const [newMint] = await db.insert(mints).values(mint).returning();
    return newMint;
  }

  async getMintsByFid(fid: number): Promise<Mint[]> {
    return db.select().from(mints).where(eq(mints.fid, fid));
  }

  async saveNotificationToken(token: InsertNotificationToken): Promise<NotificationToken> {
    const existing = await this.getNotificationTokenByFid(token.fid);
    if (existing) {
      const [updated] = await db
        .update(notificationTokens)
        .set(token)
        .where(eq(notificationTokens.fid, token.fid))
        .returning();
      return updated;
    }
    const [newToken] = await db.insert(notificationTokens).values(token).returning();
    return newToken;
  }

  async getNotificationTokenByFid(fid: number): Promise<NotificationToken | undefined> {
    const result = await db.select().from(notificationTokens).where(eq(notificationTokens.fid, fid)).limit(1);
    return result[0];
  }

  async deleteNotificationToken(fid: number): Promise<void> {
    await db.delete(notificationTokens).where(eq(notificationTokens.fid, fid));
  }
}

export const storage = new DatabaseStorage();
