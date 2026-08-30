import axios from "axios";
import TryCatch from "../config/TryCatch.js";
import { AuthenticatedRequest } from "../middlewares/isAuth.js";
import { Chat } from "../models/Chat.js";
import { Messages } from "../models/Messages.js";
import { getRecieverSocketId, io } from "../config/socket.js";

export const createNewChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { otherUserId } = req.body;

    if (!otherUserId) {
      res.status(400).json({
        message: "Other userid is required",
      });
      return;
    }

    const existingChat = await Chat.findOne({
      users: { $all: [userId, otherUserId], $size: 2 },
    });

    if (existingChat) {
      res.json({
        message: "Chat already exitst",
        chatId: existingChat._id,
      });
      return;
    }

    const newChat = await Chat.create({
      users: [userId, otherUserId],
    });

    res.status(201).json({
      message: "New Chat created",
      chatId: newChat._id,
    });
  }
);

export const getAllChats = TryCatch(async (req: AuthenticatedRequest, res) => {
  const userId = req.user?._id;
  if (!userId) {
    res.status(400).json({
      message: " UserId missing",
    });
    return;
  }

  const chats = await Chat.find({ users: userId }).sort({ updatedAt: -1 });

  const chatWithUserData = await Promise.all(
    chats.map(async (chat) => {
      const unseenCount = await Messages.countDocuments({
        chatId: chat._id,
        sender: { $ne: userId },
        seen: false,
      });

      if (chat.isGroupChat) {
        return {
          user: { _id: chat._id, name: chat.chatName, isGroupChat: true },
          chat: {
            ...chat.toObject(),
            latestMessage: chat.latestMessage || null,
            unseenCount,
          },
        };
      }

      const otherUserId = chat.users.find((id) => id !== userId);

      try {
        const { data } = await axios.get(
          `${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`
        );

        return {
          user: data,
          chat: {
            ...chat.toObject(),
            latestMessage: chat.latestMessage || null,
            unseenCount,
          },
        };
      } catch (error) {
        console.log(error);
        return {
          user: { _id: otherUserId, name: "Unknown User" },
          chat: {
            ...chat.toObject(),
            latestMessage: chat.latestMessage || null,
            unseenCount,
          },
        };
      }
    })
  );

  res.json({
    chats: chatWithUserData,
  });
});

export const sendMessage = TryCatch(async (req: AuthenticatedRequest, res) => {
  const senderId = req.user?._id;
  const { chatId, text } = req.body;
  const imageFile = req.file;

  if (!senderId) {
    res.status(401).json({
      message: "unauthorized",
    });
    return;
  }
  if (!chatId) {
    res.status(400).json({
      message: "ChatId Required",
    });
    return;
  }

  if (!text && !imageFile) {
    res.status(400).json({
      message: "Either text or image is required",
    });
    return;
  }

  const chat = await Chat.findById(chatId);

  if (!chat) {
    res.status(404).json({
      message: "Chat not found",
    });
    return;
  }

  const isUserInChat = chat.users.some(
    (userId) => userId.toString() === senderId.toString()
  );

  if (!isUserInChat) {
    res.status(403).json({
      message: "You are not a participant of this chat",
    });
    return;
  }

  const otherUserIds = chat.users.filter(
    (userId) => userId.toString() !== senderId.toString()
  );

  if (otherUserIds.length === 0) {
    res.status(401).json({
      message: "No other user",
    });
    return;
  }

  //socket setup
  let isReceiverInChatRoom = false;
  if (!chat.isGroupChat) {
    const receiverSocketId = getRecieverSocketId(otherUserIds[0].toString());
    if (receiverSocketId) {
      const receiverSocket = io.sockets.sockets.get(receiverSocketId);
      if (receiverSocket && receiverSocket.rooms.has(chatId)) {
        isReceiverInChatRoom = true;
      }
    }
  }

  let messageData: any = {
    chatId: chatId,
    sender: senderId,
    seen: isReceiverInChatRoom,
    seenAt: isReceiverInChatRoom ? new Date() : undefined,
  };

  if (imageFile) {
    messageData.image = {
      url: imageFile.path,
      publicId: imageFile.filename,
    };
    messageData.messageType = "image";
    messageData.text = text || "";
  } else {
    messageData.text = text;
    messageData.messageType = "text";
  }

  const message = new Messages(messageData);

  const savedMessage = await message.save();

  const latestMessageText = imageFile ? "📷 Image" : text;

  await Chat.findByIdAndUpdate(
    chatId,
    {
      latestMessage: {
        text: latestMessageText,
        sender: senderId,
      },
      updatedAt: new Date(),
    },
    { new: true }
  );

  //emit to sockets
  io.to(chatId).emit("newMessage", savedMessage);

  otherUserIds.forEach((id) => {
    const receiverSocketId = getRecieverSocketId(id.toString());
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", savedMessage);
    }
  });

  const senderSocketId = getRecieverSocketId(senderId.toString());
  if (senderSocketId) {
    io.to(senderSocketId).emit("newMessage", savedMessage);
  }

  if (isReceiverInChatRoom && senderSocketId && !chat.isGroupChat) {
    io.to(senderSocketId).emit("messagesSeen", {
      chatId: chatId,
      seenBy: otherUserIds[0],
      messageIds: [savedMessage._id],
    });
  }

  // Trigger AI Response if the other user is the AI Assistant
  if (otherUserIds.some(id => id.toString() === "000000000000000000000000") && text) {
    import('./ai.js').then(({ generateAiResponse }) => {
      generateAiResponse(chatId.toString(), text, senderId.toString());
    }).catch(console.error);
  }

  res.status(201).json({
    message: savedMessage,
    sender: senderId,
  });
});

export const getMessagesByChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { chatId } = req.params;

    if (!userId) {
      res.status(401).json({
        message: "Unauthorized",
      });
      return;
    }

    if (!chatId) {
      res.status(400).json({
        message: "ChatId Required",
      });
      return;
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      res.status(404).json({
        message: "Chat not found",
      });
      return;
    }

    const isUserInChat = chat.users.some(
      (userId) => userId.toString() === userId.toString()
    );

    if (!isUserInChat) {
      res.status(403).json({
        message: "You are not a participant of this chat",
      });
      return;
    }

    const messagesToMarkSeen = await Messages.find({
      chatId: chatId,
      sender: { $ne: userId },
      seen: false,
    });

    await Messages.updateMany(
      {
        chatId: chatId,
        sender: { $ne: userId },
        seen: false,
      },
      {
        seen: true,
        seenAt: new Date(),
      }
    );

    const messages = await Messages.find({ chatId }).sort({ createdAt: 1 });

    if (chat.isGroupChat) {
      if (messagesToMarkSeen.length > 0) {
        // For groups, emit seen status to all other users
        const otherUserIds = chat.users.filter((id) => id !== userId);
        otherUserIds.forEach((id) => {
          const otherUserSocketId = getRecieverSocketId(id.toString());
          if (otherUserSocketId) {
            io.to(otherUserSocketId).emit("messagesSeen", {
              chatId: chatId,
              seenBy: userId,
              messageIds: messagesToMarkSeen.map((msg) => msg._id),
            });
          }
        });
      }
      res.json({
        messages,
        user: { _id: chat._id, name: chat.chatName, isGroupChat: true },
      });
      return;
    }

    const otherUserId = chat.users.find((id) => id !== userId);

    try {
      const { data } = await axios.get(
        `${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`
      );

      if (!otherUserId) {
        res.status(400).json({
          message: "No other user",
        });
        return;
      }

      //socket work
      if (messagesToMarkSeen.length > 0) {
        const otherUserSocketId = getRecieverSocketId(otherUserId.toString());
        if (otherUserSocketId) {
          io.to(otherUserSocketId).emit("messagesSeen", {
            chatId: chatId,
            seenBy: userId,
            messageIds: messagesToMarkSeen.map((msg) => msg._id),
          });
        }
      }

      res.json({
        messages,
        user: data,
      });
    } catch (error) {
      console.log(error);
      res.json({
        messages,
        user: { _id: otherUserId, name: "Unknown User" },
      });
    }
  }
);

export const createGroupChat = TryCatch(async (req: AuthenticatedRequest, res) => {
  const userId = req.user?._id;
  const { chatName, users } = req.body;

  if (!userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!chatName || !users || users.length === 0) {
    res.status(400).json({ message: "Chat name and at least one other user are required" });
    return;
  }

  const allUsers = [userId.toString(), ...users];

  const newChat = await Chat.create({
    isGroupChat: true,
    chatName,
    groupAdmin: userId.toString(),
    users: allUsers,
  });

  res.status(201).json({
    message: "Group Chat created",
    chat: newChat,
  });
});

export const renameGroupChat = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { chatId, chatName } = req.body;

  if (!chatId || !chatName) {
    res.status(400).json({ message: "ChatId and new chat name required" });
    return;
  }

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { chatName },
    { new: true }
  );

  if (!updatedChat) {
    res.status(404).json({ message: "Chat not found" });
    return;
  }

  res.json({ message: "Group renamed", chat: updatedChat });
});

export const addToGroupChat = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { chatId, userId } = req.body;

  if (!chatId || !userId) {
    res.status(400).json({ message: "ChatId and UserId required" });
    return;
  }

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $addToSet: { users: userId } },
    { new: true }
  );

  if (!updatedChat) {
    res.status(404).json({ message: "Chat not found" });
    return;
  }

  res.json({ message: "User added to group", chat: updatedChat });
});

export const removeFromGroupChat = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { chatId, userId } = req.body;

  if (!chatId || !userId) {
    res.status(400).json({ message: "ChatId and UserId required" });
    return;
  }

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $pull: { users: userId } },
    { new: true }
  );

  if (!updatedChat) {
    res.status(404).json({ message: "Chat not found" });
    return;
  }

  res.json({ message: "User removed from group", chat: updatedChat });
});
