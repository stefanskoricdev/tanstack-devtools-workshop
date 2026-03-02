import { useMutation, useQueryClient } from "@tanstack/react-query";

import { invalidateTasksQuery } from "#/queries/tasks";
import { getTrpcClient } from "#/trpc/client";
import type { CreateTaskInput, Task, UpdateTaskInput } from "#/types/task";

interface UpdateTaskMutationInput {
	id: string;
	data: UpdateTaskInput;
}

function createTaskRequest(input: CreateTaskInput): Promise<Task> {
	return getTrpcClient().then((trpcClient) =>
		trpcClient.tasks.create.mutate(input),
	);
}

function updateTaskRequest({
	id,
	data,
}: UpdateTaskMutationInput): Promise<Task> {
	return getTrpcClient().then((trpcClient) =>
		trpcClient.tasks.update.mutate({ id, data }),
	);
}

function deleteTaskRequest(id: string): Promise<void> {
	return getTrpcClient()
		.then((trpcClient) => trpcClient.tasks.delete.mutate({ id }))
		.then(() => undefined);
}

export function useTasks() {
	const queryClient = useQueryClient();

	const createTaskMutation = useMutation({
		mutationFn: createTaskRequest,
		onSuccess: async () => {
			await invalidateTasksQuery(queryClient);
		},
	});

	const updateTaskMutation = useMutation({
		mutationFn: updateTaskRequest,
		onSuccess: async () => {
			await invalidateTasksQuery(queryClient);
		},
	});

	const deleteTaskMutation = useMutation({
		mutationFn: deleteTaskRequest,
		onSuccess: async () => {
			await invalidateTasksQuery(queryClient);
		},
	});

	return {
		createTaskMutation,
		updateTaskMutation,
		deleteTaskMutation,
	};
}
