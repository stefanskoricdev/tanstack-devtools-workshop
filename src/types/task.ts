export interface Task {
	id: string;
	title: string;
	description: string | null;
	isDone: boolean;
	dueAt: string;
	createdAt: string;
	updatedAt: string;
}

export interface TaskRow {
	id: string;
	title: string;
	description: string | null;
	is_done: number;
	due_at: string;
	created_at: string;
	updated_at: string;
}

export interface CreateTaskInput {
	title: string;
	description?: string | null;
	isDone?: boolean;
	dueAt: string;
}

export interface UpdateTaskInput {
	title?: string;
	description?: string | null;
	isDone?: boolean;
	dueAt?: string;
}

export function mapTaskRowToTask(row: TaskRow): Task {
	return {
		id: row.id,
		title: row.title,
		description: row.description,
		isDone: row.is_done === 1,
		dueAt: row.due_at,
		createdAt: row.created_at,
		updatedAt: row.updated_at,
	};
}

export function mapTaskBooleanToDbValue(isDone: boolean): number {
	return isDone ? 1 : 0;
}
