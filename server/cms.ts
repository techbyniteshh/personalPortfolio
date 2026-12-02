import type { Express, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  PORTFOLIO_CONFIG,
  SKILL_CATEGORIES,
  SKILL_CERTIFICATES,
  PROJECTS_DATA,
  EDUCATION_DATA,
  ACHIEVEMENTS_DATA,
  ARTICLES_DATA,
} from '../src/config/portfolio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_FILE = path.join(ROOT_DIR, '.portfolio-cms.json');
const CACHE_FILE = path.join(ROOT_DIR, '.portfolio-cms-cache.json');

export interface PortfolioCmsPayload {
  profile: typeof PORTFOLIO_CONFIG.profile;
  donation: typeof PORTFOLIO_CONFIG.donation;
  contact: typeof PORTFOLIO_CONFIG.contact;
  skillCategories: typeof SKILL_CATEGORIES;
  certificates: typeof SKILL_CERTIFICATES;
  projects: typeof PROJECTS_DATA;
  education: typeof EDUCATION_DATA;
  achievements: typeof ACHIEVEMENTS_DATA;
  articles: typeof ARTICLES_DATA;
}

interface CmsRuntimeConfig {
  sheetsUrl: string;
  sheetsSecret: string;
}

interface CmsCacheState {
  data: PortfolioCmsPayload;
  updatedAt: string;
  lastFetchedAt: number;
  source: 'google_sheets' | 'local_cache' | 'default_config';
}

export function getDefaultPortfolioPayload(): PortfolioCmsPayload {
  return {
    profile: { ...PORTFOLIO_CONFIG.profile },
    donation: { ...PORTFOLIO_CONFIG.donation },
    contact: { ...PORTFOLIO_CONFIG.contact },
    skillCategories: structuredClone(SKILL_CATEGORIES),
    certificates: structuredClone(SKILL_CERTIFICATES),
    projects: structuredClone(PROJECTS_DATA),
    education: structuredClone(EDUCATION_DATA),
    achievements: structuredClone(ACHIEVEMENTS_DATA),
    articles: structuredClone(ARTICLES_DATA),
  };
}

function loadRuntimeConfig(): CmsRuntimeConfig {
  const envUrl = (process.env.GOOGLE_SHEETS_WEBAPP_URL || '').trim();
  const envSecret = (process.env.GOOGLE_SHEETS_SECRET || '').trim();
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
      return {
        sheetsUrl: (raw.sheetsUrl || envUrl || '').trim(),
        sheetsSecret: (raw.sheetsSecret || envSecret || '').trim(),
      };
    }
  } catch {
    // ignore malformed local config
  }
  return { sheetsUrl: envUrl, sheetsSecret: envSecret };
}

function saveRuntimeConfig(cfg: CmsRuntimeConfig): void {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf-8');
  } catch {
    // ignore if filesystem is read-only
  }
}

function loadInitialCache(): CmsCacheState {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
      if (raw && raw.data) {
        return {
          data: mergeWithDefaults(raw.data),
          updatedAt: raw.updatedAt || new Date().toISOString(),
          lastFetchedAt: 0,
          source: 'local_cache',
        };
      }
    }
  } catch {
    // ignore malformed cache
  }
  return {
    data: getDefaultPortfolioPayload(),
    updatedAt: new Date().toISOString(),
    lastFetchedAt: 0,
    source: 'default_config',
  };
}

function saveCacheToDisk(data: PortfolioCmsPayload, updatedAt: string): void {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ data, updatedAt }, null, 2), 'utf-8');
  } catch {
    // ignore read-only fs
  }
}

function mergeWithDefaults(partial: Partial<PortfolioCmsPayload> | null | undefined): PortfolioCmsPayload {
  const defaults = getDefaultPortfolioPayload();
  if (!partial || typeof partial !== 'object') return defaults;

  return {
    profile: partial.profile ? { ...defaults.profile, ...partial.profile } : defaults.profile,
    donation: partial.donation ? { ...defaults.donation, ...partial.donation } : defaults.donation,
    contact: partial.contact ? { ...defaults.contact, ...partial.contact } : defaults.contact,
    skillCategories: Array.isArray(partial.skillCategories) ? partial.skillCategories : defaults.skillCategories,
    certificates: Array.isArray(partial.certificates) ? partial.certificates : defaults.certificates,
    projects: Array.isArray(partial.projects) ? partial.projects : defaults.projects,
    education: Array.isArray(partial.education) ? partial.education : defaults.education,
    achievements: Array.isArray(partial.achievements) ? partial.achievements : defaults.achievements,
    articles: Array.isArray(partial.articles) ? partial.articles : defaults.articles,
  };
}

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'techbyniteshh-admin';
}

function getTokenSecret(): string {
  return (
    process.env.ADMIN_TOKEN_SECRET ||
    crypto.createHash('sha256').update(getAdminPassword() + '_tbn_cms').digest('hex')
  );
}

function signToken(expiresAt: number): string {
  const payload = String(expiresAt);
  const sig = crypto.createHmac('sha256', getTokenSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  const expectedSig = crypto.createHmac('sha256', getTokenSecret()).update(payload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifyToken(token)) {
    res.status(401).json({ success: false, error: 'UNAUTHORIZED', message: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

export function registerCmsRoutes(app: Express): void {
  let runtimeConfig = loadRuntimeConfig();
  let cache = loadInitialCache();
  const CACHE_TTL_MS = 30_000;

  async function pullFromGoogleSheets(force = false): Promise<CmsCacheState> {
    if (!runtimeConfig.sheetsUrl) {
      return cache;
    }
    const now = Date.now();
    if (!force && now - cache.lastFetchedAt < CACHE_TTL_MS && cache.source === 'google_sheets') {
      return cache;
    }
    try {
      const separator = runtimeConfig.sheetsUrl.includes('?') ? '&' : '?';
      const resp = await fetch(`${runtimeConfig.sheetsUrl}${separator}action=getAll`, {
        method: 'GET',
        redirect: 'follow',
      });
      if (!resp.ok) {
        throw new Error(`Sheets HTTP ${resp.status}`);
      }
      const json = (await resp.json()) as { success?: boolean; data?: Partial<PortfolioCmsPayload>; updatedAt?: string };
      if (json && json.success && json.data && Object.keys(json.data).length > 0) {
        const merged = mergeWithDefaults(json.data);
        const updatedAt = json.updatedAt || new Date().toISOString();
        cache = {
          data: merged,
          updatedAt,
          lastFetchedAt: now,
          source: 'google_sheets',
        };
        saveCacheToDisk(merged, updatedAt);
      } else {
        cache.lastFetchedAt = now;
      }
    } catch (err) {
      console.warn('[CMS] Google Sheets pull fallback:', err instanceof Error ? err.message : err);
    }
    return cache;
  }

  // Public endpoint used by the live portfolio site
  app.get('/api/portfolio', async (req: Request, res: Response) => {
    const force = req.query.fresh === '1';
    const current = await pullFromGoogleSheets(force);
    res.json({
      success: true,
      source: current.source,
      updatedAt: current.updatedAt,
      data: current.data,
    });
  });

  // Admin Login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const password = String(req.body?.password || '');
    const a = Buffer.from(password);
    const b = Buffer.from(getAdminPassword());
    const isMatch = a.length === b.length && crypto.timingSafeEqual(a, b);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Incorrect admin password.' });
      return;
    }
    const expiresAt = Date.now() + TOKEN_TTL_MS;
    const token = signToken(expiresAt);
    res.json({ success: true, token, expiresAt });
  });

  // Admin Status
  app.get('/api/admin/status', requireAdminAuth, (_req: Request, res: Response) => {
    res.json({
      success: true,
      sheetsConfigured: Boolean(runtimeConfig.sheetsUrl),
      sheetsUrl: runtimeConfig.sheetsUrl,
      hasSheetsSecret: Boolean(runtimeConfig.sheetsSecret),
      isDefaultPassword: !process.env.ADMIN_PASSWORD,
      lastSyncAt: cache.updatedAt,
      source: cache.source,
    });
  });

  // Update Google Sheets Web App URL / Secret
  app.post('/api/admin/config', requireAdminAuth, async (req: Request, res: Response) => {
    const sheetsUrl = String(req.body?.sheetsUrl || '').trim();
    const sheetsSecret = String(req.body?.sheetsSecret ?? runtimeConfig.sheetsSecret).trim();

    if (sheetsUrl && !sheetsUrl.startsWith('https://script.google.com/')) {
      res.status(400).json({
        success: false,
        message: 'Google Apps Script Web App URL must start with https://script.google.com/',
      });
      return;
    }

    let pingOk = false;
    let pingError = '';
    if (sheetsUrl) {
      try {
        const separator = sheetsUrl.includes('?') ? '&' : '?';
        const resp = await fetch(`${sheetsUrl}${separator}action=ping`, { redirect: 'follow' });
        const json = (await resp.json()) as { success?: boolean };
        pingOk = Boolean(resp.ok && json?.success);
        if (!pingOk) pingError = 'Web App responded, but ping check did not return success: true.';
      } catch (err) {
        pingError = err instanceof Error ? err.message : 'Failed to reach Google Apps Script URL.';
      }
    }

    runtimeConfig = { sheetsUrl, sheetsSecret };
    saveRuntimeConfig(runtimeConfig);

    res.json({
      success: true,
      sheetsConfigured: Boolean(sheetsUrl),
      pingOk,
      pingError: pingError || undefined,
    });
  });

  // Force Pull from Google Sheets
  app.post('/api/admin/sync-pull', requireAdminAuth, async (_req: Request, res: Response) => {
    if (!runtimeConfig.sheetsUrl) {
      res.status(400).json({ success: false, message: 'Google Sheets Web App URL is not configured.' });
      return;
    }
    const pulled = await pullFromGoogleSheets(true);
    res.json({
      success: true,
      source: pulled.source,
      updatedAt: pulled.updatedAt,
      data: pulled.data,
    });
  });

  // Save & Publish Portfolio Data (pushes to Google Sheets Code.gs + updates local cache)
  app.put('/api/admin/portfolio', requireAdminAuth, async (req: Request, res: Response) => {
    const incoming = req.body?.data as Partial<PortfolioCmsPayload> | undefined;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ success: false, message: 'Missing portfolio data payload.' });
      return;
    }

    const merged = mergeWithDefaults(incoming);
    const updatedAt = new Date().toISOString();
    let syncedToSheets = false;
    let sheetsError = '';

    if (runtimeConfig.sheetsUrl) {
      try {
        const resp = await fetch(runtimeConfig.sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'saveAll',
            secret: runtimeConfig.sheetsSecret || undefined,
            data: merged,
          }),
        });
        const json = (await resp.json()) as { success?: boolean; error?: string };
        if (resp.ok && json?.success) {
          syncedToSheets = true;
        } else {
          sheetsError = json?.error || `HTTP ${resp.status}`;
        }
      } catch (err) {
        sheetsError = err instanceof Error ? err.message : 'Network error syncing to Google Sheets';
      }
    }

    cache = {
      data: merged,
      updatedAt,
      lastFetchedAt: Date.now(),
      source: syncedToSheets ? 'google_sheets' : 'local_cache',
    };
    saveCacheToDisk(merged, updatedAt);

    res.json({
      success: true,
      syncedToSheets,
      sheetsError: sheetsError || undefined,
      updatedAt,
      data: merged,
    });
  });
}
