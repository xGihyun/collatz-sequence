import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import type { JSX } from "react";
import { z } from "zod";
import { useForm } from "@tanstack/react-form";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useState } from "react";

export const Route = createFileRoute("/")({ component: App });

const formSchema = z.object({
	input: z
		.number({ error: "INVALID OUTPUT" })
		.int("INVALID OUTPUT")
		.positive("INVALID OUTPUT")
		.refine((n) => n % 2 !== 0, { message: "INVALID OUTPUT" }),
});

function getCollatzSequence(n: number): number[] {
	const sequence: number[] = [n];
	while (n !== 1) {
		if (n % 2 === 0) {
			n = n / 2;
		} else {
			n = 3 * n + 1;
		}
		sequence.push(n);
	}
	return sequence;
}

function App(): JSX.Element {
	const [sequence, setSequence] = useState<number[] | null>(null);

	const form = useForm({
		defaultValues: {
			input: "" as unknown as number,
		},
		validators: {
			onSubmit: formSchema,
		},
		onSubmit: ({ value }) => {
			setSequence(getCollatzSequence(value.input));
		},
		onSubmitInvalid: () => {
			setSequence(null);
		},
	});

	function handleClear(): void {
		form.reset();
		setSequence(null);
	}

	return (
		<main className="min-h-screen flex items-center justify-center p-6 bg-muted/40">
			<div className="w-full max-w-lg space-y-4">
				<Card>
					<CardHeader>
						<CardTitle>Collatz Sequence</CardTitle>
						<CardDescription>
							If the previous term is odd, use <strong>3x + 1</strong>, where{" "}
							<strong>x</strong> is the value of the previous term.
							<br />
							<br />
							If the previous term is even, <strong>divide it by 2</strong>.
							<br />
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form
							onSubmit={(e) => {
								e.preventDefault();
								form.handleSubmit();
							}}
							className="space-y-4"
						>
							<FieldGroup>
								<form.Field
									name="input"
									children={(field) => {
										const isInvalid =
											field.state.meta.isTouched && !field.state.meta.isValid;
										return (
											<Field data-invalid={isInvalid}>
												<FieldLabel htmlFor={field.name}>
													Input the initial value
												</FieldLabel>
												<Input
													id={field.name}
													name={field.name}
													inputMode="numeric"
													value={field.state.value ?? ""}
													onBlur={field.handleBlur}
													onChange={(e) => {
														const raw = e.target.value;
														if (raw === "") {
															field.handleChange("" as unknown as number);
														} else if (/^\d+$/.test(raw)) {
															field.handleChange(Number(raw));
														} else {
															field.handleChange(raw as unknown as number);
														}
													}}
													aria-invalid={isInvalid}
													placeholder="e.g. 27"
													autoComplete="off"
												/>
												{isInvalid && (
													<FieldError errors={field.state.meta.errors} />
												)}
											</Field>
										);
									}}
								/>
							</FieldGroup>

							<div className="flex gap-2 w-full">
								<Button type="submit" className="flex-1">
									Compute
								</Button>
								<Button
									type="button"
									className="flex-1"
									variant="outline"
									onClick={handleClear}
								>
									Clear
								</Button>
							</div>
						</form>
					</CardContent>
				</Card>

				{sequence && (
					<Card>
						<CardHeader className="pb-3">
							<div className="flex items-center justify-between">
								<CardTitle className="text-base">
									The Collatz sequence are:
								</CardTitle>
							</div>
						</CardHeader>
						<CardContent>
							<div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto">
								{sequence.map((n, i) => (
									<span
										key={i}
										className={`inline-flex items-center rounded px-2 py-0.5 text-lg font-mono tabular-nums
                                          ${i === 0 ? "bg-primary text-primary-foreground" : ""}
                                          ${i === sequence.length - 1 && i !== 0 ? "bg-green-500/15 text-green-700 dark:text-green-400" : ""}
                                          ${i !== 0 && i !== sequence.length - 1 ? "bg-muted text-foreground" : ""}
                                        `}
									>
										{n}
									</span>
								))}
							</div>
						</CardContent>
					</Card>
				)}
			</div>
		</main>
	);
}
