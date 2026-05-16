const { User } = require("../model/userSchema");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

//  ----------------Register User-----------------

const register = async (req, res) => {
  try {
    const { first_name, last_name, phone, password, role } = req.body;

    const existingUser = await User.findOne({ phone });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Bu telefon raqami allaqachon ro'yxatdan o'tgan",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      first_name,
      last_name,
      phone,
      password: hashedPassword,
      role,
    });

    await newUser.save();

    return res.status(201).json({
      success: true,
      message: "Foydalanuvchi muvaffaqiyatli ro'yxatdan o'tdi",
      data: newUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Ichki server xatoligi",
    });
  }
};

//  ----------------Login User-----------------

const login = async (req, res) => {
  try {
    const { phone, username, password } = req.body;

    // Telefon, Username yoki Ism bo'yicha qidirish
    const user = await User.findOne({
      $or: [
        { phone: phone || username }, 
        { username: username || phone }, 
        { first_name: username || phone }
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Foydalanuvchi topilmadi",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Parol noto'g'ri",
      });
    }

    // Admin foydalanuvchi bo'lsa, rolini majburiy 'admin' qilish (403 xatosini oldini olish uchun)
    if (user.username === 'admin' || user.phone === 'admin') {
      user.role = 'admin';
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, username: user.username },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Tizimga muvaffaqiyatli kirildi",
      token,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Ichki server xatoligi",
    });
  }
};

//  ----------------Get All Users-----------------
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: "Ichki server xatoligi" });
  }
};

//  ----------------Delete User-----------------
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "Topilmadi" });
    res.json({ success: true, message: "Foydalanuvchi o'chirildi" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Ichki server xatoligi" });
  }
};

module.exports = {
  register,
  login,
  getUsers,
  deleteUser,
};
