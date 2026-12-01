/**
 * VidyaSutra - HTTP Server Entry Point
 */

import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`VidyaSutra listening on http://localhost:${PORT}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}. Closing server gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
