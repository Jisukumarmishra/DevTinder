const express = require("express");

const chatRouter = express.Router();
const {userAuth} = require("../middlewares/auth");
const {Chat} =  require("../models/chat");

chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
 

 const { targetUserId } = req.params;
 const userId = req.user._id;
 try {
  const { targetUserId } = req.params;
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = page * limit;
  let chat = await Chat.findOne(
    { participants: { $all: [userId, targetUserId]} },
    { messages: { $slice: [-skip, limit] } }
  ).populate({
    path: "messages.senderId",
    select: "firstName lastName"
  });
  if(!chat) {
    chat = new Chat({
      participants: [userId, targetUserId],
      messages: [],
    });
    await chat.save();
  }
  res.json({
      messages: chat.messages,
      hasMore: chat.messages.length === limit,
    });
  // res.json(chat);
 } catch (error) {

  console.error(error);
  res.status(500).json({ error: "Internal server error" });
 }
})

module.exports = chatRouter ;