import { Router } from "express";
import {
  getUser,
  signUp,
  confiramSignupUser,
  login,
  logout,
  resetPassword,
  confirmResetPassword,
} from "../controllers/user.controllers.js";
import { validation } from "../middlewares/validate.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  confirmSignupUserValidator,
  createUserValidator,
  userLoginValidation,
  logoutValidation,
  resetPasswordValidator,
  confirmResetPasswordValidator,
} from "../validators/user.validator.js";

const router = Router();

router.post("/signup", validation(createUserValidator), signUp);
router.post(
  "/confirm/signup/user",
  validation(confirmSignupUserValidator),
  confiramSignupUser,
);
router.post("/login", validation(userLoginValidation), login);
router.post("/logout", authMiddleware, validation(logoutValidation), logout);
router.post(
  "/reset-password",
  validation(resetPasswordValidator),
  resetPassword,
);
router.post(
  "/confirm-reset-password",
  validation(confirmResetPasswordValidator),
  confirmResetPassword,
);
router.get("/get/user/detail/:id", authMiddleware, getUser);

export default router;
