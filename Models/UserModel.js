// importing Schema and model from mongoose to define MongoDB schemas and models
import { Schema, model } from "mongoose";

// defining schema for user collection
const userSchema = new Schema(
  {
    // storing user's first name
    firstName: {
      type: String, // firstName should be a string
      required: [true, "First name is required"], // first name is mandatory
    },

    // storing user's last name (optional field)
    lastName: {
      type: String, // lastName should be a string
    },

    // storing user's email address
    email: {
      type: String, // email should be a string
      required: [true, "Email is required"], // email is mandatory
      unique: [true, "Email already existed"], // email must be unique in DB
    },

    // storing user's hashed password
    password: {
      type: String, // password should be a string
      required: [true, "Password is required"], // password is mandatory
    },

    // storing user's profile image URL
    profileImageUrl: {
      type: String, // URL of profile image
    },

    // storing user's role in the system
    role: {
      type: String, // role should be a string
      enum: ["AUTHOR", "USER", "ADMIN"], // allowed roles
      required: [true, "{VALUE} is an invalid role"], // role is mandatory
    },

    // flag to check whether user account is active or not
    isActive: {
      type: Boolean, // boolean type
      default: true, // default value is true
    },

    // flag to check whether user is blocked by admin
    isBlocked: {
      type: Boolean, // boolean type
      default: false, // default value is false
    },
  },
  {
    strict: "throw", // throws error if unknown fields are passed
    timestamps: true, // automatically adds createdAt and updatedAt fields
    versionKey: false, // disables __v field in MongoDB documents
  },
);

// creating and exporting user model using userSchema
export const userTypeModel = model("user", userSchema);
