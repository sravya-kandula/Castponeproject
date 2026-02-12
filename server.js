// importing express framework to create server and APIs
import express from "express";

// importing connect method from mongoose to connect with MongoDB
import { connect } from "mongoose";

// importing config from dotenv to load environment variables from .env file
import { config } from "dotenv";

// importing user routes
import { userRoute } from "./APIs/UserApi.js";

// importing author routes
import { authorRoute } from "./APIs/AuthorApi.js";

// importing admin routes
import { adminRoute } from "./APIs/AdminApi.js";

// importing cookie-parser middleware to read cookies from requests
import cookieParser from "cookie-parser";

// importing common routes (login, logout, change password, etc.)
import { commonRoute } from "./APIs/CommonApi.js";

// loading environment variables into process.env
config();

// creating express application instance
const app = express();

// middleware to parse incoming JSON request bodies
app.use(express.json());

// middleware to parse cookies from incoming requests
app.use(cookieParser());

// test route to check whether server is running
app.get("/", (req, res) => {
  res.send("Server Running Successfully"); // sending simple response
});

// ======================= ROUTE MIDDLEWARES =======================

// attaching user-related APIs under /user-api path
app.use("/user-api", userRoute);

// attaching admin-related APIs under /admin-api path
app.use("/admin-api", adminRoute);

// attaching author-related APIs under /author-api path
app.use("/author-api", authorRoute);

// attaching common APIs like login, logout, change-password under /common-api
app.use("/common-api", commonRoute);

// attaching admin routes again (duplicate route mounting)
app.use("/admin-api", adminRoute);

// ======================= DATABASE CONNECTION =======================

// function to connect to MongoDB and start the server
const connectDB = async () => {
  try {
    // connecting to MongoDB using URL from .env file
    await connect(process.env.DB_URL);

    // logging successful DB connection
    console.log("DB Connection Successful");

    // starting server on port from .env file
    app.listen(process.env.PORT, () =>
      console.log(`Server started on port ${process.env.PORT}`),
    );
  } catch (err) {
    // logging error if DB connection fails
    console.log("Error in the connection", err);
  }
};

// calling the DB connection function
connectDB();

// ======================= INVALID PATH HANDLER =======================

// middleware to handle invalid routes (when no route matches)
app.use((req, res, next) => {
  console.log(req.url); // logging invalid URL
  res.json({ Message: `${req.url}  is Invalid path` }); // sending invalid path response
});

// ======================= ERROR HANDLING MIDDLEWARE =======================

// centralized error handling middleware
app.use((err, req, res, next) => {
  console.log("err:", err); // logging error to console
  res.status(err.status || 500).json({
    message: "error", // generic error message
    reason: err.message, // sending actual error message
  });
});
