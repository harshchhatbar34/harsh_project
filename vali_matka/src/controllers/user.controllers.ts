import type { Request, Response } from "express";
import { knexInstance } from "../db/knex.js";
import type { User, UserListItem } from "../modules/users/user.schema.js";
import type { SystemOtp } from "../modules/settings/system.otp.schema.js";
import type { CreateUserPayload, Authrequest } from "../modules/users/user.type.js";
import bcrypt from "bcrypt";
import { generateAccessToken, generateRefreshToken, hashToken } from "../utils/jwt.js";


function generateReferralCode(length: number = 6): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let code = "";

  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

export async function getUser(req: Authrequest, res: Response): Promise<void> {
  try {
    const user: UserListItem = await knexInstance("users").where({
      id: req.user?.id,
    }).select("id", "name", "email", "contact", "referralCode", "role").first();
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function signUp(req: Request, res: Response): Promise<void> {
  try {
    console.log("=======started");
    const checkUserExists: User = await knexInstance("users")
      .where({ email: req.body.email })
      .first();
    if (checkUserExists) {
      res.status(200).json({
        message: "User already exist",
      });
      return;
    }
    const otp: string = Math.floor(100000 + Math.random() * 900000).toString();
    let referralCode: string = "";
    while (true) {
      referralCode = generateReferralCode();
      const checkReferralCode = await knexInstance("users")
        .where({ referralCode })
        .first();
      if (!checkReferralCode) {
        break;
      }
    }
    const hashedPassword: string = await bcrypt.hash(req.body.password, 10);
    const vals: CreateUserPayload = {
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
      role: "user",
      contact: req.body.contact,
      referralCode: referralCode,
    };
    if (req.body.referralCode) {
      const referredUser: User = await knexInstance("users")
        .where({ referralCode: req.body.referralCode })
        .first();
      if (!referredUser) {
        res.status(400).json({
          message: "Invalid referral code",
        });
        return;
      }
      if (referredUser) {
        vals.referrerId = referredUser.id;
      }
    }
    const [createUser] = await knexInstance("users")
      .insert(vals)
      .returning<{ id: number }[]>(["id"]);

    await knexInstance("system_otp").insert({
      userId: createUser.id,
      otp: otp,
      type: "signUp",
    });
    console.log("=============ended======");
    // send otp to mail
    res.status(200).json({
      message: "User signup successfully, Please enter otp to verify email",
    });
  } catch (error) {
    console.log("=====error=signup=", error);
    res.status(400).json({
      message: error,
    });
  }
}

export async function confiramSignupUser(req: Request, res: Response): Promise<void> {
  try {
    const user: User = await knexInstance("users")
      .where({ email: req.body.email })
      .first();
    if (!user) {
      res.status(400).json({
        message: "User not found",
      });
      return;
    }
    const systemGeneratedOtp: SystemOtp = await knexInstance("system_otp")
      .where({ userId: user.id, type: "signUp" })
      .first();
    if (!systemGeneratedOtp) {
      res.status(400).json({
        message: "Please generate otp first",
      });
      return;
    }
    if (req.body.otp !== systemGeneratedOtp.otp) {
      res.status(400).json({
        message: "Please enter valid otp",
      });
      return;
    }
    await knexInstance("users").update({
      isEmailVerified: true,
    });
    res.status(200).json({
      message: "email verification successfully",
    });
  } catch (error) {
    console.log(`====error in confirm sign up= ${error}`);
    res.status(400).json({
      message: "We are facing some technical issue",
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const user: User = await knexInstance("users")
      .where({
        email: req.body.email,
      })
      .first();
    if (!user) {
      res.status(400).json({
        message: "Please enter valid email address",
      });
      return;
    }
    if (!user.isEmailVerified) {
      res.status(400).json({
        message: "Please verify your email address",
      });
      return;
    }
    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) {
      res.status(400).json({
        message: "Invalid credentials",
      });
      return;
    }
    const accessToken = generateAccessToken({
      id: user.id,
      role:user.role,
      token_version: user.token_version
    })
    const refreshToken = generateRefreshToken();
    const tokenHash = hashToken(refreshToken);
    await knexInstance("refresh_tokens").insert({
      user_id: user.id,
      token_hash: tokenHash,
      device_info: req.headers["user-agent"] || null,
      ip_address: req.ip,
      expires_at: knexInstance.raw(`NOW() + interval '7 days'`)
    })
    res.status(200).json({
      accessToken,
      refreshToken,
      role: user.role,
    })
  } catch (error) {
    console.log(`====error in login= ${error}`);
    res.status(400).json({
      message: "We are facing some technical issue",
    })
  }
}

export async function logout(req:Request, res:Response): Promise<void>{
  try{
    const {refreshToken} = req.body
    const tokenHashed = hashToken(refreshToken)
    await knexInstance("refresh_tokens")
      .where({ token_hash: tokenHashed })
      .update({ is_revoked: true });

    res.json({ message: "Logged out successfully" });
  }catch(error){
    console.log(`=====error in logot==${error}`)
    res.status(400).json({
      message: "we face technical issue"
    })
  }
}

export async function resetPassword(req:Request, res:Response): Promise<void> {
  try {
    const user = await knexInstance("users").where({ email: req.body.email }).first();
    if (!user) {
      res.status(400).json({
        message: "User not found",
      });
      return;
    }
    const otp:string = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    console.log(`Generated OTP for password reset: ${otp}`);
    await knexInstance("system_otp").insert({
      userId: user.id,
      otp: otp,
      type: "passwordReset"
    })
    res.status(200).json({
      message: "OTP generated successfully, Please check your email for OTP"
    })
}catch (error) {
    console.log(`=====error in reset password==${error}`)
    res.status(400).json({
      message: "we face technical issue"
    })
  }
}

export async function confirmResetPassword(req:Request, res:Response): Promise<void> {
  try {
    const user = await knexInstance("users").where({ email: req.body.email }).first();
    if (!user) {
      res.status(400).json({
        message: "User not found",
      });
      return;
    }
    const systemGeneratedOtp: SystemOtp = await knexInstance("system_otp")
      .where({ userId: user.id, type: "passwordReset" })
      .first();
    if (!systemGeneratedOtp) {
      res.status(400).json({
        message: "Please generate otp first",
      });
      return;
    }
    if (req.body.otp !== systemGeneratedOtp.otp) {
      res.status(400).json({
        message: "Please enter valid otp",
      });
      return;
    }
    const hashedPassword: string = await bcrypt.hash(req.body.password, 10);
    await knexInstance("users")
      .where({ id: user.id })
      .update({ password: hashedPassword, token_version: user.token_version + 1 });
    res.status(200).json({
      message: "Password reset successfully",
    });
  } catch (error) {
    console.log(`=====error in confirm reset password==${error}`)
    res.status(400).json({
      message: "we face technical issue"
    })
  }
}