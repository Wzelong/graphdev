import { drizzle } from "drizzle-orm/better-sqlite3"
import Database from "better-sqlite3"
import * as users from "./schema/users"
import * as workspaces from "./schema/workspaces"

const sqlite = new Database("sqlite.db")
sqlite.pragma("journal_mode = WAL")

export const db = drizzle(sqlite, { schema: { ...users, ...workspaces } })
