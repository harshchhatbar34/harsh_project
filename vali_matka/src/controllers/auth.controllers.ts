import type { Request, Response } from "express";
import { knexInstance } from "../db/knex.js";
import type { User } from "../modules/users/user.schema.js";
import type { RefreshToken } from "../modules/auth/refresh.token.schema.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from "../utils/jwt.js";

export const refreshAccessToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    const hashedRefreshToken = hashToken(refreshToken);
    const storedToken: RefreshToken = await knexInstance("refresh_tokens")
      .where({
        token_hash: hashedRefreshToken,
      })
      .first();
    if (!storedToken) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    if (storedToken.is_revoked) {
      return res.status(403).json({ message: "Token revoked" });
    }

    if (new Date(storedToken.expires_at) < new Date()) {
      return res.status(403).json({ message: "Token expired" });
    }
    const user: User = await knexInstance("users")
      .where({ id: storedToken.user_id })
      .first();
    await knexInstance("refresh_tokens").where({ id: storedToken.id }).update({
      is_revoked: true,
    });
    const newRefreshToken = generateRefreshToken();
    const newHash = hashToken(newRefreshToken);
    await knexInstance("refresh_tokens").insert({
      user_id: user.id,
      token_hash: newHash,
      device_info: req.headers["user-agent"] || null,
      ip_address: req.ip,
      expires_at: knexInstance.raw(`NOW() + interval '7 days'`),
    });
    const newAccessToken = generateAccessToken({
      id: user.id,
      role: user.role,
      token_version: user.token_version,
    });
    return res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.log(`=====error in refresh token==${error}`);
    res.status(400).json({
      message: "We are facing some technical issue",
    });
  }
};
