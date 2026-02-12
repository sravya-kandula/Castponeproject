// importing express framework
import express from "express";

// importing user model to perform DB operations on users
import { userTypeModel } from "../Models/UserModel.js";

// creating router instance for admin-related routes
export const adminRoute = express.Router();

// ===================== BLOCK USER =====================
// route to block a user by userId
adminRoute.put("/block/:userId", async (req, res) => {
  try {
    // extracting userId from URL parameters
    const { userId } = req.params;

    // updating user document by setting isBlocked field to true
    const blockedUser = await userTypeModel.findByIdAndUpdate(
      userId, // id of the user to block
      { $set: { isBlocked: true } }, // setting isBlocked flag to true
      { new: true }, // returning updated user document
    );

    // if user does not exist, return not found response
    if (!blockedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // sending success response with blocked user details
    res.status(200).json({
      message: "User blocked successfully", // success message
      payload: blockedUser, // updated user data
    });
  } catch (err) {
    // sending error response if blocking fails
    res.status(500).json({
      message: "Error while blocking user", // error message
      reason: err.message, // detailed error info
    });
  }
});

// ===================== UNBLOCK USER =====================
// route to unblock a user by userId
adminRoute.put("/unblock/:userId", async (req, res) => {
  try {
    // extracting userId from URL parameters
    const { userId } = req.params;

    // updating user document by setting isBlocked field to false
    const unblockedUser = await userTypeModel.findByIdAndUpdate(
      userId, // id of the user to unblock
      { $set: { isBlocked: false } }, // setting isBlocked flag to false
      { new: true }, // returning updated user document
    );

    // if user does not exist, return not found response
    if (!unblockedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // sending success response with unblocked user details
    res.status(200).json({
      message: "User unblocked successfully", // success message
      payload: unblockedUser, // updated user data
    });
  } catch (err) {
    // sending error response if unblocking fails
    res.status(500).json({
      message: "Error while unblocking user", // error message
      reason: err.message, // detailed error info
    });
  }
});
