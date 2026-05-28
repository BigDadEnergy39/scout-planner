import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from './schema'

// Local dev:  TURSO_DATABASE_URL=file:./data/scout-planner.db  (no auth token needed)
// Production: TURSO_DATABASE_URL=libsql://your-db-name.turso.io + TURSO_AUTH_TOKEN=...
//
// If TURSO_DATABASE_URL is not set, fall back to a local file in ./data/
const url = process.env.TURSO_DATABASE_URL ?? 'file:data/scout-planner.db'

const client = createClient({
  url,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

export const db = drizzle(client, { schema })
export type DB = typeof db
