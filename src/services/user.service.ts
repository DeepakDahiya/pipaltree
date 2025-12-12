import { eq } from "drizzle-orm";
import { NewUser, users } from "../schema/user.schema";
import { db } from "./db.service";
require("dotenv").config();

export const createUser = async (newUser: NewUser) =>
    await db.insert(users).values(newUser).returning({
        id: users.id,
        username: users.username,
        email: users.email,
    });

export const updateUserById = async (id: number, updatedUser) =>
    await db.update(users).set(updatedUser).where(eq(users.id, id)).returning({
        id: users.id,
        username: users.username,
        email: users.email,
    });
