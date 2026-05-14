import type { Request } from "express";
export type CreateUserPayload = {
  name: string;
  email: string;
  password: string;
  role: string;
  contact: string;
  referralCode: string;
  referrerId?: number;
};

export interface Authrequest extends Request {
  user?: {
    id: number;
    role: string;
    version: number;
  };
}