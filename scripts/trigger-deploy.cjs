#!/usr/bin/env node
/**
 * Triggers a production deployment via a Vercel Deploy Hook.
 *
 * Usage:  VERCEL_DEPLOY_HOOK_URL=https://api.vercel.com/v1/integrations/deploy/<project>/<token> node scripts/trigger-deploy.cjs
 *
 * Why this exists: GitHub push webhooks to Vercel stopped creating
 * deployments for this project (production stayed on an older build while
 * master advanced). The hook deploys the latest commit of the branch
 * configured in the Vercel dashboard, independent of the broken trigger.
 * Keep the hook URL secret — anyone with it can trigger deployments.
 */
const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
if (!hook) {
  console.error("VERCEL_DEPLOY_HOOK_URL is not set. Create one in Vercel Dashboard > Project Settings > Git > Deploy Hooks (branch: master).");
  process.exit(1);
}
fetch(hook, { method: "POST" })
  .then(async (res) => {
    const body = await res.text();
    console.log("Deploy hook response:", res.status, body.slice(0, 300));
    if (!res.ok) process.exit(1);
  })
  .catch((e) => {
    console.error("Deploy hook failed:", e);
    process.exit(1);
  });
