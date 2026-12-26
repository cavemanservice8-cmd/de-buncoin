import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const DATA_FILE = path.join(DATA_DIR, 'buncoin-hunters.json');
const ACTIVE_TTL_MS = 45_000;
const MAX_STORED_HASHES = 50_000;
const ID_PATTERN = /^[a-zA-Z0-9_-]{8,80}$/;

interface PersistedHunters {
  totalVisitors: number;
  visitorHashes: string[];
}

const activeSessions = new Map<string, number>();

function loadPersistedHunters(): { totalVisitors: number; knownHashes: Set<string> } {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return { totalVisitors: 0, knownHashes: new Set<string>() };
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedHunters>;
    const totalVisitors =
      typeof parsed.totalVisitors === 'number' &&
      Number.isFinite(parsed.totalVisitors) &&
      parsed.totalVisitors >= 0
        ? Math.floor(parsed.totalVisitors)
        : 0;
    const hashes = Array.isArray(parsed.visitorHashes)
      ? parsed.visitorHashes.filter((h): h is string => typeof h === 'string')
      : [];
    return {
      totalVisitors: Math.max(totalVisitors, hashes.length),
      knownHashes: new Set<string>(hashes),
    };
  } catch {
    return { totalVisitors: 0, knownHashes: new Set<string>() };
  }
}

const hunterStore = loadPersistedHunters();

function savePersistedHunters(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const allHashes = Array.from(hunterStore.knownHashes);
    const trimmedHashes =
      allHashes.length > MAX_STORED_HASHES
        ? allHashes.slice(allHashes.length - MAX_STORED_HASHES)
        : allHashes;
    const payload: PersistedHunters = {
      totalVisitors: hunterStore.totalVisitors,
      visitorHashes: trimmedHashes,
    };
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(payload), 'utf-8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.error('Kon Buncoin Hunters teller niet opslaan:', err);
  }
}

function hashId(id: string): string {
  return crypto.createHash('sha256').update(id).digest('hex').slice(0, 24);
}

function pruneActiveSessions(): void {
  const cutoff = Date.now() - ACTIVE_TTL_MS;
  for (const [sessionId, lastSeen] of activeSessions.entries()) {
    if (lastSeen < cutoff) {
      activeSessions.delete(sessionId);
    }
  }
}

function getHunterCounts() {
  pruneActiveSessions();
  return {
    totalHunters: hunterStore.totalVisitors,
    activeHunters: activeSessions.size,
  };
}

function isValidId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8kb' }));
  app.use(express.text({ limit: '8kb' }));

  app.get('/api/hunters', (_req: Request, res: Response) => {
    res.json(getHunterCounts());
  });

  app.post('/api/hunters/visit', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as { visitorId?: unknown; sessionId?: unknown };
    if (!isValidId(body.visitorId) || !isValidId(body.sessionId)) {
      res.status(400).json({ error: 'Ongeldige bezoeker-ID of sessie-ID.' });
      return;
    }

    const visitorHash = hashId(body.visitorId);
    if (!hunterStore.knownHashes.has(visitorHash)) {
      hunterStore.knownHashes.add(visitorHash);
      hunterStore.totalVisitors += 1;
      savePersistedHunters();
    }

    activeSessions.set(body.sessionId, Date.now());
    res.json(getHunterCounts());
  });

  app.post('/api/hunters/heartbeat', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as { visitorId?: unknown; sessionId?: unknown };
    if (!isValidId(body.sessionId)) {
      res.status(400).json({ error: 'Ongeldige sessie-ID.' });
      return;
    }

    if (isValidId(body.visitorId)) {
      const visitorHash = hashId(body.visitorId);
      if (!hunterStore.knownHashes.has(visitorHash)) {
        hunterStore.knownHashes.add(visitorHash);
        hunterStore.totalVisitors += 1;
        savePersistedHunters();
      }
    }

    activeSessions.set(body.sessionId, Date.now());
    res.json(getHunterCounts());
  });

  app.post('/api/hunters/leave', (req: Request, res: Response) => {
    let parsed: { sessionId?: unknown } = {};
    if (typeof req.body === 'string') {
      try {
        parsed = JSON.parse(req.body) as { sessionId?: unknown };
      } catch {
        parsed = {};
      }
    } else if (req.body && typeof req.body === 'object') {
      parsed = req.body as { sessionId?: unknown };
    }

    if (isValidId(parsed.sessionId)) {
      activeSessions.delete(parsed.sessionId);
    }
    res.status(204).end();
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server draait op http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server opstartfout:', err);
  process.exit(1);
});
