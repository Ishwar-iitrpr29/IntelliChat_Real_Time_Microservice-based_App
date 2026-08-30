import { AuthenticatedRequest } from "../middlewares/isAuth.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const aiCompose = async (req: AuthenticatedRequest, res: any) => {
  const { text, tone } = req.body;

  if (!text) {
    res.status(400).json({ message: "Text is required" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ message: "GEMINI_API_KEY is missing" });
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    let prompt = "";
    if (tone === "Professional") {
      prompt = `Rewrite the following message to sound highly professional, polite, and clear for a workplace setting. Keep it concise. Return ONLY the rewritten text without quotes or explanations.\n\nOriginal: ${text}`;
    } else if (tone === "Casual") {
      prompt = `Rewrite the following message to sound friendly, casual, and relaxed, as if texting a close friend. Return ONLY the rewritten text without quotes or explanations.\n\nOriginal: ${text}`;
    } else if (tone === "Fix Grammar") {
      prompt = `Fix any grammar, spelling, or punctuation mistakes in the following message. If it's already perfect, return the original text. Return ONLY the rewritten text without quotes or explanations.\n\nOriginal: ${text}`;
    } else if (tone === "Shorten") {
      prompt = `Shorten the following message while keeping the core meaning. Return ONLY the rewritten text without quotes or explanations.\n\nOriginal: ${text}`;
    } else if (tone === "Custom") {
      const { customPrompt } = req.body;
      prompt = `Apply the following instructions to rewrite the user's message. Return ONLY the rewritten text without quotes or explanations.\n\nInstructions: ${customPrompt}\n\nOriginal: ${text}`;
    } else {
      res.status(400).json({ message: "Invalid tone" });
      return;
    }

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rewrittenText = response.text().trim();

    res.status(200).json({ rewrittenText });
  } catch (error) {
    console.error("AI Compose Error:", error);
    res.status(500).json({ message: "Failed to generate AI response" });
  }
};

import { Chat } from "../models/Chat.js";
import { Messages } from "../models/Messages.js";
import { getRecieverSocketId, io } from "../config/socket.js";

export const generateAiResponse = async (chatId: string, userMessage: string, userId: string) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing for AI bot");
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are a helpful AI assistant inside a chat application. Respond to the following message directly, concisely, and helpfully:\n\nUser: ${userMessage}\n\nAI:`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const aiText = response.text().trim();
    
    const aiBotId = "000000000000000000000000";
    
    // Save message
    const message = new Messages({
      chatId,
      sender: aiBotId,
      text: aiText,
      messageType: "text",
      seen: false, // The human user will see it when they open it
    });
    const savedMessage = await message.save();

    await Chat.findByIdAndUpdate(
      chatId,
      {
        latestMessage: {
          text: aiText,
          sender: aiBotId,
        },
        updatedAt: new Date(),
      }
    );

    // Emit back to room and user
    io.to(chatId).emit("newMessage", savedMessage);
    
    const userSocketId = getRecieverSocketId(userId.toString());
    if (userSocketId) {
      io.to(userSocketId).emit("newMessage", savedMessage);
    }
  } catch (error) {
    console.error("Failed to generate AI reply:", error);
  }
};

export const aiSummarize = async (req: AuthenticatedRequest, res: any) => {
  const { transcript } = req.body;

  if (!transcript) {
    res.status(400).json({ message: "Transcript is required" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ message: "GEMINI_API_KEY is missing" });
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Summarize the following chat conversation concisely. Highlight any key takeaways, decisions, or action items. If the chat is too short, just give a one-sentence summary.\n\nChat Transcript:\n${transcript}\n\nSummary:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text().trim();

    res.status(200).json({ summary });
  } catch (error) {
    console.error("AI Summarize Error:", error);
    res.status(500).json({ message: "Failed to generate summary" });
  }
};
