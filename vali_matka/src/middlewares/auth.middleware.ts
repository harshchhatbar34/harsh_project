import type { Request, Response, NextFunction } from "express";
import { verifyJwtToken } from "../utils/jwt.js";

export interface Authrequest extends Request {
  user?: {
    id: number;
    role: string;
    version: number;
  };
}

export const authMiddleware = (
  req: Authrequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    console.log(`====auth header==,${authHeader} `);
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }
    const token = authHeader.split(" ")[1]
    console.log(`====token==,${token} `);
    const payload = verifyJwtToken(token)
    
    req.user = {
        id: payload.sub,
        role: payload.role,
        version: payload.version
    }
    next()
  } catch (error) {
    console.log(`====auth middleare error==,${error} `);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
