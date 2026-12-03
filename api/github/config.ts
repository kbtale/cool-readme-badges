import {
  SESSION_COOKIE_NAME,
  createAppJwt,
  createInstallationToken,
  getGithubAppEnv,
  inspectUserInstallation,
  parseCookies,
  verifyToken,
  type AppSessionPayload,
} from '../../src/github-app/index.js';

export async function GET(request: Request): Promise<Response> {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json({
      configured: false,
      appSlug: null,
      connected: false,
    });
  }

  const cookies = parseCookies(request.headers.get('cookie'));
  const session = verifyToken<AppSessionPayload>(cookies[SESSION_COOKIE_NAME], env.sessionSecret);

  if (!session) {
    return Response.json({
      configured: true,
      appSlug: env.appSlug,
      connected: false,
    });
  }

  try {
    const appJwt = createAppJwt(env.appId, env.privateKey);
    const installationToken = await createInstallationToken(appJwt, session.installationId);
    const status = await inspectUserInstallation(installationToken, session.login);

    return Response.json({
      configured: true,
      appSlug: env.appSlug,
      connected: true,
      login: session.login,
      installationId: session.installationId,
      uninstallUrl: `https://github.com/settings/installations/${session.installationId}`,
      hasProfileRepo: status.hasProfileRepo,
      badgesInstalled: status.badgesInstalled,
      savedConfig: status.savedConfig,
    });
  } catch (error) {
    console.error('Failed to inspect GitHub App installation', error);
    return Response.json({
      configured: true,
      appSlug: env.appSlug,
      connected: false,
    });
  }
}
