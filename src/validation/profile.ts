import { z } from "zod";

export const saveProfileInputSchema = z.object({
	firstName: z.string().trim().min(3, "You must have a length of at least 3"),
	lastName: z.string().trim().min(3, "You must have a length of at least 3"),
	hobbies: z.array(z.string()),
	age: z.number().gte(13, "You must be 13 to make an account"),
});
