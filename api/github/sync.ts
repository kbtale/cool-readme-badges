import type { SavedBadgeConfig } from '../../src/renderer/index.js';
import {
  mintInstallationToken,
  requireSessionAuth,
  syncUserBadges,
} from '../../src/github-app/index.js';

export async function POST(request: Request): Promise<Response> {
  const auth = requireSessionAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as SavedBadgeConfig;
    const token = await mintInstallationToken(auth.env, auth.session.installationId);
    const result = await syncUserBadges({
      token,
      username: auth.session.login,
      config: body,
      mode: 'update',
    });

    if (result.status === 'skipped_no_repo') {
      return Response.json(
        {
          error: `Profile repository ${auth.session.login}/${auth.session.login} was not found or is not accessible to the app.`,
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
