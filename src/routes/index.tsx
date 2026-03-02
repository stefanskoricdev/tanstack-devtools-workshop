import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { TRPCClientError } from "@trpc/client";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DeleteConfirmDialog } from "#/components/DeleteConfirmDialog";
import { TaskList } from "#/components/TaskList";
import { TaskModal } from "#/components/TaskModal";
import { type ToastMessage, ToastStack } from "#/components/ToastStack";
import { Button } from "#/components/ui/button";
import { useTasks } from "#/hooks/useTasks";
import { tasksQueryOptions } from "#/queries/tasks";
import type { CreateTaskInput, Task, UpdateTaskInput } from "#/types/task";

export const Route = createFileRoute("/")({
	loader: async ({ context }) => {
		context.queryClient.prefetchQuery({
			...tasksQueryOptions(),
			staleTime: 60_000,
		});
	},
	component: HomePage,
});

function HomePage() {
	const { createTaskMutation, updateTaskMutation, deleteTaskMutation } =
		useTasks();

	const tasksQuery = useQuery({
		...tasksQueryOptions(),
		staleTime: 60_000,
	});

	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [editingTask, setEditingTask] = useState<Task | null>(null);
	const [deletingTask, setDeletingTask] = useState<Task | null>(null);
	const [toasts, setToasts] = useState<ToastMessage[]>([]);

	const isAnyMutationPending =
		createTaskMutation.isPending ||
		updateTaskMutation.isPending ||
		deleteTaskMutation.isPending;

	const listErrorMessage = useMemo(() => {
		if (!tasksQuery.error) {
			return undefined;
		}

		if (tasksQuery.error instanceof TRPCClientError) {
			console.log(tasksQuery.error);
			return tasksQuery.error.message;
		}

		return "An unexpected error occurred while loading tasks.";
	}, [tasksQuery.error]);

	const editErrorMessage =
		updateTaskMutation.error instanceof TRPCClientError
			? updateTaskMutation.error.message
			: undefined;
	const createErrorMessage =
		createTaskMutation.error instanceof TRPCClientError
			? createTaskMutation.error.message
			: undefined;
	const deleteErrorMessage =
		deleteTaskMutation.error instanceof TRPCClientError
			? deleteTaskMutation.error.message
			: undefined;

	const pushToast = useCallback(
		(message: string, type: "success" | "error") => {
			setToasts((current) => [
				...current,
				{ id: crypto.randomUUID(), message, type },
			]);
		},
		[],
	);

	useEffect(() => {
		if (!createTaskMutation.error) {
			return;
		}

		pushToast(createErrorMessage ?? "Failed to create task.", "error");
	}, [createErrorMessage, createTaskMutation.error, pushToast]);

	useEffect(() => {
		if (!updateTaskMutation.error) {
			return;
		}

		pushToast(editErrorMessage ?? "Failed to update task.", "error");
	}, [editErrorMessage, pushToast, updateTaskMutation.error]);

	useEffect(() => {
		if (!deleteTaskMutation.error) {
			return;
		}

		pushToast(deleteErrorMessage ?? "Failed to delete task.", "error");
	}, [deleteErrorMessage, deleteTaskMutation.error, pushToast]);

	useEffect(() => {
		if (toasts.length === 0) {
			return;
		}

		const timeout = setTimeout(() => {
			setToasts((current) => current.slice(1));
		}, 3500);

		return () => clearTimeout(timeout);
	}, [toasts]);

	const handleDismissToast = (id: string) => {
		setToasts((current) => current.filter((toast) => toast.id !== id));
	};

	const handleCreateSubmit = async (values: CreateTaskInput) => {
		await createTaskMutation.mutateAsync(values);
		setIsCreateOpen(false);
		pushToast("Task created successfully.", "success");
	};

	const handleEditSubmit = async (values: UpdateTaskInput) => {
		if (!editingTask) {
			return;
		}

		await updateTaskMutation.mutateAsync({ id: editingTask.id, data: values });
		setEditingTask(null);
		pushToast("Task updated successfully.", "success");
	};

	const handleToggleDone = async (task: Task) => {
		await updateTaskMutation.mutateAsync({
			id: task.id,
			data: { isDone: !task.isDone },
		});
		pushToast(
			task.isDone ? "Task marked as active." : "Task marked as done.",
			"success",
		);
	};

	const handleDeleteConfirm = async () => {
		if (!deletingTask) {
			return;
		}

		await deleteTaskMutation.mutateAsync(deletingTask.id);
		setDeletingTask(null);
		pushToast("Task deleted successfully.", "success");
	};

	return (
		<main className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7e7_0%,#f8f3e1_45%,#f0e5cf_100%)] px-4 py-8">
			<div className="mx-auto w-full max-w-4xl">
				<header className="mb-8 rounded-2xl border border-[#262626]/15 bg-white/75 p-6 shadow-sm backdrop-blur">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<p className="text-xs tracking-[0.25em] text-[#262626]/55 uppercase">
								Task board
							</p>
							<h1 className="font-display text-4xl leading-none text-[#262626]">
								Focus flow
							</h1>
							<p className="mt-2 max-w-xl text-sm text-[#262626]/75">
								Track upcoming work with fast create, edit, done, and delete
								flows.
							</p>
						</div>
						<Button
							type="button"
							onClick={() => setIsCreateOpen(true)}
							className="bg-[#FF7F11] text-white hover:bg-[#db6c0d]"
						>
							<Plus className="size-4" />
							Add task
						</Button>
					</div>
				</header>

				<TaskList
					tasks={tasksQuery.data ?? []}
					isLoading={tasksQuery.isLoading}
					isError={tasksQuery.isError}
					errorMessage={listErrorMessage}
					onRetry={() => {
						void tasksQuery.refetch();
					}}
					onEdit={setEditingTask}
					onDelete={setDeletingTask}
					onToggleDone={(task) => {
						void handleToggleDone(task);
					}}
					isPendingMutation={isAnyMutationPending}
				/>
			</div>

			<TaskModal
				key={`create-${isCreateOpen ? "open" : "closed"}`}
				open={isCreateOpen}
				mode="create"
				onOpenChange={setIsCreateOpen}
				onSubmit={handleCreateSubmit}
				isSubmitting={createTaskMutation.isPending}
				errorMessage={createErrorMessage}
			/>

			{editingTask ? (
				<TaskModal
					key={`edit-${editingTask.id}`}
					open
					mode="edit"
					task={editingTask}
					onOpenChange={(open) => {
						if (!open) {
							setEditingTask(null);
						}
					}}
					onSubmit={handleEditSubmit}
					isSubmitting={updateTaskMutation.isPending}
					errorMessage={editErrorMessage}
				/>
			) : null}

			<DeleteConfirmDialog
				open={Boolean(deletingTask)}
				title={deletingTask?.title ?? "this task"}
				onOpenChange={(open) => {
					if (!open) {
						setDeletingTask(null);
					}
				}}
				onConfirm={() => {
					void handleDeleteConfirm();
				}}
				isDeleting={deleteTaskMutation.isPending}
				errorMessage={deleteErrorMessage}
			/>

			<ToastStack toasts={toasts} onDismiss={handleDismissToast} />
		</main>
	);
}
