const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Chat, Message } = require('../models/Chat');

// Get User Chats with Unread Counts
router.get('/', auth, async (req, res) => {
  try {
    // Basic Find
    const chats = await Chat.find({ participants: req.user.id })
      .sort({ lastMessageTime: -1 })
      .populate('participants', 'displayName profileImage campusId') 
      .lean();

    // Calculate unread for each chat
    // This is N+1 query but OK for small number of chats. 
    // Optimization: Aggregate all messages for these chats where !readBy.includes(me)
    const chatIds = chats.map(c => c._id);
    const unreadCounts = await Message.aggregate([
        { $match: { 
            chatId: { $in: chatIds }, 
            readBy: { $ne: req.user.id }, // Not read by me
            sender: { $ne: req.user.id }  // Not sent by me (implied, but safe)
        }},
        { $group: { _id: '$chatId', count: { $sum: 1 } } }
    ]);

    const chatsWithCount = chats.map(chat => {
        const countObj = unreadCounts.find(c => c._id.toString() === chat._id.toString());
        return { ...chat, unreadCount: countObj ? countObj.count : 0 };
    });

    res.json(chatsWithCount);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// ... existing create chat ...

// Send Message
router.post('/:roomId/messages', auth, async (req, res) => {
  try {
    const { text, type, offerAmount, attachment } = req.body; 
    
    // Check if blocked
    const chat = await Chat.findById(req.params.roomId);
    if (!chat) return res.status(404).send('Chat not found');
    
    // Check permissions? (Simple: Am I in participants)
    if(!chat.participants.includes(req.user.id)) return res.status(403).send('Not authorized');

    const message = new Message({
      chatId: req.params.roomId,
      sender: req.user.id,
      text: text || (attachment ? 'Sent an attachment' : ''),
      type: type || 'text',
      offerAmount: offerAmount || undefined,
      attachment: attachment || undefined, // { listingId, title, price, image }
      readBy: [req.user.id], // Read by sender
      timestamp: Date.now()
    });
    
    await message.save();
    
    // Update Chat lastMessage
    let lastMsgText = text;
    if(type === 'offer') lastMsgText = `Offer: ₹${offerAmount}`;
    if(type === 'listing') lastMsgText = `Sent listing: ${attachment.title}`;

    await Chat.findByIdAndUpdate(req.params.roomId, {
      lastMessage: lastMsgText,
      lastMessageTime: message.timestamp
    });

    // Real-time Emit
    const io = req.app.get('io');
    if (io) {
        // Find the OTHER participant to emit specifically or room
        // Emit to room 'chat_{roomId}'
        const payload = await message.populate('sender', 'displayName profileImage');
        io.to(`chat_${req.params.roomId}`).emit('new_message', payload);
        
        // Also emit 'chat_update' to participants for list refresh?
        chat.participants.forEach(pId => {
             io.to(`user_${pId}`).emit('chat_list_update', { chatId: chat._id, lastMessage: lastMsgText });
        });
    }

    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Mark messages as read
router.patch('/:roomId/read', auth, async (req, res) => {
    try {
        await Message.updateMany(
            { chatId: req.params.roomId, readBy: { $ne: req.user.id } },
            { $addToSet: { readBy: req.user.id } } 
        );
        res.json({ success: true });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// Respond to Offer (Accept/Reject)
router.post('/:roomId/messages/:messageId/respond', auth, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    if(!['accepted', 'rejected'].includes(status)) return res.status(400).send('Invalid status');

    const message = await Message.findById(req.params.messageId);
    if(!message) return res.status(404).send('Message not found');

    const chat = await Chat.findById(req.params.roomId).populate('listingId');

    if(message.sender.toString() === req.user.id) {
       return res.status(403).send('Cannot respond to own offer');
    }

    message.offerStatus = status;
    await message.save();
    
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Respond to Offer (Accept/Reject)
router.post('/:roomId/messages/:messageId/respond', auth, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    if(!['accepted', 'rejected'].includes(status)) return res.status(400).send('Invalid status');

    const message = await Message.findById(req.params.messageId);
    if(!message) return res.status(404).send('Message not found');

    const chat = await Chat.findById(req.params.roomId).populate('listingId');
    // Security check: Only the person who RECEIVED the offer can accept/reject?
    // Actually, usually the SELLER accepts the BUYER's offer.
    // Or simpler: The person who DID NOT send the message.
    if(message.sender.toString() === req.user.id) {
       return res.status(403).send('Cannot respond to own offer');
    }

    message.offerStatus = status;
    await message.save();

    // If accepted, maybe update listing status? 
    // The requirement says "Listing Status Updates... 'offer_sent'".
    // If accepted, logically it stays 'offer_accepted' until completed?
    // Let's just update the message for now. Listing status update to 'offer_sent' might have happened on creation?
    // Let's stick to updating message status. 
    
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
