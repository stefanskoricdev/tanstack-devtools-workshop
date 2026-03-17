import type React from "react";
import { useRef, useState } from "react";

export function ControlledComponent() {
	const [value, setValue] = useState("");

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setValue(event.target.value);
	};

	const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		alert("A name was submitted: " + value);
	};

	return (
		<form onSubmit={handleSubmit}>
			<label>
				Name:
				<input type="text" value={value} onChange={handleChange} />
			</label>
			<button type="submit">Submit</button>
		</form>
	);
}

export function UncontrolledInput() {
	const inputRef = useRef<HTMLInputElement | null>(null);

	const handleSubmit = (event: React.SubmitEvent) => {
		event.preventDefault();
		if (inputRef.current?.value) {
			console.log(inputRef.current.value);
		}
	};

	return (
		<form onSubmit={handleSubmit}>
			<input type="text" ref={inputRef} />
			<button type="submit">Submit</button>
		</form>
	);
}
