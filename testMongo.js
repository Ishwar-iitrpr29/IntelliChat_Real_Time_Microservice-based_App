import mongoose from 'mongoose';

const URI = 'mongodb+srv://Ishhwarr:Ishwar_123@cluster0.33fxw.mongodb.net/Chatappmicroserviceapp';

async function check() {
  await mongoose.connect(URI);
  const db = mongoose.connection.db;
  const msgs = await db.collection('messages').find().sort({createdAt: -1}).limit(5).toArray();
  console.log("LATEST MESSAGES:", msgs);
  
  const users = await db.collection('users').find().sort({createdAt: -1}).limit(2).toArray();
  console.log("USERS:", users);
  
  await mongoose.disconnect();
}
check().catch(console.error);
