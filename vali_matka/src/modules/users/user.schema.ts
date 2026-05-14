import { z } from "zod";
import { pick } from "zod/mini";
export const userSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  email: z.string(),
  password: z.string(),
  role: z.string(),
  status: z.string(),
  isEmailVerified: z.boolean(),
  contact: z.string(),
  balance: z.string(),
  blockedAmount: z.string(),
  referralCode: z.string(),
  referrerId: z.number().int().optional(),
  created_at: z.date(),
  updated_at: z.date(),
  token_version: z.number(),
  current_challenge: z.string()
});

export const userListSchema = userSchema.pick({
  id: true,
  name: true,
  email: true,
  contact: true,
  referralCode: true,
  role: true
});

export type User = z.infer<typeof userSchema>;
export type UserListItem = z.infer<typeof userListSchema>;
