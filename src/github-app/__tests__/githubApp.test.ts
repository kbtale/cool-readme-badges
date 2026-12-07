import { createHmac, createVerify, generateKeyPairSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { GET as handleCallback } from '../../../api/github/callback.js';
import {
  PENDING_INSTALL_COOKIE_NAME,
  createAppJwt,
  getGithubAppEnv,
  normalizePrivateKey,
  normalizeSyncConfig,
  parseConfigFromSearchParams,
  parseCookies,
  signToken,
  verifyToken,
  verifyWebhookSignature,
} from '../index.js';

describe('GitHub App Auth & Config', () => {
  it('signs and verifies RS256 GitHub App JWTs', () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });

    const jwt = createAppJwt('123456', privateKey, 1_700_000_000);
    const parts = jwt.split('.');
    expect(parts).toHaveLength(3);

    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    expect(verifier.verify(publicKey, Buffer.from(parts[2]!, 'base64url'))).toBe(true);

    const payload = JSON.parse(Buffer.from(parts[1]!, 'base64url').toString('utf-8')) as {
      iss: string;
      iat: number;
      exp: number;
    };
    expect(payload.iss).toBe('123456');
    expect(payload.exp - payload.iat).toBe(600);
  });

  it('normalizes escaped-newline and base64-encoded PEM private keys', () => {
    const raw = '-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----';
    expect(normalizePrivateKey(raw.replace(/\n/g, '\\n'))).toBe(raw);
    expect(normalizePrivateKey(Buffer.from(raw, 'utf-8').toString('base64'))).toBe(raw);
  });

  it('signs, verifies, and rejects tampered or expired session tokens', () => {
    const secret = 'super-secret-signing-key';
    const valid = signToken(
      { login: 'kbtale', installationId: 42, exp: Math.floor(Date.now() / 1000) + 300 },
      secret
    );

    expect(verifyToken(valid, secret)).toEqual(
      expect.objectContaining({ login: 'kbtale', installationId: 42 })
    );
    expect(verifyToken(valid, 'wrong-secret')).toBeNull();
    expect(verifyToken(`${valid}tampered`, secret)).toBeNull();

    const expired = signToken({ login: 'kbtale', exp: 1 }, secret);
    expect(verifyToken(expired, secret)).toBeNull();
  });

  it('verifies GitHub webhook SHA-256 signatures with constant-time comparison', () => {
    const body = JSON.stringify({ action: 'created', installation: { id: 99 } });
    const secret = 'webhook-secret-123';
    const digest = createHmac('sha256', secret).update(body, 'utf-8').digest('hex');

    expect(verifyWebhookSignature(body, `sha256=${digest}`, secret)).toBe(true);
    expect(verifyWebhookSignature(body, `sha256=${'0'.repeat(64)}`, secret)).toBe(false);
    expect(verifyWebhookSignature(body, null, secret)).toBe(false);
  });

  it('parses cookies and sanitizes sync config from search params', () => {
    const cookies = parseCookies('a=1; crb_session=hello%20world; empty=');
    expect(cookies.a).toBe('1');
    expect(cookies.crb_session).toBe('hello world');

    const params = new URLSearchParams({
      theme: 'unknown-theme',
      colorMode: 'auto',
      columns: '3',
      placement: 'after-heading',
      bgColor: '#0d1117',
      textColor: 'javascript:alert(1)',
      exclude: 'nightOwl,invalidBadge',
    });

    const parsed = parseConfigFromSearchParams(params);
    expect(parsed.theme).toBe('clay');
    expect(parsed.colorMode).toBe('auto');
    expect(parsed.columns).toBe(3);
    expect(parsed.placement).toBe('after-heading');
    expect(parsed.customTheme).toEqual({ bgColor: '#0d1117' });
    expect(parsed.excludeBadges).toEqual(['nightOwl']);

    const defaults = normalizeSyncConfig(null);
    expect(defaults.theme).toBe('clay');
    expect(defaults.placement).toBe('bottom');
  });

  it('normalizes GITHUB_APP_SLUG when a full GitHub App URL is configured', () => {
    const prev = {
      GITHUB_APP_ID: process.env.GITHUB_APP_ID,
      GITHUB_APP_SLUG: process.env.GITHUB_APP_SLUG,
      GITHUB_APP_PRIVATE_KEY: process.env.GITHUB_APP_PRIVATE_KEY,
      GITHUB_APP_CLIENT_ID: process.env.GITHUB_APP_CLIENT_ID,
      GITHUB_APP_CLIENT_SECRET: process.env.GITHUB_APP_CLIENT_SECRET,
      GITHUB_APP_WEBHOOK_SECRET: process.env.GITHUB_APP_WEBHOOK_SECRET,
    };

    try {
      process.env.GITHUB_APP_ID = '12345';
      process.env.GITHUB_APP_PRIVATE_KEY = '-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----';
      process.env.GITHUB_APP_CLIENT_ID = 'Iv1.test';
      process.env.GITHUB_APP_CLIENT_SECRET = 'secret-test';
      process.env.GITHUB_APP_WEBHOOK_SECRET = 'whsec-test';

      process.env.GITHUB_APP_SLUG = 'https://github.com/apps/cool-readme-badges';
      expect(getGithubAppEnv()?.appSlug).toBe('cool-readme-badges');

      process.env.GITHUB_APP_SLUG = 'https://github.com/apps/cool-readme-badges/installations/new';
      expect(getGithubAppEnv()?.appSlug).toBe('cool-readme-badges');

      process.env.GITHUB_APP_SLUG = 'cool-readme-badges/';
      expect(getGithubAppEnv()?.appSlug).toBe('cool-readme-badges');
    } finally {
      for (const [key, val] of Object.entries(prev)) {
        if (val === undefined) {
          Reflect.deleteProperty(process.env, key);
        } else {
          process.env[key] = val;
        }
      }
    }
  });

  it('redirects seamlessly to OAuth authorize when installation_id arrives without code', async () => {
    const prev = {
      GITHUB_APP_ID: process.env.GITHUB_APP_ID,
      GITHUB_APP_SLUG: process.env.GITHUB_APP_SLUG,
      GITHUB_APP_PRIVATE_KEY: process.env.GITHUB_APP_PRIVATE_KEY,
      GITHUB_APP_CLIENT_ID: process.env.GITHUB_APP_CLIENT_ID,
      GITHUB_APP_CLIENT_SECRET: process.env.GITHUB_APP_CLIENT_SECRET,
      GITHUB_APP_WEBHOOK_SECRET: process.env.GITHUB_APP_WEBHOOK_SECRET,
    };

    try {
      process.env.GITHUB_APP_ID = '12345';
      process.env.GITHUB_APP_SLUG = 'cool-readme-badges';
      process.env.GITHUB_APP_PRIVATE_KEY = '-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----';
      process.env.GITHUB_APP_CLIENT_ID = 'Iv1.testclient';
      process.env.GITHUB_APP_CLIENT_SECRET = 'secret-test';
      process.env.GITHUB_APP_WEBHOOK_SECRET = 'whsec-test';

      const req = new Request(
        'https://badges.carlosblog.com/api/github/callback?installation_id=777&setup_action=install'
      );
      const res = await handleCallback(req);
      expect(res.status).toBe(302);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('https://github.com/login/oauth/authorize');
      expect(location).toContain('client_id=Iv1.testclient');
      expect(res.headers.get('set-cookie') ?? '').toContain(PENDING_INSTALL_COOKIE_NAME);
    } finally {
      for (const [key, val] of Object.entries(prev)) {
        if (val === undefined) {
          Reflect.deleteProperty(process.env, key);
        } else {
          process.env[key] = val;
        }
      }
    }
  });

  it('survives malformed percent-encoding in cookies and rejects prototype keys in config', () => {
    const cookies = parseCookies('broken=%E0%A4%A; crb_session=valid%20token');
    expect(cookies.crb_session).toBe('valid token');
    expect(cookies.broken).toBe('%E0%A4%A');

    const config = parseConfigFromSearchParams(
      new URLSearchParams({
        theme: 'constructor',
        exclude: 'toString,__proto__,nightOwl',
      })
    );
    expect(config.theme).toBe('clay');
    expect(config.excludeBadges).toEqual(['nightOwl']);
  });

  it('rejects non-positive or malformed installation_id when code is absent', async () => {
    const prev = {
      GITHUB_APP_ID: process.env.GITHUB_APP_ID,
      GITHUB_APP_SLUG: process.env.GITHUB_APP_SLUG,
      GITHUB_APP_PRIVATE_KEY: process.env.GITHUB_APP_PRIVATE_KEY,
      GITHUB_APP_CLIENT_ID: process.env.GITHUB_APP_CLIENT_ID,
      GITHUB_APP_CLIENT_SECRET: process.env.GITHUB_APP_CLIENT_SECRET,
      GITHUB_APP_WEBHOOK_SECRET: process.env.GITHUB_APP_WEBHOOK_SECRET,
    };

    try {
      process.env.GITHUB_APP_ID = '12345';
      process.env.GITHUB_APP_SLUG = 'cool-readme-badges';
      process.env.GITHUB_APP_PRIVATE_KEY = '-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----';
      process.env.GITHUB_APP_CLIENT_ID = 'Iv1.testclient';
      process.env.GITHUB_APP_CLIENT_SECRET = 'secret-test';
      process.env.GITHUB_APP_WEBHOOK_SECRET = 'whsec-test';

      const badReq = new Request(
        'https://badges.carlosblog.com/api/github/callback?installation_id=-1&setup_action=install'
      );
      const res = await handleCallback(badReq);
      expect(res.status).toBe(302);
      expect(res.headers.get('location')).toContain('app_error=missing_oauth_code');
    } finally {
      for (const [key, val] of Object.entries(prev)) {
        if (val === undefined) {
          Reflect.deleteProperty(process.env, key);
        } else {
          process.env[key] = val;
        }
      }
    }
  });
});
