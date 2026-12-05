import { fetchUserData, parseGithubData } from '../../src/fetcher/index.js';
import {
  SESSION_COOKIE_NAME,
  createAppJwt,
  createInstallationToken,
  getGithubAppEnv,
  parseCookies,
  verifyToken,
  type AppSessionPayload,
} from '../../src/github-app/index.js';

const VALID_USERNAME_REGEX = /^[a-zA-Z0-9-]{1,39}$/;

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawUsername = (url.searchParams.get('username') ?? '').trim().replace(/^@/, '');

  const env = getGithubAppEnv();
  const cookies = parseCookies(request.headers.get('cookie'));
  const session = env
    ? verifyToken<AppSessionPayload>(cookies[SESSION_COOKIE_NAME], env.sessionSecret)
    : null;

  const targetUsername = rawUsername || session?.login || '';
  if (!targetUsername || !VALID_USERNAME_REGEX.test(targetUsername)) {
    return Response.json({ error: 'Invalid GitHub username.' }, { status: 400 });
  }

  let token: string | null = null;
  let via: 'github-app' | 'server' = 'github-app';

  if (env && session) {
    try {
      const appJwt = createAppJwt(env.appId, env.privateKey);
      token = await createInstallationToken(appJwt, session.installationId);
      via = 'github-app';
    } catch {
      token = null;
    }
  }

  if (!token) {
    const serverToken = process.env.GITHUB_PREVIEW_TOKEN?.trim();
    if (serverToken) {
      token = serverToken;
      via = 'server';
    }
  }

  if (!token) {
    return Response.json(
      { error: 'Connect the GitHub App for full 365-day GraphQL previews.' },
      { status: 401 }
    );
  }

  try {
    const rawData = await fetchUserData(token, targetUsername);
    const profile = parseGithubData(targetUsername, rawData);

    return Response.json(
      {
        profile,
        source: 'graphql',
        via,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=120',
        },
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to fetch GitHub profile.';
    const status = message.toLowerCase().includes('not found') ? 404 : 502;
    return Response.json({ error: message }, { status });
  }
}
