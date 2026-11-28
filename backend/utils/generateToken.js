import jwt from "jsonwebtoken";

// User ID aur Role ke base par JWT token generate karke cookie mein set karna
const generateTokenAndSetCookie = (res, userId, role) => {
  const token = jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" } // Token 7 din tak valid rahega
  );

  // HTTP-Only cookie options (JavaScript se access nahi ho sakti, XSS safe)
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Production (HTTPS) mein true rahega
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  };

  res.cookie("accessToken", token, cookieOptions);
  return token;
};

export { generateTokenAndSetCookie };
