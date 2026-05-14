import { z } from 'zod';

export const createUserValidator = z.object({
    name: z.string().min(3, { message: "Name must be at least 3 characters" }),
    email: z.email({ message: "Invalid email format" }),
    password: z.string().min(8, { message: "Please enter Password with 8 or more character" }),
    contact: z.number().int({ message: "Please add Contact" }),
    referralCode: z.string().optional()
});

export const confirmSignupUserValidator = z.object({
    email: z.string({message: "Please add Email"}),
    otp: z.string().min(6, {message: "please enter 6 digit code"})
})

export const userLoginValidation = z.object({
    email: z.email("Please enter valid Email"),
    password: z.string()
})

export const logoutValidation = z.object({
    refreshToken: z.string("Please enter a valid Refresh token")
})

export const resetPasswordValidator = z.object({
    email: z.email("Please enter valid Email")
})

export const confirmResetPasswordValidator = z.object({
    email: z.email("Please enter valid Email"),
    otp: z.string().min(6, {message: "please enter 6 digit code"}),
    password: z.string().min(8, { message: "Please enter Password with 8 or more character" }),
})