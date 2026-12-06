import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Request, Response } from 'express';
import { createApiApp } from './app.ts';

const app = createApiApp();

function normalizeVercelApiUrl(req: IncomingMessage): void {
  const rawUrl = req.url || '/';
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');

  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
  }

  let pathname = parsed.pathname;

  if (
    pathname === '/api/index' ||
    pathname === '/api/index.mjs' ||
    pathname === '/api' ||
    pathname === '/'
  ) {
    if (rewrittenPath) {
      const cleaned = rewrittenPath.replace(/^\/+/, '');
      pathname = cleaned.startsWith('api/') ? `/${cleaned}` : `/api/${cleaned}`;
    } else {
      const origHeader =
        req.headers['x-vercel-original-url'] ||
        req.headers['x-invoke-path'] ||
        req.headers['x-forwarded-uri'];
      const origStr = Array.isArray(origHeader) ? origHeader[0] : origHeader;
      if (
        origStr &&
        origStr.startsWith('/api/') &&
        origStr !== '/api/index' &&
        origStr !== '/api/index.mjs'
      ) {
        pathname = new URL(origStr, 'http://localhost').pathname;
      }
    }
  } else if (!pathname.startsWith('/api/')) {
    pathname = `/api${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  }

  const qs = parsed.searchParams.toString();
  req.url = qs ? `${pathname}?${qs}` : pathname;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  normalizeVercelApiUrl(req);
  return app(req as unknown as Request, res as unknown as Response);
}
