import express from "express";
import dotenv from "dotenv";
import { sendOtpEmail, startSendOtpConsumer } from "./consumer.js";

dotenv.config();

startSendOtpConsumer();

const app = express();
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({ status: "ok", service: "mail" });
});

app.post("/send-otp", async (req, res) => {
  try {
    const { to, subject, body } = req.body;
    if (!to || !subject || !body) {
      res.status(400).json({ message: "to, subject, and body are required" });
      return;
    }
    await sendOtpEmail({ to, subject, body });
    res.status(200).json({ message: "OTP mail sent" });
  } catch (error) {
    console.log("Failed to send otp via HTTP", error);
    res.status(500).json({ message: "Failed to send OTP email" });
  }
});

const port = process.env.PORT || 5001;

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
