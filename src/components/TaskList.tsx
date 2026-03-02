import type { Task } from "#/types/task";

import { TaskItem } from "./TaskItem";

interface TaskListProps {
	tasks: Task[];
	isLoading: boolean;
	isError: boolean;
	errorMessage?: string;
	onRetry: () => void;
	onToggleDone: (task: Task) => void;
	onEdit: (task: Task) => void;
	onDelete: (task: Task) => void;
	isPendingMutation?: boolean;
}

export function TaskList({
	tasks,
	isLoading,
	isError,
	errorMessage,
	onRetry,
	onToggleDone,
	onEdit,
	onDelete,
	isPendingMutation = false,
}: TaskListProps) {
	if (isLoading) {
		return (
			<div className="space-y-3">
				<div className="h-24 animate-pulse rounded-xl bg-white/70" />
				<div className="h-24 animate-pulse rounded-xl bg-white/70" />
				<div className="h-24 animate-pulse rounded-xl bg-white/70" />
			</div>
		);
	}

	if (isError) {
		return (
			<div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
				<p className="font-medium">Failed to load tasks.</p>
				<p className="mt-1 text-sm">{errorMessage ?? "Please try again."}</p>
				<button
					type="button"
					onClick={onRetry}
					className="mt-3 rounded-md bg-[#FF7F11] px-3 py-2 text-sm text-white"
				>
					Retry
				</button>
			</div>
		);
	}

	if (tasks.length === 0) {
		return (
			<div className="rounded-xl border border-dashed border-[#262626]/25 bg-white/50 p-8 text-center">
				<p className="font-display text-xl text-[#262626]">No tasks yet</p>
				<p className="mt-1 text-sm text-[#262626]/70">
					Create your first task to get started.
				</p>
			</div>
		);
	}

	return (
		<ul className="space-y-3">
			{tasks.map((task) => (
				<TaskItem
					key={task.id}
					task={task}
					onToggleDone={onToggleDone}
					onEdit={onEdit}
					onDelete={onDelete}
					isPending={isPendingMutation}
				/>
			))}
		</ul>
	);
}
