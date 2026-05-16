const express = require("express");
const { connect } = require("mongoose");
const cors = require("cors");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
require("dotenv").config();
const fs = require("fs");
const path = require("path");

const app = express();

// Uploads papkasini tekshirish va yaratish
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
  console.log("📂 'uploads' papkasi yaratildi");
}

app.use(express.json());
app.use(cors());

const swaggerOptions = {
  swaggerDefinition: {
    openapi: "3.0.0",
    info: {
      title: "Math Quiz API",
      version: "1.0.0",
      description: "Math Quiz Backend API documentation",
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
      },
    ],
    tags: [
      { name: "1. Auth", description: "Ro'yxatdan o'tish va kirish" },
      { name: "2. PDF", description: "PDF yuklash va boshqarish" },
      { name: "3. Test", description: "Test yechish tizimi" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./routes/*.js"],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

const { User } = require("./model/userSchema");
const bcrypt = require("bcryptjs");

async function connectToDB() {
  try {
    await connect(process.env.MONGO_URL);
    console.log("MongoDB is connected!");

    // Admin bormi tekshirish
    const adminExists = await User.findOne({ username: "admin" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await User.create({
        first_name: "Admin",
        last_name: "System",
        username: "admin",
        password: hashedPassword,
        role: "admin",
      });
      console.log("👑 Default admin yaratildi: admin / admin123");
    }
  } catch (error) {
    console.error("MongoDB connection failed", error.message);
  }
}
connectToDB();

// Routes
const { authRoute } = require("./routes/authRoute");
app.use("/auth", authRoute);

const { pdfRoute } = require("./routes/pdfRoute");
app.use("/pdf", pdfRoute);

const { testRoute } = require("./routes/testRoute");
app.use("/test", testRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log(`Swagger: http://localhost:${PORT}/api-docs`);
});
