// Importing User Model to check whether the author exists in database
import { userTypeModel } from "../Models/UserModel.js";

// Middleware to verify the author before allowing access to protected routes
export const CheckAuthor = async (req, res, next) => {
  try {
    // Getting authorId either from URL params or from request body
    // Example:
    // URL: /articles/:articleId/:authorId  --> req.params.authorId
    // OR body: { authorId: "..." }         --> req.body.authorId
    const authorId = req.params.authorId || req.body.authorId;

    // If authorId is not provided, return error response
    if (!authorId) {
      return res.status(400).json({ message: "authorId is required" });
    }

    // Searching the author in database using authorId
    const author = await userTypeModel.findById(authorId);

    // If author not found, return unauthorized error
    if (!author) {
      return res.status(401).json({ message: "Invalid author" });
    }

    // If the user exists but role is not AUTHOR, block access
    if (author.role !== "AUTHOR") {
      return res.status(403).json({
        message: "Access denied. Not an author.",
      });
    }

    // Storing author object inside request for future use in controllers/routes
    // So in next function we can access req.author
    req.author = author;

    // If everything is valid, move to next middleware or route handler
    next();
  } catch (err) {
    // If any server error occurs, return internal server error
    return res.status(500).json({
      message: "Error in CheckAuthor middleware",
      reason: err.message,
    });
  }
};
