import { getDb } from "#/db/sqlite";
import {
	type CreateTaskInput,
	mapTaskBooleanToDbValue,
	mapTaskRowToTask,
	type Task,
	type TaskRow,
	type UpdateTaskInput,
} from "#/types/task";

const CRUD_DELAY_MS = 2000;

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}

function getCurrentTimestamp(): string {
	return new Date().toISOString();
}

function buildUpdateSetClause(data: UpdateTaskInput): {
	setClause: string;
	values: unknown[];
} {
	const updates: string[] = [];
	const values: unknown[] = [];

	if (typeof data.title === "string") {
		updates.push("title = ?");
		values.push(data.title);
	}

	if (data.description !== undefined) {
		updates.push("description = ?");
		values.push(data.description);
	}

	if (typeof data.isDone === "boolean") {
		updates.push("is_done = ?");
		values.push(mapTaskBooleanToDbValue(data.isDone));
	}

	if (typeof data.dueAt === "string") {
		updates.push("due_at = ?");
		values.push(data.dueAt);
	}

	updates.push("updated_at = ?");
	values.push(getCurrentTimestamp());

	return {
		setClause: updates.join(", "),
		values,
	};
}

export async function getAllTasks(): Promise<Task[]> {
	await delay(CRUD_DELAY_MS);
	const db = await getDb();
	const rows = (await db.all(
		"SELECT * FROM tasks ORDER BY datetime(due_at) ASC",
	)) as TaskRow[];

	return rows.map(mapTaskRowToTask);
}

export async function getTaskById(id: string): Promise<Task | null> {
	await delay(CRUD_DELAY_MS);
	const db = await getDb();
	const row = (await db.get("SELECT * FROM tasks WHERE id = ?", id)) as
		| TaskRow
		| undefined;

	if (!row) {
		return null;
	}

	return mapTaskRowToTask(row);
}

export async function createTask(data: CreateTaskInput): Promise<Task> {
	await delay(CRUD_DELAY_MS);
	const db = await getDb();
	const timestamp = getCurrentTimestamp();
	const id = crypto.randomUUID();

	await db.run(
		`INSERT INTO tasks (id, title, description, is_done, due_at, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`,
		id,
		data.title,
		data.description ?? null,
		mapTaskBooleanToDbValue(data.isDone ?? false),
		data.dueAt,
		timestamp,
		timestamp,
	);

	const row = (await db.get("SELECT * FROM tasks WHERE id = ?", id)) as TaskRow;

	return mapTaskRowToTask(row);
}

export async function updateTask(
	id: string,
	data: UpdateTaskInput,
): Promise<Task | null> {
	await delay(CRUD_DELAY_MS);
	const db = await getDb();
	const { setClause, values } = buildUpdateSetClause(data);

	const result = await db.run(
		`UPDATE tasks SET ${setClause} WHERE id = ?`,
		...values,
		id,
	);

	if (result.changes === 0) {
		return null;
	}

	const row = (await db.get("SELECT * FROM tasks WHERE id = ?", id)) as TaskRow;

	return mapTaskRowToTask(row);
}

export async function deleteTask(id: string): Promise<boolean> {
	await delay(CRUD_DELAY_MS);
	const db = await getDb();
	const result = await db.run("DELETE FROM tasks WHERE id = ?", id);
	const affectedRows = result.changes ?? 0;

	return affectedRows > 0;
}
