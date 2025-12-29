// ...existing code...
const express = require('express');
const mongoose = require('mongoose');
let MongoMemoryServer;
try {
  MongoMemoryServer = require('mongodb-memory-server').MongoMemoryServer;
} catch (e) {
  MongoMemoryServer = null;
}
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const { Server: IOServer } = require('socket.io');
const { initSocket } = require('./utils/socket');
require('dotenv').config();

// Provide sensible defaults for local development when .env is missing
process.env.JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';
const app = express();

// Global error handlers
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// MongoDB Connection: try configured URI, on auth failure fall back to local or in-memory
const configuredUri = process.env.MONGODB_URI;
const localUri = 'mongodb://127.0.0.1:27017/friendora';

const connectWithFallback = async () => {
  const tryUri = configuredUri || localUri;
  try {
    await mongoose.connect(tryUri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB connected successfully to', tryUri);
    return;
  } catch (err) {
    console.error('MongoDB connection error to', tryUri, err && err.message ? err.message : err);

    // If configured URI was tried, attempt local fallback
    if (configuredUri && !process.env.FORCE_SKIP_LOCAL_FALLBACK) {
      try {
        console.warn('Configured MongoDB failed — attempting local MongoDB fallback:', localUri);
        await mongoose.connect(localUri, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('MongoDB connected successfully to', localUri);
        return;
      } catch (err2) {
        console.error('Local MongoDB fallback failed:', err2 && err2.message ? err2.message : err2);
      }
    }

    // If local fallback failed or wasn't attempted, try in-memory MongoDB for development/testing
    if (MongoMemoryServer) {
      try {
        console.warn('Starting in-memory MongoDB (mongodb-memory-server) for development/testing...');
        const memServer = await MongoMemoryServer.create();
        const memUri = memServer.getUri();
        await mongoose.connect(memUri, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('MongoDB connected successfully to in-memory server');
        return;
      } catch (err3) {
        console.error('In-memory MongoDB fallback failed:', err3 && err3.message ? err3.message : err3);
      }
    } else {
      console.warn('mongodb-memory-server is not installed; cannot start in-memory MongoDB fallback.');
    }

    console.error('Failed to connect to any MongoDB instance. Features requiring DB will not work until a DB is available.');
  }
};

const startServer = async () => {
  await connectWithFallback();

  // Routes (registered after attempting DB connection)
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api', require('./routes/postRoutes'));
  app.use('/api/users', require('./routes/userRoutes'));
  // Notes (if present)
  try {
    app.use('/api/notes', require('./routes/noteRoutes'));
  } catch (e) {
    // ignore if notes routes not present
  }

  // Basic route
  app.get('/', (req, res) => {
    res.json({ message: 'Friendora Server is running' });
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
  });

  const PORT = process.env.PORT || 5000;

  // Create HTTP server and attach Socket.io
  const server = http.createServer(app);
  const io = new IOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  // Initialize socket helpers (maps userId -> socketIds, emits)
  initSocket(io);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err && err.message ? err.message : err);
});
```// filepath: e:\Friendora\server\server.js
// ...existing code...
const express = require('express');
const mongoose = require('mongoose');
let MongoMemoryServer;
try {
  MongoMemoryServer = require('mongodb-memory-server').MongoMemoryServer;
} catch (e) {
  MongoMemoryServer = null;
}
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const { Server: IOServer } = require('socket.io');
const { initSocket } = require('./utils/socket');
require('dotenv').config();

// Provide sensible defaults for local development when .env is missing
process.env.JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';
const app = express();

// Global error handlers
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// MongoDB Connection: try configured URI, on auth failure fall back to local or in-memory
const configuredUri = process.env.MONGODB_URI;
const localUri = 'mongodb://127.0.0.1:27017/friendora';

const connectWithFallback = async () => {
  const tryUri = configuredUri || localUri;
  try {
    await mongoose.connect(tryUri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB connected successfully to', tryUri);
    return;
  } catch (err) {
    console.error('MongoDB connection error to', tryUri, err && err.message ? err.message : err);

    // If configured URI was tried, attempt local fallback
    if (configuredUri && !process.env.FORCE_SKIP_LOCAL_FALLBACK) {
      try {
        console.warn('Configured MongoDB failed — attempting local MongoDB fallback:', localUri);
        await mongoose.connect(localUri, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('MongoDB connected successfully to', localUri);
        return;
      } catch (err2) {
        console.error('Local MongoDB fallback failed:', err2 && err2.message ? err2.message : err2);
      }
    }

    // If local fallback failed or wasn't attempted, try in-memory MongoDB for development/testing
    if (MongoMemoryServer) {
      try {
        console.warn('Starting in-memory MongoDB (mongodb-memory-server) for development/testing...');
        const memServer = await MongoMemoryServer.create();
        const memUri = memServer.getUri();
        await mongoose.connect(memUri, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('MongoDB connected successfully to in-memory server');
        return;
      } catch (err3) {
        console.error('In-memory MongoDB fallback failed:', err3 && err3.message ? err3.message : err3);
      }
    } else {
      console.warn('mongodb-memory-server is not installed; cannot start in-memory MongoDB fallback.');
    }

    console.error('Failed to connect to any MongoDB instance. Features requiring DB will not work until a DB is available.');
  }
};

const startServer = async () => {
  await connectWithFallback();

  // Routes (registered after attempting DB connection)
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api', require('./routes/postRoutes'));
  app.use('/api/users', require('./routes/userRoutes'));
  // Notes (if present)
  try {
    app.use('/api/notes', require('./routes/noteRoutes'));
  } catch (e) {
    // ignore if notes routes not present
  }

  // Basic route
  app.get('/', (req, res) => {
    res.json({ message: 'Friendora Server is running' });
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
  });

  const PORT = process.env.PORT || 5000;

  // Create HTTP server and attach Socket.io
  const server = http.createServer(app);
  const io = new IOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  // Initialize socket helpers (maps userId -> socketIds, emits)
  initSocket(io);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err && err.message ? err.message : err);
});