const jwt = require("jsonwebtoken");

// VERIFY JWT TOKEN

const authMiddleware = (req, res, next) => {
  try {
    let token = req.headers.authorization?.trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access Denied. No token provided.",
      });
    }

    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT Secret Missing");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Token",
    });
  }
};

// ADMIN ONLY

const adminMiddleware = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin Only",
    });
  }

  next();
};

// STUDENT ONLY

const studentMiddleware = (req, res, next) => {
  if (req.user?.role !== "student") {
    return res.status(403).json({
      success: false,
      message: "Student Only",
    });
  }

  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
  studentMiddleware,
};
