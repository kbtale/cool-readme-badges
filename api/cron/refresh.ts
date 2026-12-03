import { handleSchedule } from '@vercel/schedules';
import {
  createAppJwt,
  createInstallationToken,
  getGithubAppEnv,
  listAppInstallations,
  syncUserBadges,
} from '../../src/github-app/index.js';

export const POST = handleSchedule(async (metadata) => {
  const env = getGithubAppEnv();
  if (!env) {
    console.error('Skipping scheduled badge refresh: GitHub App env vars missing.');
    return;
  }

  const appJwt = createAppJwt(env.appId, env.privateKey);
  const installations = await listAppInstallations(appJwt);

  let updated = 0;
  let unchanged = 0;
  let skipped = 0;
  let failed = 0;

  for (const installation of installations) {
    const login = installation.account.login;
    try {
      const token = await createInstallationToken(appJwt, installation.id);
      const result = await syncUserBadges({
        token,
        username: login,
        mode: 'cron',
      });
      if (result.status === 'updated') {
        updated += 1;
      } else if (result.status === 'unchanged') {
        unchanged += 1;
      } else {
        skipped += 1;
      }
    } catch (error) {
      failed += 1;
      console.error(`Scheduled refresh failed for ${login}`, error);
    }
  }

  console.info(
    `Schedule ${metadata.name} (${metadata.executionId}): total=${installations.length} updated=${updated} unchanged=${unchanged} skipped=${skipped} failed=${failed}`
  );
});
