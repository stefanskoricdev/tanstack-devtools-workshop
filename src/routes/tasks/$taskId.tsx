import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { TRPCClientError } from "@trpc/client";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";

import { DeleteConfirmDialog } from "#/components/DeleteConfirmDialog";
import { type ToastMessage, ToastStack } from "#/components/ToastStack";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { invalidateTasksQuery, taskDetailsQueryOptions } from "#/queries/tasks";
import { getTrpcClient } from "#/trpc/client";
import type { Task, UpdateTaskInput } from "#/types/task";

interface TaskFormValues {
	title: string;
	description: string;
	isDone: boolean;
	dueAt: string;
}

export const Route = createFileRoute("/tasks/$taskId")({
	loader: async ({ context, params }) => {
		return context.queryClient.ensureQueryData(
			taskDetailsQueryOptions(params.taskId),
		);
	},
	component: TaskDetailsPage,
});

function toDatetimeLocal(value: string): string {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return "";
	}

	const year = date.getFullYear();
	const month = `${date.getMonth() + 1}`.padStart(2, "0");
	const day = `${date.getDate()}`.padStart(2, "0");
	const hours = `${date.getHours()}`.padStart(2, "0");
	const minutes = `${date.getMinutes()}`.padStart(2, "0");

	return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function toIsoFromDatetimeLocal(value: string): string {
	return new Date(value).toISOString();
}

function getFormDefaults(task: Task): TaskFormValues {
	return {
		title: task.title,
		description: task.description ?? "",
		isDone: task.isDone,
		dueAt: toDatetimeLocal(task.dueAt),
	};
}

function TaskDetailsPage() {
	const { taskId } = Route.useParams();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [toasts, setToasts] = useState<ToastMessage[]>([]);

	const taskQuery = useQuery({
		...taskDetailsQueryOptions(taskId),
		staleTime: 10_000,
	});

	const updateTaskMutation = useMutation({
		mutationFn: (data: UpdateTaskInput) =>
			getTrpcClient().then((trpcClient) =>
				trpcClient.tasks.update.mutate({ id: taskId, data }),
			),
		onSuccess: async () => {
			await invalidateTasksQuery(queryClient);
		},
	});

	const deleteTaskMutation = useMutation({
		mutationFn: () =>
			getTrpcClient().then((trpcClient) =>
				trpcClient.tasks.delete.mutate({ id: taskId }),
			),
		onSuccess: async () => {
			await invalidateTasksQuery(queryClient);
		},
	});

	const taskErrorMessage = useMemo(() => {
		if (!taskQuery.error) {
			return undefined;
		}

		if (taskQuery.error instanceof TRPCClientError) {
			return taskQuery.error.message;
		}

		return "An unexpected error occurred while loading the task.";
	}, [taskQuery.error]);

	const updateErrorMessage =
		updateTaskMutation.error instanceof TRPCClientError
			? updateTaskMutation.error.message
			: undefined;
	const deleteErrorMessage =
		deleteTaskMutation.error instanceof TRPCClientError
			? deleteTaskMutation.error.message
			: undefined;

	useEffect(() => {
		if (!updateTaskMutation.error) {
			return;
		}

		setToasts((current) => [
			...current,
			{
				id: crypto.randomUUID(),
				message: updateErrorMessage ?? "Failed to update task.",
				type: "error",
			},
		]);
	}, [updateErrorMessage, updateTaskMutation.error]);

	useEffect(() => {
		if (!deleteTaskMutation.error) {
			return;
		}

		setToasts((current) => [
			...current,
			{
				id: crypto.randomUUID(),
				message: deleteErrorMessage ?? "Failed to delete task.",
				type: "error",
			},
		]);
	}, [deleteErrorMessage, deleteTaskMutation.error]);

	useEffect(() => {
		if (toasts.length === 0) {
			return;
		}

		const timeout = setTimeout(() => {
			setToasts((current) => current.slice(1));
		}, 3500);

		return () => clearTimeout(timeout);
	}, [toasts]);

	const handleUpdateSubmit = async (values: UpdateTaskInput) => {
		await updateTaskMutation.mutateAsync(values);
		setToasts((current) => [
			...current,
			{
				id: crypto.randomUUID(),
				message: "Task updated successfully.",
				type: "success",
			},
		]);
	};

	const handleDeleteTask = async () => {
		await deleteTaskMutation.mutateAsync();
		setDeleteDialogOpen(false);
		await navigate({ to: "/" });
	};

	if (taskQuery.isLoading) {
		return (
			<main className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7e7_0%,#f8f3e1_45%,#f0e5cf_100%)] px-4 py-8">
				<div className="mx-auto w-full max-w-3xl">
					<div className="h-12 w-48 animate-pulse rounded-md bg-white/70" />
					<div className="mt-6 h-96 animate-pulse rounded-2xl bg-white/70" />
				</div>
			</main>
		);
	}

	if (taskQuery.isError || !taskQuery.data) {
		return (
			<main className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7e7_0%,#f8f3e1_45%,#f0e5cf_100%)] px-4 py-8">
				<div className="mx-auto w-full max-w-3xl">
					<Link
						to="/"
						className="inline-flex items-center gap-2 text-sm text-[#262626]/70 hover:text-[#262626]"
					>
						<ArrowLeft className="size-4" />
						Back to tasks
					</Link>
					<div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
						<p className="font-medium">Unable to load this task.</p>
						<p className="mt-1 text-sm">
							{taskErrorMessage ?? "Please try again."}
						</p>
						<Button
							type="button"
							onClick={() => {
								void taskQuery.refetch();
							}}
							className="mt-3 bg-[#FF7F11] text-white hover:bg-[#db6c0d]"
						>
							Retry
						</Button>
					</div>
				</div>
			</main>
		);
	}

	const task = taskQuery.data;

	return (
		<main className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7e7_0%,#f8f3e1_45%,#f0e5cf_100%)] px-4 py-8">
			<div className="mx-auto w-full max-w-3xl">
				<div className="mb-6 flex items-center justify-between gap-4">
					<Link
						to="/"
						className="inline-flex items-center gap-2 text-sm text-[#262626]/70 hover:text-[#262626]"
					>
						<ArrowLeft className="size-4" />
						Back to tasks
					</Link>
					<Button
						type="button"
						variant="outline"
						onClick={() => setDeleteDialogOpen(true)}
						disabled={
							deleteTaskMutation.isPending || updateTaskMutation.isPending
						}
						className="border-red-300 text-red-700 hover:bg-red-50"
					>
						<Trash2 className="size-4" />
						Delete task
					</Button>
				</div>

				<section className="rounded-2xl border border-[#262626]/15 bg-white/75 p-6 shadow-sm backdrop-blur">
					<p className="text-xs tracking-[0.25em] text-[#262626]/55 uppercase">
						Task details
					</p>
					<h1 className="mt-2 font-display text-3xl text-[#262626]">
						Edit task
					</h1>
					<p className="mt-2 text-sm text-[#262626]/75">
						Use this predefined form to update title, description, due date, or
						status.
					</p>

					<TaskDetailForm
						key={task.updatedAt}
						task={task}
						onSubmit={handleUpdateSubmit}
						isSubmitting={updateTaskMutation.isPending}
						errorMessage={updateErrorMessage}
					/>
				</section>
			</div>

			<DeleteConfirmDialog
				open={deleteDialogOpen}
				title={task.title}
				onOpenChange={setDeleteDialogOpen}
				onConfirm={() => {
					void handleDeleteTask();
				}}
				isDeleting={deleteTaskMutation.isPending}
				errorMessage={deleteErrorMessage}
			/>

			<ToastStack
				toasts={toasts}
				onDismiss={(id) => {
					setToasts((current) => current.filter((toast) => toast.id !== id));
				}}
			/>
		</main>
	);
}

interface TaskDetailFormProps {
	task: Task;
	onSubmit: (values: UpdateTaskInput) => Promise<void>;
	isSubmitting?: boolean;
	errorMessage?: string;
}

function TaskDetailForm({
	task,
	onSubmit,
	isSubmitting = false,
	errorMessage,
}: TaskDetailFormProps) {
	const titleId = useId();
	const descriptionId = useId();
	const dueAtId = useId();

	const form = useForm({
		defaultValues: getFormDefaults(task),
		onSubmit: async ({ value }) => {
			await onSubmit({
				title: value.title.trim(),
				description: value.description.trim() ? value.description.trim() : null,
				isDone: value.isDone,
				dueAt: toIsoFromDatetimeLocal(value.dueAt),
			});
		},
	});

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				event.stopPropagation();
				void form.handleSubmit();
			}}
			className="mt-6 space-y-4"
		>
			<form.Field
				name="title"
				validators={{
					onChange: ({ value }) =>
						value.trim().length < 1 ? "Title is required." : undefined,
				}}
			>
				{(field) => (
					<div>
						<Label className="text-card mb-1" htmlFor={titleId}>
							Title
						</Label>
						<Input
							id={titleId}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
						{field.state.meta.errors.length > 0 ? (
							<p className="mt-1 text-xs text-red-700">
								{field.state.meta.errors[0]}
							</p>
						) : null}
					</div>
				)}
			</form.Field>

			<form.Field name="description">
				{(field) => (
					<div>
						<Label className="text-card mb-1" htmlFor={descriptionId}>
							Description
						</Label>
						<Textarea
							id={descriptionId}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
					</div>
				)}
			</form.Field>

			<form.Field
				name="dueAt"
				validators={{
					onChange: ({ value }) =>
						Number.isNaN(new Date(value).getTime())
							? "Due date must be valid."
							: undefined,
				}}
			>
				{(field) => (
					<div>
						<Label className="text-card mb-1" htmlFor={dueAtId}>
							Due date
						</Label>
						<Input
							id={dueAtId}
							type="datetime-local"
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
						{field.state.meta.errors.length > 0 ? (
							<p className="mt-1 text-xs text-red-700">
								{field.state.meta.errors[0]}
							</p>
						) : null}
					</div>
				)}
			</form.Field>

			<form.Field name="isDone">
				{(field) => (
					<label className="inline-flex items-center gap-2 text-sm text-[#262626]">
						<input
							type="checkbox"
							checked={field.state.value}
							onChange={(event) => field.handleChange(event.target.checked)}
							className="size-4 rounded accent-[#FF7F11]"
						/>
						Mark as done
					</label>
				)}
			</form.Field>

			{errorMessage ? (
				<p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
					{errorMessage}
				</p>
			) : null}

			<div className="flex justify-end pt-2">
				<Button
					type="submit"
					disabled={isSubmitting}
					className="bg-[#FF7F11] text-white hover:bg-[#db6c0d]"
				>
					{isSubmitting ? "Saving..." : "Save changes"}
				</Button>
			</div>
		</form>
	);
}
