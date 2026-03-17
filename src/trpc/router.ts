import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";
import {
	getProfile as getUserProfile,
	saveProfile as saveUserProfile,
} from "#/services/profile.service";
import {
	createTask,
	deleteTask,
	getAllTasks,
	getTaskById,
	updateTask,
} from "#/services/task.service";
import { saveProfileInputSchema as profileInputSchema } from "#/validation/profile";
import {
	createTaskInputSchema,
	taskIdParamsSchema,
	updateTaskInputSchema,
} from "#/validation/task";

import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create();

const updateTaskProcedureInputSchema = z.object({
	id: taskIdParamsSchema.shape.id,
	data: updateTaskInputSchema,
});

const taskRouter = t.router({
	list: t.procedure.query(() => {
		return getAllTasks();
	}),
	get: t.procedure.input(taskIdParamsSchema).query(async ({ input }) => {
		const task = await getTaskById(input.id);

		if (!task) {
			throw new TRPCError({ code: "NOT_FOUND", message: "Task not found." });
		}

		return task;
	}),
	create: t.procedure.input(createTaskInputSchema).mutation(({ input }) => {
		return createTask(input);
	}),
	update: t.procedure
		.input(updateTaskProcedureInputSchema)
		.mutation(async ({ input }) => {
			const task = await updateTask(input.id, input.data);

			if (!task) {
				throw new TRPCError({ code: "NOT_FOUND", message: "Task not found." });
			}

			return task;
		}),
	delete: t.procedure.input(taskIdParamsSchema).mutation(async ({ input }) => {
		const deleted = await deleteTask(input.id);

		if (!deleted) {
			throw new TRPCError({ code: "NOT_FOUND", message: "Task not found." });
		}

		return { deleted: true };
	}),
});

const profileRouter = t.router({
	get: t.procedure.query(() => {
		return getUserProfile();
	}),
	save: t.procedure.input(profileInputSchema).mutation(({ input }) => {
		return saveUserProfile(input);
	}),
});

export const appRouter = t.router({
	tasks: taskRouter,
	profile: profileRouter,
});

export type AppRouter = typeof appRouter;
