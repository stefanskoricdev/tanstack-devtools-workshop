import fs from "node:fs";
import path from "node:path";

import { type Database, open } from "sqlite";
import sqlite3 from "sqlite3";

const DATA_DIRECTORY = path.resolve(process.cwd(), "data");
const DATABASE_PATH = path.join(DATA_DIRECTORY, "tasks.db");

let dbInstance: Database | null = null;
let dbInitialization: Promise<Database> | null = null;

async function initializeSchema(db: Database): Promise<void> {
	await db.exec(`
		CREATE TABLE IF NOT EXISTS tasks (
			id TEXT PRIMARY KEY,
			title TEXT NOT NULL,
			description TEXT,
			is_done INTEGER NOT NULL DEFAULT 0,
			due_at TEXT NOT NULL,
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS profile (
			id INTEGER PRIMARY KEY CHECK (id = 1),
			first_name TEXT NOT NULL,
			last_name TEXT NOT NULL,
			age INTEGER NOT NULL,
			hobbies_json TEXT NOT NULL DEFAULT '[]',
			updated_at TEXT NOT NULL
		);
	`);
}

export async function getDb(): Promise<Database> {
	if (dbInstance) {
		return dbInstance;
	}

	if (dbInitialization) {
		return dbInitialization;
	}

	fs.mkdirSync(DATA_DIRECTORY, { recursive: true });
	dbInitialization = (async () => {
		const db = await open({
			filename: DATABASE_PATH,
			driver: sqlite3.Database,
		});

		await initializeSchema(db);
		dbInstance = db;

		return db;
	})();

	try {
		return await dbInitialization;
	} finally {
		dbInitialization = null;
	}
}
