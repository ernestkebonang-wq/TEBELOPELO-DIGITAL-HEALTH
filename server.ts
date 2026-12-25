import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import app from './server/app';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Port 3000 is required by the AI Studio environment (Nginx reverse proxies 8080 -> 3000)
const port = 3000;

// Robust static reference image handler serving authentic Tebelopele SVG assets
app.use((req: Request, res: Response, next) => {
  if (req.path.startsWith('/api')) return next();

  const urlPath = decodeURIComponent(req.path);
  let matchedFile = '';
  if (urlPath.includes('images') || urlPath.includes('tebelopele-')) {
    if (urlPath.includes('prep-poster') || urlPath === '/images.jpg' || urlPath === '/images.svg') {
      matchedFile = 'tebelopele-prep-poster.svg';
    } else if (urlPath.includes('health-map') || urlPath.includes('(5)') || urlPath.includes('-5')) {
      matchedFile = 'tebelopele-health-map.svg';
    } else if (urlPath.includes('event-milestone') || urlPath.includes('(3)') || urlPath.includes('-3')) {
      matchedFile = 'tebelopele-event-milestone.svg';
    } else if (urlPath.includes('clinical-outreach') || urlPath.includes('(6)') || urlPath.includes('-6')) {
      matchedFile = 'tebelopele-clinical-outreach.svg';
    } else if (urlPath.includes('mobile-clinic') || urlPath.includes('(7)') || urlPath.includes('-7')) {
      matchedFile = 'tebelopele-mobile-clinic.svg';
    }
  }

  if (matchedFile) {
    const filePath = path.resolve(__dirname, 'public', matchedFile);
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.sendFile(filePath);
    }
  }

  next();
});

app.use(express.static(path.resolve(__dirname, 'public')));

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Tebelopele Digital Health Navigator running on port ${port} (0.0.0.0)`);
  });
}

startServer();
