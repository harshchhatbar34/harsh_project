import {z} from "zod"

export const systemOtpSchema = z.object({
    id: z.number().int(),
    userId: z.number().int(),
    otp: z.string(),
    type: z.string()
})

export type SystemOtp = z.infer<typeof systemOtpSchema>;