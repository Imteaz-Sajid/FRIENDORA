let ioInstance = null;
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
