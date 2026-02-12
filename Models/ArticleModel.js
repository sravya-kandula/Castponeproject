// importing Schema and model from mongoose to define MongoDB schema and model
import { Schema, model } from "mongoose";

// schema for user comments on articles
const userCommentSchema = new Schema(
  {
    // storing the user id who posted the comment
    user: {
      type: Schema.Types.ObjectId, // MongoDB ObjectId type
      ref: "user", // reference to user collection
      required: true, // user is mandatory for a comment
    },
    // storing the actual comment text
    comment: {
      type: String, // data type of comment
      required: true, // comment is mandatory
    },
  },
  { timestamps: true }, // automatically adds createdAt and updatedAt fields
);

// main schema for articles
const articleSchema = new Schema(
  {
    // storing the author id who created the article
    authorId: {
      type: Schema.Types.ObjectId, // MongoDB ObjectId
      ref: "user", // reference to user collection
      required: [true, "author is required"], // custom error message if missing
    },

    // title of the article
    title: {
      type: String, // title must be a string
      required: [true, "title is required"], // title is mandatory
    },

    // category of the article
    category: {
      type: String, // category must be a string
      required: [true, "category is required"], // category is mandatory
    },

    // main content/body of the article
    content: {
      type: String, // content must be a string
      required: [true, "content is required"], // content is mandatory
    },

    // array of comments made by users on this article
    comments: [userCommentSchema], // embedding userCommentSchema as sub-documents

    // flag to check whether article is active or not
    isArticleActive: {
      type: Boolean, // boolean type
      default: true, // default value set to true
    },
  },
  {
    timestamps: true, // automatically manages createdAt and updatedAt fields
    strict: "throw", // throws error if unknown fields are passed
    versionKey: false, // disables __v field in MongoDB documents
  },
);

// creating and exporting Article model using articleSchema
export const ArticleModel = model("article", articleSchema);
