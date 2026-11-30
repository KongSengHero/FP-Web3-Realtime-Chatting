import * as z from "zod";
import { envSchema } from "./schemas.ts";

const result = envSchema.safeParse(process.env);
if (!result.success) {
    console.error("Invalid backend .env (copy .env.example):\n" + z.prettifyError(result.error));
    process.exit(1);
}

export const env = result.data;
