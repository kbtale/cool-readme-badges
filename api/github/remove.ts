import {
  mintInstallationToken,
  removeUserBadges,
  requireSessionAuth,
} from '../../src/github-app/index.js';

export async function POST(request: Request): Promise<Response> {
  const auth = requireSessionAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const token = await mintInstallationToken(auth.env, auth.session.installationId);
    const result = await removeUserBadges({ token, username: auth.session.login });
    return Response.json({
      ok: true,
      status: result.status,
      repoUrl: result.repoUrl,
      uninstallUrl: `https://github.com/settings/installations/${auth.session.installationId}`,
    });
  } catch (error) {
    console.error('Failed to remove GitHub badges', error);
    const message = error instanceof Error ? error.message : 'Unable to remove badges from README.';
    return Response.json({ error: message }, { status: 500 });
  }
}
