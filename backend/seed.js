// seed.js
import mongoose from "mongoose";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { muKnowledgeBase } from "./data/generalmuoverview.js"; // Import our new data

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const EMBEDDING_MODEL = "gemini-embedding-001";

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to DB");

    const db = mongoose.connection.db;

    // Clear old data so we don't duplicate it every time we run this
    await db.collection("mudocs").deleteMany({});
    console.log("🗑️ Cleared old documents");

    console.log(`⏳ Processing ${muKnowledgeBase.length} facts...`);

    // Loop through each fact in our array
    for (const item of muKnowledgeBase) {
      const res = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: item.text,
      });

      const embedding = res.embeddings?.[0]?.values || res.embedding?.values;
      if (!embedding) throw new Error("Could not generate embedding");

      await db.collection("mudocs").insertOne({
        text: item.text,
        source: item.source,
        embedding: embedding,
      });

      console.log(`  -> Saved: "${item.text.substring(0, 30)}..."`);
    }

    console.log("🎉 Successfully saved all MU data into mudocs!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

seed();
