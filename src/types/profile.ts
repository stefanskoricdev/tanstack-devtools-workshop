export interface Profile {
	firstName: string;
	lastName: string;
	age: number;
	hobbies: string[];
}

export type SaveProfileInput = Profile;
