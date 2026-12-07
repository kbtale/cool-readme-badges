import {
  getGithubAppEnv,
  inspectUserInstallation,
  mintInstallationToken,
  readSessionFromRequest,
} from '../../src/github-app/index.js';

export async function GET(request: Request): Promise<Response> {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json({ configured: false, appSlug: null, connected: false });
  }

  const session = readSessionFromRequest(request, env);
  if (!session) {
    return Response.json({ configured: true, appSlug: env.appSlug, connected: false });
  }

  try {
    const token = await mintInstallationToken(env, session.installationId);
    const status = await inspectUserInstallation(token, session.login);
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
    return Response.json({ configured: true, appSlug: env.appSlug, connected: false });
  }
}
