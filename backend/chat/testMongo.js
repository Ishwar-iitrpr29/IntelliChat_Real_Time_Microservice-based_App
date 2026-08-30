import mongoose from 'mongoose';

const URI = 'mongodb+srv://Ishhwarr:Ishwar_123@cluster0.33fxw.mongodb.net/Chatappmicroserviceapp';

async function check() {
  await mongoose.connect(URI);
  const db = mongoose.connection.db;
  const msgs = await db.collection('messages').find().sort({createdAt: -1}).limit(5).toArray();
  console.log("LATEST 5 MESSAGES IN MONGODB:");
  console.log(JSON.stringify(msgs, null, 2));
  
  const count = await db.collection('messages').countDocuments();
  console.log("TOTAL MESSAGES:", count);
  
  await mongoose.disconnect();
}
check().catch(console.error);
