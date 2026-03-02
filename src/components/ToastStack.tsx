import { X } from "lucide-react";

export interface ToastMessage {
	id: string;
	message: string;
	type: "success" | "error";
}

interface ToastStackProps {
	toasts: ToastMessage[];
	onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
	if (toasts.length === 0) {
		return null;
	}

	return (
		<div className="fixed right-4 bottom-4 z-50 space-y-2">
			{toasts.map((toast) => (
				<div
					key={toast.id}
					className={`flex min-w-72 items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${
						toast.type === "success"
							? "border-emerald-300 bg-emerald-50 text-emerald-800"
							: "border-red-300 bg-red-50 text-red-800"
					}`}
				>
					<span>{toast.message}</span>
					<button
						type="button"
						onClick={() => onDismiss(toast.id)}
						className="rounded p-1 hover:bg-black/5"
					>
						<X className="size-4" />
					</button>
				</div>
			))}
		</div>
	);
}
