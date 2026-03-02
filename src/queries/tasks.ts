import { type QueryClient, queryOptions } from "@tanstack/react-query";
import type { TRPCClientError } from "@trpc/client";

import { getTrpcClient } from "#/trpc/client";
import type { AppRouter } from "#/trpc/router";
import type { Task } from "#/types/task";

export type TrpcClientError = TRPCClientError<AppRouter>;

export const tasksQueryKey = ["tasks"] as const;

interface TasksQueryRuntimeOptions {
	trpcUrl?: string;
}

function getTasks(options?: TasksQueryRuntimeOptions): Promise<Task[]> {
	return getTrpcClient({ url: options?.trpcUrl }).then((trpcClient) =>
		trpcClient.tasks.list.query(),
	);
}

function getTaskById(
	taskId: string,
	options?: TasksQueryRuntimeOptions,
): Promise<Task> {
	return getTrpcClient({ url: options?.trpcUrl }).then((trpcClient) =>
		trpcClient.tasks.get.query({ id: taskId }),
	);
}

export function tasksQueryOptions(options?: TasksQueryRuntimeOptions) {
	return queryOptions({
		queryKey: tasksQueryKey,
		queryFn: () => getTasks(options),
	});
}

export function taskDetailsQueryOptions(
	taskId: string,
	options?: TasksQueryRuntimeOptions,
) {
	return queryOptions({
		queryKey: [...tasksQueryKey, "detail", taskId] as const,
		queryFn: () => getTaskById(taskId, options),
	});
}

export function invalidateTasksQuery(queryClient: QueryClient) {
	return queryClient.invalidateQueries({ queryKey: tasksQueryKey });
}
