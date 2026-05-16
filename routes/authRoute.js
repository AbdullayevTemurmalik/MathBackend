const express = require("express");
const authRoute = express.Router();
const { register, login, getUsers, deleteUser } = require("../controllers/auth.controller");
const { authMiddleware, adminMiddleware } = require("../middlewares/authMiddleware");

const {
  registerValidationSchema,
  loginValidationSchema,
} = require("../validation/authValidation");

const validationSchema = (Schema) => (req, res, next) => {
  const result = Schema.validate(req.body);
  if (result.error) {
    console.log("❌ Validation error:", result.error.details[0].message);
    return res.status(400).json({
      success: false,
      message: result.error.details[0].message,
    });
  }
  next();
};

/**
 * @swagger
 * tags:
 *   name: 1. Auth
 *   description: Autentifikatsiya API
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Ro'yxatdan o'tish
 *     tags: [1. Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               phone:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [admin, student]
 *             required:
 *               - first_name
 *               - last_name
 *               - phone
 *               - password
 *           example:
 *             first_name: "Temurmalik"
 *             last_name: "Dev"
 *             phone: "+998901234567"
 *             password: "password123"
 *             role: "student"
 *     responses:
 *       201:
 *         description: Ro'yxatdan o'tdi
 *       400:
 *         description: Xatolik
 */
authRoute.post("/register", validationSchema(registerValidationSchema), register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Tizimga kirish
 *     tags: [1. Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phone:
 *                 type: string
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *             example:
 *               username: "admin"
 *               password: "admin123"
 *     responses:
 *       200:
 *         description: Kirildi
 *       401:
 *         description: Xato
 */
authRoute.post("/login", validationSchema(loginValidationSchema), login);
authRoute.get("/users", authMiddleware, adminMiddleware, getUsers);
authRoute.delete("/users/:id", authMiddleware, adminMiddleware, deleteUser);

module.exports = { authRoute };
