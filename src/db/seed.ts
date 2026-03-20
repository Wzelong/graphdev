import Database from "better-sqlite3"
import { drizzle } from "drizzle-orm/better-sqlite3"
import { nanoid } from "nanoid"
import bcrypt from "bcrypt"
import * as usersSchema from "./schema/users"
import * as workspacesSchema from "./schema/workspaces"

const sqlite = new Database("sqlite.db")
sqlite.pragma("journal_mode = WAL")
const db = drizzle(sqlite, { schema: { ...usersSchema, ...workspacesSchema } })

const { users } = usersSchema
const { workspaces, workspaceMembers } = workspacesSchema

async function seed() {
  console.log("Seeding database...")

  const password = await bcrypt.hash("password", 12)
  const now = new Date()

  const seedUsers = [
    { id: nanoid(), username: "alice", passwordHash: password, createdAt: now },
    { id: nanoid(), username: "bob", passwordHash: password, createdAt: now },
    { id: nanoid(), username: "carol", passwordHash: password, createdAt: now },
    { id: nanoid(), username: "dave", passwordHash: password, createdAt: now },
  ]

  for (const user of seedUsers) {
    await db.insert(users).values(user).onConflictDoNothing()
  }
  console.log(`Created ${seedUsers.length} users`)

  const workspace = {
    id: nanoid(),
    name: "Pulse Labs",
    slug: "pulse-labs",
    createdAt: now,
  }
  await db.insert(workspaces).values(workspace).onConflictDoNothing()
  console.log("Created workspace: Pulse Labs")

  const members = [
    { id: nanoid(), workspaceId: workspace.id, userId: seedUsers[0].id, role: "owner", joinedAt: now },
    { id: nanoid(), workspaceId: workspace.id, userId: seedUsers[1].id, role: "member", joinedAt: now },
    { id: nanoid(), workspaceId: workspace.id, userId: seedUsers[2].id, role: "member", joinedAt: now },
    { id: nanoid(), workspaceId: workspace.id, userId: seedUsers[3].id, role: "member", joinedAt: now },
  ]

  for (const member of members) {
    await db.insert(workspaceMembers).values(member).onConflictDoNothing()
  }
  console.log(`Added ${members.length} workspace members`)

  console.log("Seed complete.")
}

seed().catch(console.error)
