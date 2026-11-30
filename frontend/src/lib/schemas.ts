import * as z from "zod";

// What the API shows about any user.
export const userSchema = z.object({ id: z.uuid(), username: z.string() });
export type User = z.infer<typeof userSchema>;

// The logged-in user's own account.
export const accountSchema = userSchema.extend({ created_at: z.string() });
export type Account = z.infer<typeof accountSchema>;
