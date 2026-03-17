/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import type { AnyFieldApi } from "@tanstack/react-form";
import { formOptions, useForm } from "@tanstack/react-form";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import z from "zod";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/profile")({
	component: RouteComponent,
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

const ZodSchema = z.object({
	firstName: z.string().min(3, "You must have a length of at least 3"),
	lastName: z.string().min(3, "You must have a length of at least 3"),
	hobbies: z.array(z.string()),
	age: z.number().gte(13, "You must be 13 to make an account"),
});

const ProfileForm = () => {
	type User = z.infer<typeof ZodSchema>;
	const defaultUser: User = {
		firstName: "",
		lastName: "",
		hobbies: [],
		age: 13,
	};

	const formOpts = formOptions({
		defaultValues: defaultUser,
	});

	const form = useForm({
		...formOpts,
		onSubmit: async ({ value }) => {
			// Do something with form data
			console.log(value);
		},
		validators: {
			onChange: ZodSchema,
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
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
				<form.Field
					name="age"
					/* validators={{
						onBlur: ({ value }) => {
							return value < 1 ? { message: "Invalid Value" } : undefined;
						},
					}} */
				>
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
			<form.Subscribe
				selector={(formState) => [formState.canSubmit, formState.isSubmitting]}
			>
				{([canSubmit, isSubmitting]) => (
					<Button type="submit" disabled={!canSubmit}>
						{isSubmitting ? "..." : "Submit"}
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
};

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
