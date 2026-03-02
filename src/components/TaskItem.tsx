import { Link } from "@tanstack/react-router";
import { Calendar, Pencil, Trash2 } from "lucide-react";

import { Button } from "#/components/ui/button";
import type { Task } from "#/types/task";

interface TaskItemProps {
	task: Task;
	onToggleDone: (task: Task) => void;
	onEdit: (task: Task) => void;
	onDelete: (task: Task) => void;
	isPending?: boolean;
}

function formatDueAt(value: string): string {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return new Intl.DateTimeFormat("en-US", {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(date);
}

export function TaskItem({
	task,
	onToggleDone,
	onEdit,
	onDelete,
	isPending = false,
}: TaskItemProps) {
	return (
		<li className="rounded-xl border border-[#262626]/12 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
			<div className="flex items-start justify-between gap-4">
				<div className="flex min-w-0 items-start gap-3">
					<input
						type="checkbox"
						checked={task.isDone}
						onChange={() => onToggleDone(task)}
						disabled={isPending}
						className="mt-1 size-4 rounded border-[#262626]/30 accent-[#FF7F11]"
					/>
					<div className="min-w-0">
						<h3 className="font-body text-lg leading-tight text-[#262626]">
							<Link
								to="/tasks/$taskId"
								params={{ taskId: task.id }}
								className={`transition hover:text-[#FF7F11] ${
									task.isDone ? "line-through opacity-60" : ""
								}`}
							>
								{task.title}
							</Link>
						</h3>
						{task.description ? (
							<p className="mt-1 text-sm text-[#262626]/75">
								{task.description}
							</p>
						) : null}
						<p className="mt-2 inline-flex items-center gap-1 text-xs text-[#262626]/60">
							<Calendar className="size-3" />
							Due {formatDueAt(task.dueAt)}
						</p>
					</div>
				</div>

				<div className="flex shrink-0 items-center gap-1">
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						onClick={() => onEdit(task)}
						disabled={isPending}
						className="text-[#262626] hover:bg-[#FF7F11]/12"
					>
						<Pencil className="size-4" />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						onClick={() => onDelete(task)}
						disabled={isPending}
						className="text-[#262626] hover:bg-red-100"
					>
						<Trash2 className="size-4" />
					</Button>
				</div>
			</div>
		</li>
	);
}
