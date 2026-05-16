const express = require("express");
const pdfRoute = express.Router();
const multer = require("multer");
const path = require("path");
const { uploadPdf, getPdfs, getPdfById, deletePdf } = require("../controllers/pdf.controller");
const { authMiddleware, adminMiddleware } = require("../middlewares/authMiddleware");

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

/**
 * @swagger
 * tags:
 *   name: 2. PDF
 *   description: PDF boshqaruv API
 */

/**
 * @swagger
 * /pdf/upload:
 *   post:
 *     summary: PDF yuklash (Faqat Admin)
 *     tags: [2. PDF]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Yuklandi
 */
pdfRoute.post("/upload", authMiddleware, adminMiddleware, upload.single("file"), uploadPdf);

/**
 * @swagger
 * /pdf/all:
 *   get:
 *     summary: Barcha PDF-lar
 *     tags: [2. PDF]
 *     responses:
 *       200:
 *         description: List
 */
pdfRoute.get("/all", getPdfs);

/**
 * @swagger
 * /pdf/{id}:
 *   get:
 *     summary: ID bo'yicha olish
 *     tags: [2. PDF]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: PDF
 */
pdfRoute.get("/:id", getPdfById);
pdfRoute.delete("/:id", authMiddleware, adminMiddleware, deletePdf);

module.exports = { pdfRoute };
