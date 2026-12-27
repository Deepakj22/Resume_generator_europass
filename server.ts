import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { generateResumePdfBuffer } from './server/pdfGenerator.ts';
import type { ResumeData } from './src/types/resume.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'eurofolio-pdf-engine' });
  });

  app.post('/api/export-pdf', async (req, res) => {
    try {
      const payload = req.body as ResumeData | undefined;
      if (!payload || typeof payload !== 'object' || !payload.personal) {
        res.status(400).json({ error: 'Invalid resume payload.' });
        return;
      }

      const pdfBuffer = await generateResumePdfBuffer(payload);
      const nameParts = [payload.personal.firstName, payload.personal.lastName, payload.template || 'europass', 'CV']
        .map((p) => (typeof p === 'string' ? p.trim().replace(/[^a-zA-Z0-9_-]+/g, '_') : ''))
        .filter(Boolean);
      const filename = `${nameParts.join('_') || 'EuroFolio_CV'}.pdf`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.end(pdfBuffer);
    } catch (err) {
      console.error('PDF generation failed:', err);
      res.status(500).json({ error: 'Failed to generate PDF document.' });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EuroFolio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot failed:', err);
  process.exit(1);
});
