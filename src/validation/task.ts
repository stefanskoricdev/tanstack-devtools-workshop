import { z } from "zod";

import type { CreateTaskInput, UpdateTaskInput } from "#/types/task";

function isValidDateString(value: string): boolean {
	return !Number.isNaN(Date.parse(value));
}

const dueAtSchema = z.string().refine(isValidDateString, {
	message: "Due date must be a valid date string.",
});

export const taskIdParamsSchema = z.object({
	id: z.string().trim().min(1, "Task id is required."),
});

export const createTaskInputSchema: z.ZodType<CreateTaskInput> = z.object({
	title: z.string().trim().min(1, "Title is required."),
	description: z.string().nullable().optional(),
	isDone: z.boolean().optional(),
	dueAt: dueAtSchema,
});

export const updateTaskInputSchema: z.ZodType<UpdateTaskInput> = z
	.object({
		title: z
			.string()
			.trim()
			.min(1, "Title must be a non-empty string.")
			.optional(),
		description: z.string().nullable().optional(),
		isDone: z.boolean().optional(),
		dueAt: dueAtSchema.optional(),
	})
	.refine((data) => Object.keys(data).length > 0, {
		message: "At least one updatable field is required.",
		path: ["body"],
	});

export type TaskIdParams = z.infer<typeof taskIdParamsSchema>;
