import { useForm } from "@tanstack/react-form";
import { useId } from "react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import type { CreateTaskInput, Task, UpdateTaskInput } from "#/types/task";

type TaskModalMode = "create" | "edit";

interface TaskModalValues {
	title: string;
	description: string;
	isDone: boolean;
	dueAt: string;
}

interface TaskModalBaseProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	isSubmitting?: boolean;
	errorMessage?: string;
}

type CreateTaskModalProps = TaskModalBaseProps & {
	mode: "create";
	onSubmit: (values: CreateTaskInput) => Promise<void>;
	task?: undefined;
};

type EditTaskModalProps = TaskModalBaseProps & {
	mode: "edit";
	task: Task;
	onSubmit: (values: UpdateTaskInput) => Promise<void>;
};

type TaskModalProps = CreateTaskModalProps | EditTaskModalProps;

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

function getDefaultValues(mode: TaskModalMode, task?: Task): TaskModalValues {
	if (mode === "edit" && task) {
		return {
			title: task.title,
			description: task.description ?? "",
			isDone: task.isDone,
			dueAt: toDatetimeLocal(task.dueAt),
		};
	}

	const dueAt = new Date(Date.now() + 60 * 60 * 1000);

	return {
		title: "",
		description: "",
		isDone: false,
		dueAt: toDatetimeLocal(dueAt.toISOString()),
	};
}

export function TaskModal({
	open,
	mode,
	task,
	onOpenChange,
	onSubmit,
	isSubmitting = false,
	errorMessage,
}: TaskModalProps) {
	const titleId = useId();
	const descriptionId = useId();
	const dueAtId = useId();

	const form = useForm({
		defaultValues: getDefaultValues(mode, task),
		onSubmit: async ({ value }) => {
			const normalizedValues = {
				title: value.title.trim(),
				description: value.description.trim() ? value.description.trim() : null,
				isDone: value.isDone,
				dueAt: toIsoFromDatetimeLocal(value.dueAt),
			};

			if (mode === "create") {
				await onSubmit(normalizedValues);

				return;
			}

			await onSubmit(normalizedValues);
		},
	});

	if (!open) {
		return null;
	}

	return (
		<div className="fixed inset-0 z-40 flex items-center justify-center bg-[#262626]/55 p-4">
			<div className="w-full max-w-xl rounded-2xl border border-[#262626]/15 bg-[#F8F3E1] p-6 shadow-2xl">
				<div className="mb-5">
					<h2 className="font-display text-2xl text-[#262626]">
						{mode === "create" ? "Add task" : "Edit task"}
					</h2>
					<p className="text-sm text-[#262626]/70">
						{mode === "create"
							? "Capture what needs to be done next."
							: "Update details and save your changes."}
					</p>
				</div>

				<form
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
					className="space-y-4"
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
									placeholder="Write implementation plan"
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
									placeholder="Optional details"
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

					<div className="flex items-center justify-end gap-2 pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
							disabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							disabled={isSubmitting}
							className="bg-[#FF7F11] text-white hover:bg-[#db6c0d]"
						>
							{isSubmitting
								? mode === "create"
									? "Creating..."
									: "Saving..."
								: mode === "create"
									? "Create task"
									: "Save changes"}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
