// importing express framework
import express from "express";

// importing user model
import { userTypeModel } from "../Models/UserModel.js";

// importing bcrypt for password hashing and comparison
import bcryptjs from "bcryptjs";

// importing jsonwebtoken for token generation
import jwt from "jsonwebtoken";

// creating a router instance for common routes like login, logout, change password
export const commonRoute = express.Router();

// ===================== LOGIN =====================
// route for user login
commonRoute.post("/login", async (req, res) => {
  try {
    // extracting user credentials from request body
    let userObj = req.body;

    // finding user in database by email
    let dbUser = await userTypeModel.findOne({ email: userObj.email });

    // if user does not exist, return invalid email response
    if (!dbUser) {
      return res.status(400).json({ message: "Invalid email" });
    }

    // comparing entered password with hashed password in database
    let isMatch = await bcryptjs.compare(userObj.password, dbUser.password);

    // if password does not match, return invalid password response
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // generating JWT token with userId and role as payload
    let token = jwt.sign(
      { userId: dbUser._id, role: dbUser.role }, // token payload
      process.env.SECRET_KEY, // secret key for signing token
      { expiresIn: "1d" }, // token expiration time
    );

    // sending successful login response with token and user data
    res.status(200).json({
      message: "Login success", // success message
      token, // generated JWT token
      payload: dbUser, // logged-in user data
    });
  } catch (err) {
    // sending error response if login/authentication fails
    res.status(500).json({
      message: "Error in authentication", // error message
      error: err.message, // detailed error information
    });
  }
});

// ===================== LOGOUT =====================
// route to logout user by clearing token cookie
commonRoute.get("/logout", async (req, res) => {
  // clearing token cookie from browser
  res.clearCookie("token", {
    httpOnly: true, // cookie accessible only by server
    secure: false, // cookie sent over HTTP (true for HTTPS)
    sameSite: "lax", // cookie same-site policy
  });

  // sending successful logout response
  res.status(200).json({ message: "Logged out successfully" });
});

//change password
/*get current password and new password
check the current password is correct or not
replace current password with new password(hash)
send res */
// ===================== CHANGE PASSWORD =====================
// route to change user password
commonRoute.put("/change-password/:userId", async (req, res) => {
  try {
    // extracting userId from URL parameters
    const { userId } = req.params;

    // extracting current and new password from request body
    const { currentPassword, newPassword } = req.body;

    // Step 1: validating input fields
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "currentPassword and newPassword are required",
      });
    }

    // Step 2: finding user in database by userId
    const dbUser = await userTypeModel.findById(userId);

    // if user does not exist, return not found response
    if (!dbUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Step 3: comparing current password with stored hashed password
    const isMatch = await bcryptjs.compare(currentPassword, dbUser.password);

    // if current password is incorrect, return error response
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    // Step 4: hashing the new password before saving
    const hashedNewPassword = await bcryptjs.hash(newPassword, 10);

    // Step 5: updating user password in database
    dbUser.password = hashedNewPassword;
    await dbUser.save();

    // Step 6: sending success response after password update
    res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    // sending error response if password change fails
    res.status(500).json({
      message: "Error while changing password", // error message
      reason: err.message, // detailed error reason
    });
  }
});
