import { getDb } from "#/db/sqlite";
import type { Profile, SaveProfileInput } from "#/types/profile";

const PROFILE_DELAY_MS = 1500;

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}

const DEFAULT_PROFILE: Profile = {
	firstName: "",
	lastName: "",
	age: 13,
	hobbies: [],
};

interface ProfileRow {
	first_name: string;
	last_name: string;
	age: number;
	hobbies_json: string;
}

function mapProfileRowToProfile(row: ProfileRow): Profile {
	let hobbies: string[] = [];

	try {
		const parsed = JSON.parse(row.hobbies_json) as unknown;

		if (Array.isArray(parsed)) {
			hobbies = parsed.filter(
				(hobby): hobby is string => typeof hobby === "string",
			);
		}
	} catch {
		hobbies = [];
	}

	return {
		firstName: row.first_name,
		lastName: row.last_name,
		age: row.age,
		hobbies,
	};
}

function normalizeProfileInput(input: SaveProfileInput): Profile {
	return {
		firstName: input.firstName.trim(),
		lastName: input.lastName.trim(),
		age: input.age,
		hobbies: input.hobbies
			.map((hobby) => hobby.trim())
			.filter((hobby) => hobby.length > 0),
	};
}

export async function getProfile(): Promise<Profile> {
	await delay(PROFILE_DELAY_MS);
	const db = await getDb();
	const row = (await db.get(
		"SELECT first_name, last_name, age, hobbies_json FROM profile WHERE id = 1",
	)) as ProfileRow | undefined;

	if (!row) {
		return DEFAULT_PROFILE;
	}

	return mapProfileRowToProfile(row);
}

export async function saveProfile(input: SaveProfileInput): Promise<Profile> {
	await delay(PROFILE_DELAY_MS);
	const db = await getDb();
	const normalizedInput = normalizeProfileInput(input);
	const updatedAt = new Date().toISOString();

	await db.run(
		`INSERT INTO profile (id, first_name, last_name, age, hobbies_json, updated_at)
		 VALUES (1, ?, ?, ?, ?, ?)
		 ON CONFLICT(id) DO UPDATE SET
		 first_name = excluded.first_name,
		 last_name = excluded.last_name,
		 age = excluded.age,
		 hobbies_json = excluded.hobbies_json,
		 updated_at = excluded.updated_at`,
		normalizedInput.firstName,
		normalizedInput.lastName,
		normalizedInput.age,
		JSON.stringify(normalizedInput.hobbies),
		updatedAt,
	);

	return getProfile();
}
