import express from 'express';
import cors from 'cors';
import path from 'path';
import { registerRoutes } from './routes';

const app = express();

// --------------------------------------------------
// Middleware
// --------------------------------------------------
app.use(cors());
app.use(express.json());

// --------------------------------------------------
// Serve UI (HTML / CSS / JS)
// --------------------------------------------------
const uiPath = path.join(__dirname, '../../src/ui');
app.use(express.static(uiPath));

// --------------------------------------------------
// API Routes
// --------------------------------------------------
registerRoutes(app);

// --------------------------------------------------
// Fallback route
// --------------------------------------------------
app.get('/', (_req, res) => {
  res.sendFile(path.join(uiPath, 'index.html'));
});

// --------------------------------------------------
// Start Server
// --------------------------------------------------
export function startServer(port: number): void {
  app.listen(port, () => {
    console.log('====================================');
    console.log(' Junglee Auto Poster UI');
    console.log(` Running at http://localhost:${port}`);
    console.log('====================================');
  });
}
