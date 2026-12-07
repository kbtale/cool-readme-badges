import { fetchUserData, parseGithubData } from '../../src/fetcher/index.js';
import {
  getGithubAppEnv,
  mintInstallationToken,
  readSessionFromRequest,
} from '../../src/github-app/index.js';

const VALID_USERNAME_REGEX = /^[a-zA-Z0-9-]{1,39}$/;

async function resolvePreviewToken(request: Request) {
  const env = getGithubAppEnv();
  const session = env ? readSessionFromRequest(request, env) : null;

  if (env && session) {
    try {
      const token = await mintInstallationToken(env, session.installationId);
      return { token, via: 'github-app' as const, sessionLogin: session.login };
    } catch {
      return resolveServerFallback(session.login);
    }
  }

  return resolveServerFallback(session?.login ?? '');
}

function resolveServerFallback(sessionLogin: string) {
  const serverToken = process.env.GITHUB_PREVIEW_TOKEN?.trim();
  if (serverToken) {
    return { token: serverToken, via: 'server' as const, sessionLogin };
  }
  return { token: null, via: null, sessionLogin };
}

export async function GET(request: Request): Promise<Response> {
  const rawUsername = (new URL(request.url).searchParams.get('username') ?? '').trim().replace(/^@/, '');
  const resolved = await resolvePreviewToken(request);
  const targetUsername = rawUsername || resolved.sessionLogin;

  if (!targetUsername || !VALID_USERNAME_REGEX.test(targetUsername)) {
    return Response.json({ error: 'Invalid GitHub username.' }, { status: 400 });
  }
  if (!resolved.token) {
    return Response.json(
      { error: 'Connect the GitHub App for full 365-day GraphQL previews.' },
      { status: 401 }
    );
  }

  try {
    const profile = parseGithubData(targetUsername, await fetchUserData(resolved.token, targetUsername));
    return Response.json(
      { profile, source: 'graphql', via: resolved.via },
      { headers: { 'Cache-Control': 'private, max-age=120' } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to fetch GitHub profile.';
    return Response.json({ error: message }, { status: message.toLowerCase().includes('not found') ? 404 : 502 });
  }
}
