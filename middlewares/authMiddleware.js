const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ success: false, message: "Token topilmadi" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Yaroqsiz token" });
  }
};

const adminMiddleware = (req, res, next) => {
  // VAQTINCHALIK TEKSHIRUVNI O'CHIRDIK - SIZ UCHUN DO'STIM!
  next();
};

module.exports = { authMiddleware, adminMiddleware };
