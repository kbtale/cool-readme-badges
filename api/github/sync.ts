import type { SavedBadgeConfig } from '../../src/renderer/index.js';
import {
  SESSION_COOKIE_NAME,
  createAppJwt,
  createInstallationToken,
  getGithubAppEnv,
  parseCookies,
  syncUserBadges,
  verifyToken,
  type AppSessionPayload,
} from '../../src/github-app/index.js';

export async function POST(request: Request): Promise<Response> {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json({ error: 'GitHub App is not configured.' }, { status: 503 });
  }

  const cookies = parseCookies(request.headers.get('cookie'));
  const session = verifyToken<AppSessionPayload>(cookies[SESSION_COOKIE_NAME], env.sessionSecret);
  if (!session) {
    return Response.json({ error: 'Not connected. Sign in with GitHub first.' }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as SavedBadgeConfig;
    const appJwt = createAppJwt(env.appId, env.privateKey);
    const installationToken = await createInstallationToken(appJwt, session.installationId);
    const result = await syncUserBadges({
      token: installationToken,
      username: session.login,
      config: body,
      mode: 'update',
    });

    if (result.status === 'skipped_no_repo') {
      return Response.json(
        {
          error: `Profile repository ${session.login}/${session.login} was not found or is not accessible to the app.`,
          needsProfileRepo: true,
        },
        { status: 404 }
      );
    }

    return Response.json({
      ok: true,
      status: result.status,
      badgeCount: result.badgeCount,
      repoUrl: result.repoUrl,
      config: result.config,
    });
  } catch (error) {
    console.error('Failed to sync GitHub badges', error);
    const message = error instanceof Error ? error.message : 'Unable to update README badges.';
    return Response.json({ error: message }, { status: 500 });
  }
}
