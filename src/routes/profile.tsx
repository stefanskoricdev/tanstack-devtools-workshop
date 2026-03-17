/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */

import type { AnyFieldApi } from "@tanstack/react-form";
import {
	createFormHook,
	createFormHookContexts,
	formOptions,
} from "@tanstack/react-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { TRPCClientError } from "@trpc/client";
import { Plus, X } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { profileQueryOptions } from "#/queries/profile";
import { getTrpcClient } from "#/trpc/client";
import type { SaveProfileInput } from "#/types/profile";
import { saveProfileInputSchema } from "#/validation/profile";

export const Route = createFileRoute("/profile")({
	loader: async ({ context }) => {
		await context.queryClient.prefetchQuery({
			...profileQueryOptions(),
			staleTime: 60_000,
		});
	},
	component: RouteComponent,
});

export const { fieldContext, useFieldContext, formContext, useFormContext } =
	createFormHookContexts();

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
	fieldComponents: {},
	formComponents: {},
	fieldContext,
	formContext,
});

const defaultProfile: SaveProfileInput = {
	firstName: "",
	lastName: "",
	hobbies: [],
	age: 13,
};

export const formOpts = formOptions({
	defaultValues: defaultProfile,
});

function FieldInfo({ field }: { field: AnyFieldApi }) {
	return (
		<>
			{field.state.meta.isTouched && !field.state.meta.isValid ? (
				<em className="text-red-400">
					{field.state.meta.errors.map((err) => err.message).join(",")}
				</em>
			) : null}
		</>
	);
}

function ProfileForm() {
	const {
		data: initialData,
		isLoading,
		refetch,
	} = useQuery({
		...profileQueryOptions(),
		staleTime: 60_000,
	});

	const { mutateAsync, isSuccess, isPending, error } = useMutation({
		mutationFn: (value: SaveProfileInput) =>
			getTrpcClient().then((trpcClient) =>
				trpcClient.profile.save.mutate(value),
			),
	});

	const form = useAppForm({
		...formOpts,
		defaultValues: initialData,
		onSubmit: async ({ value }) => {
			await mutateAsync(value);

			await refetch();
		},
		validators: {
			onChange: saveProfileInputSchema,
		},
	});

	const mutationErrorMessage =
		error instanceof TRPCClientError
			? error.message
			: error
				? "Failed to save profile."
				: undefined;

	if (isLoading) {
		return (
			<main className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7e7_0%,#f8f3e1_45%,#f0e5cf_100%)] px-4 py-8">
				<div className="mx-auto w-full max-w-4xl">
					<div className="mb-8 h-24 animate-pulse rounded-2xl bg-white/70" />
					<div className="h-80 animate-pulse rounded-2xl bg-white/70" />
				</div>
			</main>
		);
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				void form.handleSubmit();
			}}
			className="flex flex-col gap-4"
		>
			<div>
				<form.Field name="firstName">
					{(field) => {
						return (
							<>
								<Label htmlFor={field.name}>First Name:</Label>
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
								<FieldInfo field={field} />
							</>
						);
					}}
				</form.Field>
			</div>
			<div>
				<form.Field name="lastName">
					{(field) => (
						<>
							<Label htmlFor={field.name}>Last Name:</Label>
							<Input
								id={field.name}
								name={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
							<FieldInfo field={field} />
						</>
					)}
				</form.Field>
			</div>
			<div>
				<form.Field name="age">
					{(field) => {
						return (
							<div>
								<Label htmlFor={field.name}>Age:</Label>
								<Input
									name="age"
									type="number"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.valueAsNumber)}
								/>
								<FieldInfo field={field} />
							</div>
						);
					}}
				</form.Field>
			</div>
			<HobbiesField form={form} />
			{mutationErrorMessage ? (
				<p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
					{mutationErrorMessage}
				</p>
			) : null}
			{isSuccess ? (
				<p className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
					Profile saved.
				</p>
			) : null}
			<form.Subscribe
				selector={(formState) => [formState.canSubmit, formState.isSubmitting]}
			>
				{([canSubmit, isSubmitting]) => (
					<Button
						type="submit"
						disabled={!canSubmit || isSubmitting || isPending}
					>
						{isSubmitting ? "..." : "Submit"}
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}

const HobbiesField = withForm({
	...formOpts,
	render: ({ form }) => {
		return (
			<form.Field name="hobbies" mode="array">
				{(hobbiesField) => (
					<div>
						<span className="text-primary">Hobbies</span>
						<div className="w-full border border-border rounded-sm p-2 flex items-center gap-2 flex-wrap">
							{!hobbiesField.state.value.length
								? "No hobbies found."
								: hobbiesField.state.value.map((_, i) => (
										<div key={i}>
											<form.Field name={`hobbies[${i}]`}>
												{(field) => {
													return (
														<div className="flex gap-2 max-w-56 relative">
															<Input
																id={field.name}
																name={field.name}
																value={field.state.value}
																onBlur={field.handleBlur}
																onChange={(e) =>
																	field.handleChange(e.target.value)
																}
																className="pr-4"
															/>
															<Button
																type="button"
																onClick={() => hobbiesField.removeValue(i)}
																size="icon"
																variant="ghost"
																className="absolute right-0 cursor-pointer"
															>
																<X className="size-4" />
															</Button>
															<FieldInfo field={field} />
														</div>
													);
												}}
											</form.Field>
										</div>
									))}
							<Button
								className="max-w-fit"
								type="button"
								onClick={() => hobbiesField.pushValue("")}
							>
								<Plus className="size-4" />
							</Button>
						</div>
					</div>
				)}
			</form.Field>
		);
	},
});

function RouteComponent() {
	return (
		<main className="min-h-screen bg-[radial-gradient(circle_at_top,#fff7e7_0%,#f8f3e1_45%,#f0e5cf_100%)] px-4 py-8">
			<div className="mx-auto w-full max-w-4xl">
				<header className="mb-8 rounded-2xl border border-[#262626]/15 bg-white/75 p-6 shadow-sm backdrop-blur">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h1 className="font-display text-4xl leading-none text-[#262626]">
								My Profile
							</h1>
						</div>
					</div>
				</header>
				<div className="mb-8 rounded-2xl border border-[#262626]/15 bg-white/75 p-6 shadow-sm backdrop-blur">
					<ProfileForm />
				</div>
			</div>
		</main>
	);
}
