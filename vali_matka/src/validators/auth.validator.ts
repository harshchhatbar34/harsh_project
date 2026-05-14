import { z } from "zod"

export const refreshAccessTokenValidation = z.object({
    refreshToken: z.string("Please enter a valid Refresh token")
})