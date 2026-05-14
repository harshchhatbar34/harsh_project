import { z } from "zod";

export const refreshToken = z.object({
    id: z.number().int(),
    user_id: z.number().int(),
    token_hash: z.string(),
    device_info: z.string(),
    ip_address: z.string(),
    expires_at: z.date(),
    is_revoked: z.boolean(),
    created_at: z.date(),
    updated_at: z.date(),
})

export type RefreshToken = z.infer<typeof refreshToken>