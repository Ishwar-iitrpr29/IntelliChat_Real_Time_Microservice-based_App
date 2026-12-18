import amqp from "amqplib";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export interface OtpMailPayload {
  to: string;
  subject: string;
  body: string;
}

export const sendOtpEmail = async ({ to, subject, body }: OtpMailPayload) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, //for aws
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.PASSWORD,
    },
  });

  await transporter.sendMail({
    from: "Chat app",
    to,
    subject,
    text: body,
  });

  console.log(`OTP mail sent to ${to}`);
};

export const startSendOtpConsumer = async () => {
  try {
    const connection = process.env.RABBITMQ_URL
      ? await amqp.connect(process.env.RABBITMQ_URL)
      : await amqp.connect({
          protocol: "amqp",
          hostname: process.env.Rabbitmq_Host,
          port: 5672,
          username: process.env.Rabbitmq_Username,
          password: process.env.Rabbitmq_Password,
        });

    const channel = await connection.createChannel();

    const queueName = "send-otp";

    await channel.assertQueue(queueName, { durable: true });

    console.log("✅ Mail Service consumer started, listening for otp emails");

    channel.consume(queueName, async (msg) => {
      if (msg) {
        try {
          const payload = JSON.parse(msg.content.toString()) as OtpMailPayload;
          await sendOtpEmail(payload);
          channel.ack(msg);
        } catch (error) {
          console.log("Failed to send otp", error);
        }
      }
    });
  } catch (error) {
    console.log("Failed to start rabbitmq consumer", error);
  }
};
