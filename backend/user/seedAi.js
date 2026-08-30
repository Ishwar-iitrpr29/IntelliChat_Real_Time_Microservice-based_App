import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const URI = process.env.MONGO_URI || 'mongodb+srv://Ishhwarr:Ishwar_123@cluster0.33fxw.mongodb.net/Chatappmicroserviceapp';

async function seedAI() {
  await mongoose.connect(URI);
  const db = mongoose.connection.db;
  
  const aiBotId = new mongoose.Types.ObjectId("000000000000000000000000");
  await db.collection('users').updateOne(
    { _id: aiBotId },
    { 
      $set: { 
        name: "🤖 AI Assistant", 
        email: "ai@assistant.bot", 
        publicKey: "none", 
        createdAt: new Date(),
        updatedAt: new Date()
      } 
    },
    { upsert: true }
  );
  
  console.log("AI Assistant Seeded with ID 000000000000000000000000");
  await mongoose.disconnect();
}
seedAI().catch(console.error);
