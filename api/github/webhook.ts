import { getGithubAppEnv, verifyWebhookSignature } from '../../src/github-app/index.js';

export async function POST(request: Request): Promise<Response> {
  const env = getGithubAppEnv();
  if (!env || !env.webhookSecret) {
    return Response.json({ error: 'Webhook secret not configured.' }, { status: 503 });
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-hub-signature-256');
    if (!verifyWebhookSignature(rawBody, signature, env.webhookSecret)) {
      return Response.json({ error: 'Invalid webhook signature.' }, { status: 401 });
    }

    const event = request.headers.get('x-github-event') ?? 'unknown';
    return Response.json({ ok: true, event });
  } catch (error) {
    console.error('GitHub webhook handler error', error);
    return Response.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
