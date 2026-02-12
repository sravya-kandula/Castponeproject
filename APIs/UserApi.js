// importing express framework
import express from "express";

// importing register and authenticate services from AuthService
import { register, authenticate } from "../Services/AuthService.js";

// importing user model
import { userTypeModel } from "../Models/UserModel.js";

// importing article model
import { ArticleModel } from "../Models/ArticleModel.js";

// creating a router instance for user-related routes
export const userRoute = express.Router();

// ================= REGISTER ==================================================
// the user will register
userRoute.post("/register", async (req, res) => {
  try {
    // extracting user data sent from client request body
    let userObj = req.body;

    // calling register service by spreading user data and adding USER role
    const newUserObj = await register({ ...userObj, role: "USER" });

    // sending success response with created user data
    res.status(201).json({ message: "User created", payload: newUserObj });
  } catch (err) {
    // sending error response if registration fails
    res.status(500).json({ message: "Error", reason: err.message });
  }
});

// ================= READ ARTICLES OF AUTHOR ====================================
// route to get all articles written by a particular author
userRoute.get("/articles/:authorId", async (req, res) => {
  try {
    // extracting authorId from URL parameters
    let authorId = req.params.authorId;

    // checking whether the author exists in database
    let author = await userTypeModel.findById(authorId);

    // validating that the user exists and has AUTHOR role
    if (!author || author.role !== "AUTHOR") {
      return res.status(400).json({ message: "Invalid author" });
    }

    // fetching articles written by that author and populating author details
    let articles = await ArticleModel.find({ authorId: authorId }).populate(
      "authorId", // field to populate
      "firstName email", // fields to return from populated document
    );

    // sending success response with fetched articles
    res.status(200).json({ message: "Articles fetched", payload: articles });
  } catch (err) {
    // sending error response if fetching articles fails
    res.status(500).json({
      message: "Error in fetching articles", // error message
      reason: err.message, // detailed error reason
    });
  }
});

// ================= ADD COMMENT =================
// route to add a comment to a particular article
userRoute.put("/comment/:articleId", async (req, res) => {
  try {
    // getting the articleId from URL parameters
    let articleId = req.params.articleId;

    // destructuring comment and userId from request body
    let { comment, userId } = req.body;

    // checking whether the article exists in the database
    let article = await ArticleModel.findById(articleId);

    // if article does not exist, return 404 response
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    // pushing new comment object into comments array of the article
    article.comments.push({
      userId, // user who commented
      comment, // comment text
      date: new Date(), // current date and time
    });

    // saving the updated article with new comment
    await article.save();

    // sending success response with updated article
    res.status(200).json({ message: "Comment added", payload: article });
  } catch (err) {
    // sending error response if adding comment fails
    res.status(500).json({ message: "Error", reason: err.message });
  }
});
