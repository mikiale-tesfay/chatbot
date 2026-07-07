import express from "express";
const router = express.Router();
import { sendMessage, getChatHistory, getChat, deleteChat } from "../controllers/geminiChatController.js";
import { protect } from "../middlewares/authMiddleware.js";

const chatRouter = express.Router();

chatRouter.post("/message", protect, sendMessage);
chatRouter.get("/history", protect, getChatHistory);
chatRouter.get("/:id", protect, getChat);
chatRouter.delete("/:id", deleteChat);

export default chatRouter;
