import { getGithubAppEnv } from '../../src/github-app/index.js';

export async function GET(request: Request): Promise<Response> {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json(
      { error: 'GitHub App environment variables are not configured on this deployment.' },
      { status: 503 }
    );
  }

  try {
    const origin = new URL(request.url).origin;
    const params = new URLSearchParams({
      client_id: env.clientId,
      redirect_uri: `${origin}/api/github/callback`,
    });

    return new Response(null, {
      status: 302,
      headers: {
        Location: `https://github.com/login/oauth/authorize?${params.toString()}`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Failed to start GitHub OAuth login', error);
    return Response.json({ error: 'Unable to redirect to GitHub login.' }, { status: 500 });
  }
}
