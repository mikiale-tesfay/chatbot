import express from "express";
import { getUser, getUsers, loginUser, logoutUser, registerUser } from "../controllers/userController.js";
import { protect, verifyAdmin } from "../middlewares/authMiddleware.js";

const usersRouter = express.Router();

// routes
usersRouter.post("/register", registerUser);
usersRouter.post("/login", loginUser);
usersRouter.post("/logout", protect, logoutUser);

usersRouter.get("/", verifyAdmin, getUsers);
usersRouter.get("/:userId", verifyAdmin, getUser);

export default usersRouter;
