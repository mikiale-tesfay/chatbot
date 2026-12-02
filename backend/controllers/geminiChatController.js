import Chat from "../models/chatModel.js";
import { GoogleGenAI } from "@google/genai";
import mongoose from "mongoose";

// Initialize the Google Gen AI client.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = "gemini-2.5-flash";
const EMBEDDING_MODEL = "gemini-embedding-001";

// Embed query text using @google/genai
async function embedText(text) {
  const res = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: text,
  });
  // Safely handle both possible SDK response shapes
  const vector = res.embeddings?.[0]?.values || res.embedding?.values;
  if (!vector) throw new Error("Failed to get embedding vector from Gemini");
  return vector;
}

// MongoDB Atlas Vector Search
async function searchVectorIndex(queryVector, topK = 4) {
  const collection = mongoose.connection.collection("mudocs");

  const results = await collection
    .aggregate([
      {
        $vectorSearch: {
          index: "vector_index", // Matches the index you just created
          path: "embedding",
          queryVector: queryVector,
          numCandidates: 100,
          limit: topK,
        },
      },
      {
        $project: {
          _id: 0,
          source: 1,
          text: 1,
          score: { $meta: "vectorSearchScore" },
        },
      },
    ])
    .toArray();

  return results;
}

// Retrieve context
async function retrieveMuContext(query, topK = 4) {
  try {
    const queryVector = await embedText(query);
    return await searchVectorIndex(queryVector, topK);
  } catch (error) {
    console.error("Vector Search Error:", error);
    return []; // Return empty if search fails, so the chat doesn't crash
  }
}

// Send message and get response
export const sendMessage = async (req, res) => {
  try {
    const { message, chatId } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message content is required" });
    }

    let chat;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, user: req.user._id });
      if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
      }
    } else {
      chat = new Chat({ user: req.user._id, messages: [] });
    }

    // Append the new user message to database history
    chat.messages.push({
      role: "user",
      content: message,
      timestamp: new Date(),
    });

    // Format into the structure Gemini's SDK expects
    const formattedContents = chat.messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    // Fetch context from database
    const retrievedDocs = await retrieveMuContext(message, 4);
    const contextBlock = retrievedDocs.length
      ? retrievedDocs.map((doc, i) => `[Source ${i + 1}: ${doc.source || "MU Info"}]\n${doc.text}`).join("\n\n---\n\n")
      : "No matching official documents found in the knowledge base.";

    // Gemini 2.5 SDK expects system instruction as just parts (no role: "system")
    const systemInstruction = {
      parts: [
        {
          text: `You are the official AI assistant for Mekelle University, Arid Campus.
Answer using ONLY the provided MU Context below when stating policies, procedures, contacts, or schedules.
If the answer is not in the context, clearly say you do not have that official information and direct the user to the appropriate MU office.
Cite the source name when using context facts.

MU Context:
${contextBlock}`,
        },
      ],
    };

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: formattedContents,
      config: {
        temperature: 0.3,
        maxOutputTokens: 2000,
        systemInstruction: systemInstruction, // FIXED format
      },
    });

    const botResponse = response.text || "I'm not sure how to respond to that.";

    // Append the bot response to database history
    chat.messages.push({
      role: "assistant",
      content: botResponse,
      timestamp: new Date(),
    });

    await chat.save();

    res.json({
      chatId: chat._id,
      response: botResponse,
      messages: chat.messages,
    });
  } catch (error) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get chat history
export const getChatHistory = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ chats });
  } catch (error) {
    res.status(500).json({ error: "Error fetching chat history" });
  }
};

// Get single chat
export const getChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }
    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: "Error fetching chat" });
  }
};

// Delete chat
export const deleteChat = async (req, res) => {
  try {
    await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: "Chat deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting chat" });
  }
};
