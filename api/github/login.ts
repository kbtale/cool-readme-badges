import { getGithubAppEnv, redirectWithCookies } from '../../src/github-app/index.js';

export function GET(request: Request): Response {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json(
      { error: 'GitHub App environment variables are not configured on this deployment.' },
      { status: 503 }
    );
  }

  try {
    const params = new URLSearchParams({
      client_id: env.clientId,
      redirect_uri: `${new URL(request.url).origin}/api/github/callback`,
    });
    return redirectWithCookies(`https://github.com/login/oauth/authorize?${params.toString()}`);
  } catch (error) {
    console.error('Failed to start GitHub OAuth login', error);
    return Response.json({ error: 'Unable to redirect to GitHub login.' }, { status: 500 });
  }
}
