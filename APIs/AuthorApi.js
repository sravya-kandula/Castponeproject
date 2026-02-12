// importing express (aliased as exp)
import exp from "express";

// importing bcrypt for hashing passwords
import bcryptjs from "bcryptjs";

// importing jsonwebtoken for token handling (if needed later)
import jwt from "jsonwebtoken";

// importing user model for database operations on users
import { userTypeModel } from "../Models/UserModel.js";

// importing article model for database operations on articles
import { ArticleModel } from "../Models/ArticleModel.js";

// Importing middleware
import { CheckAuthor } from "../Middleware/CheckAuthor.js";

// creating router instance for author-related routes
export const authorRoute = exp.Router();

// ================== REGISTER AUTHOR ==================
// route to register a new author
authorRoute.post("/users", async (req, res) => {
  try {
    // extracting user data from request body
    let userObj = req.body;

    // Check if already exists
    let existingUser = await userTypeModel.findOne({ email: userObj.email });

    // if user already exists, return error response
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password before saving to database
    let hashedPassword = await bcryptjs.hash(userObj.password, 6);

    // Create new author with role set to AUTHOR
    let newUser = new userTypeModel({
      ...userObj, // spreading user input fields
      password: hashedPassword, // storing hashed password
      role: "AUTHOR", // assigning AUTHOR role
    });

    // saving new author to database
    let savedUser = await newUser.save();

    // sending success response with saved author details
    res.status(201).json({ message: "Author created", payload: savedUser });
  } catch (err) {
    // sending error response if registration fails
    res.status(500).json({
      message: "Error in author registration", // error message
      error: err.message, // detailed error info
    });
  }
});

// ================== CREATE ARTICLE ==================
// Here CheckAuthor will check whether authorId exists and role is AUTHOR
// route to create a new article by an author
authorRoute.post("/articles/", CheckAuthor, async (req, res) => {
  try {
    // extracting article data from request body
    let articleObj = req.body;

    // Create article document using ArticleModel
    let articleDoc = new ArticleModel(articleObj);

    // Save article in DB
    let savedArticle = await articleDoc.save();

    // sending success response with saved article
    res.status(201).json({ message: "Article created", payload: savedArticle });
  } catch (err) {
    // sending error response if article creation fails
    res.status(500).json({
      message: "Error in creating article", // error message
      error: err.message, // detailed error info
    });
  }
});

// ================== READ ARTICLES OF AUTHOR ==================
// route to fetch all articles written by a specific author
authorRoute.get("/articles/:authorId", CheckAuthor, async (req, res) => {
  try {
    // extracting authorId from URL parameters
    let authorId = req.params.authorId;

    // Fetch articles of that author from database and populate author details
    let articles = await ArticleModel.find({ authorId: authorId }).populate(
      "authorId", // reference field to populate
      "firstname email", // fields to include from author document
    );

    // sending success response with list of articles
    res.status(200).json({
      message: "Articles fetched", // success message
      payload: articles, // fetched articles
    });
  } catch (err) {
    // sending error response if fetching articles fails
    res.status(500).json({
      message: "Error in fetching articles", // error message
      error: err.message, // detailed error info
    });
  }
});

// ================== MODIFY THE ARTICLE =====================
// route to update an existing article by article ID and author ID
authorRoute.put(
  "/articles/:articleid/:authorId",
  CheckAuthor, // middleware to validate author access
  async (req, res) => {
    try {
      // extracting article id from URL parameters
      const { articleid } = req.params;

      // extracting updated fields from request body
      const { title, category, content } = req.body;

      // Updating article using _id (MongoDB default primary key)
      const updatedArticle = await ArticleModel.findByIdAndUpdate(
        articleid, // article id to update
        { $set: { title, category, content } }, // fields to update
        { new: true }, // return the updated document
      );

      // if article not found, return not found response
      if (!updatedArticle) {
        return res.status(404).json({ message: "Article not found" });
      }

      // sending success response with updated article
      res.status(200).json({
        message: "Article updated successfully", // success message
        payload: updatedArticle, // updated article data
      });
    } catch (err) {
      // sending error response if update fails
      res.status(500).json({
        message: "Error while updating article", // error message
        reason: err.message, // detailed error info
      });
    }
  },
);

// ====================== DELETE THE ARTICLE =======================
// route to delete an article by article ID and author ID
authorRoute.delete(
  "/articles/:articleid/:authorId",
  CheckAuthor, // middleware to validate author access
  async (req, res) => {
    try {
      // extracting article id from URL parameters
      const { articleid } = req.params;

      // Delete article by ID
      const deletedArticle = await ArticleModel.findByIdAndDelete(articleid);

      // if article not found, return not found response
      if (!deletedArticle) {
        return res.status(404).json({ message: "Article not found" });
      }

      // sending success response with deleted article data
      res.status(200).json({
        message: "Article deleted successfully", // success message
        payload: deletedArticle, // deleted article
      });
    } catch (err) {
      // sending error response if deletion fails
      res.status(500).json({
        message: "Error while deleting article", // error message
        reason: err.message, // detailed error info
      });
    }
  },
);
