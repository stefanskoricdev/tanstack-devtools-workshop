import { AlertTriangle } from "lucide-react";

import { Button } from "#/components/ui/button";

interface DeleteConfirmDialogProps {
	open: boolean;
	title: string;
	onOpenChange: (open: boolean) => void;
	onConfirm: () => void;
	isDeleting?: boolean;
	errorMessage?: string;
}

export function DeleteConfirmDialog({
	open,
	title,
	onOpenChange,
	onConfirm,
	isDeleting = false,
	errorMessage,
}: DeleteConfirmDialogProps) {
	if (!open) {
		return null;
	}

	return (
		<div className="fixed inset-0 z-40 flex items-center justify-center bg-[#262626]/55 p-4">
			<div className="w-full max-w-md rounded-2xl border border-[#262626]/15 bg-[#F8F3E1] p-6 shadow-2xl">
				<div className="mb-4 flex items-start gap-3">
					<div className="rounded-full bg-[#FF7F11]/15 p-2 text-[#FF7F11]">
						<AlertTriangle className="size-5" />
					</div>
					<div>
						<h2 className="font-display text-xl text-[#262626]">Delete task</h2>
						<p className="mt-1 text-sm text-[#262626]/75">
							Are you sure you want to delete <strong>{title}</strong>? This
							action cannot be undone.
						</p>
					</div>
				</div>

				{errorMessage ? (
					<p className="mb-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
						{errorMessage}
					</p>
				) : null}

				<div className="flex items-center justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isDeleting}
					>
						Cancel
					</Button>
					<Button
						type="button"
						onClick={onConfirm}
						disabled={isDeleting}
						className="bg-[#FF7F11] text-white hover:bg-[#db6c0d]"
					>
						{isDeleting ? "Deleting..." : "Delete"}
					</Button>
				</div>
			</div>
		</div>
	);
}
