import app from './app.js';
import env from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

const startServer = async () => {
  try {
    await connectDB(env.mongoUri);

    const server = app.listen(env.port, () => {
      console.log(`TaskFlow API running at http://localhost:${env.port}`);
      console.log(`Environment: ${env.nodeEnv}`);
    });

    const shutdown = (signal) => {
      console.log(`\n${signal} received. Closing server...`);

      server.close(async () => {
        await disconnectDB();
        console.log('Server and MongoDB connection closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('TaskFlow API failed to start:', error.message);
    process.exit(1);
  }
};

startServer();
