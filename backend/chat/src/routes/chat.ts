import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
  createNewChat,
  getAllChats,
  getMessagesByChat,
  sendMessage,
  createGroupChat,
  renameGroupChat,
  addToGroupChat,
  removeFromGroupChat,
} from "../controllers/chat.js";
import { upload } from "../middlewares/multer.js";
import { aiCompose, aiSummarize } from "../controllers/ai.js";

const router = express.Router();

router.post("/chat/ai/compose", isAuth, aiCompose);
router.post("/chat/ai/summarize", isAuth, aiSummarize);
router.post("/chat/new", isAuth, createNewChat);
router.get("/chat/all", isAuth, getAllChats);
router.post("/message", isAuth, upload.single("image"), sendMessage);
router.get("/message/:chatId", isAuth, getMessagesByChat);

router.post("/chat/group/new", isAuth, createGroupChat);
router.put("/chat/group/rename", isAuth, renameGroupChat);
router.put("/chat/group/add", isAuth, addToGroupChat);
router.put("/chat/group/remove", isAuth, removeFromGroupChat);

export default router;
