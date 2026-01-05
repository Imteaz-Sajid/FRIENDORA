let ioInstance = null;
const Message = require('../models/Message');
// Group chat support removed
const userSocketMap = new Map(); // userId -> Set of socketIds

const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    // Expect the client to emit 'register' with their userId after connecting
    socket.on('register', (userId) => {
      try {
        if (!userId) return;
        const set = userSocketMap.get(userId) || new Set();
        set.add(socket.id);
        userSocketMap.set(userId, set);
        socket.userId = userId;
      } catch (e) {
        console.error('Error registering socket for user:', e);
      }
    });

    socket.on('disconnect', () => {
      try {
        const userId = socket.userId;
        if (userId) {
          const set = userSocketMap.get(userId);
          if (set) {
            set.delete(socket.id);
            if (set.size === 0) userSocketMap.delete(userId);
            else userSocketMap.set(userId, set);
          }
        }
      } catch (e) {
        console.error('Error on socket disconnect cleanup:', e);
      }
    });

    // Private messaging: expect payload { toUserId, fromUserId, message, timestamp }
    socket.on('private_message', async (payload) => {
      try {
        if (!payload || !payload.toUserId || !payload.message) return;
        const out = {
          fromUserId: payload.fromUserId || socket.userId,
          toUserId: payload.toUserId,
          message: payload.message,
          timestamp: payload.timestamp ? new Date(payload.timestamp) : new Date()
        };

        // Persist message and get the saved document (so we have _id and reactions)
        let saved = null;
        try {
          saved = await Message.create({ fromUserId: out.fromUserId, toUserId: out.toUserId, message: out.message, timestamp: out.timestamp });
        } catch (e) {
          console.error('Failed to save message', e);
        }

        const emitPayload = saved ? { ...saved.toObject() } : out;

        // Emit to recipient's sockets
        const recipientIds = getSocketIdsForUser(String(out.toUserId));
        recipientIds.forEach((sid) => io.to(sid).emit('private_message', emitPayload));

        // Also echo back to sender sockets (so sender sees the message on all tabs)
        const senderIds = getSocketIdsForUser(String(out.fromUserId));
        senderIds.forEach((sid) => io.to(sid).emit('private_message', emitPayload));
      } catch (e) {
        console.error('Error handling private_message:', e);
      }
    });

    // Message reaction: toggle reaction on a message and broadcast update
    // payload: { messageId, userId, type }
    socket.on('message_reaction', async (payload) => {
      try {
        if (!payload || !payload.messageId || !payload.userId || !payload.type) return;
        const { messageId, userId, type } = payload;
        const msg = await Message.findById(messageId);
        if (!msg) return;

        // Check if user already reacted with same type
        const existingIndex = msg.reactions.findIndex(r => String(r.userId) === String(userId) && r.type === type);
        if (existingIndex >= 0) {
          // remove reaction (toggle off)
          msg.reactions.splice(existingIndex, 1);
        } else {
          // add reaction
          msg.reactions.push({ userId, type });
        }

        await msg.save();

        const updated = msg.toObject();

        // Broadcast updated message to both users in the conversation
        const usersToNotify = new Set([String(msg.fromUserId), String(msg.toUserId)]);
        usersToNotify.forEach((uid) => {
          const sids = getSocketIdsForUser(String(uid));
          sids.forEach(sid => io.to(sid).emit('message_reaction', updated));
        });
      } catch (e) {
        console.error('Error handling message_reaction:', e);
      }
    });

    // Group messaging support removed as part of rollback
  });
};

const getSocketIdsForUser = (userId) => {
  const set = userSocketMap.get(String(userId));
  return set ? Array.from(set) : [];
};

const emitToUser = (userId, event, payload) => {
  if (!ioInstance) return;
  const socketIds = getSocketIdsForUser(String(userId));
  socketIds.forEach((sid) => {
    try {
      ioInstance.to(sid).emit(event, payload);
    } catch (e) {
      console.error('Error emitting to socket', sid, e);
    }
  });
};

module.exports = {
  initSocket,
  emitToUser,
  getSocketIdsForUser
};
