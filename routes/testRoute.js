const express = require("express");
const testRoute = express.Router();
const { startTest } = require("../controllers/test.controller");
const { authMiddleware } = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: 3. Test
 *   description: Test ishlash API
 */

/**
 * @swagger
 * /test/start:
 *   post:
 *     summary: Yangi testni boshlash (30 ta random savol beradi)
 *     tags: [3. Test]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pdf_id:
 *                 type: string
 *             required:
 *               - pdf_id
 *     responses:
 *       200:
 *         description: Savollar ro'yxati
 */
testRoute.post("/start", authMiddleware, startTest);

module.exports = { testRoute };
