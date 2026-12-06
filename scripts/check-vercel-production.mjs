/**
 * GitHub main release verification: a green build is not proof that
 * production deployed. Vercel publishes a separate "Vercel" commit status.
 *
 * This job only reads commit statuses. It does not deploy, merge, or expose
 * any Vercel environment variables.
 */
const repo = process.env.GITHUB_REPOSITORY
const sha = process.env.TARGET_SHA
const token = process.env.GITHUB_TOKEN
const maxWaitMs = 12 * 60 * 1000
const intervalMs = 15 * 1000

if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo) || !sha || !/^[a-f0-9]{40}$/i.test(sha) || !token) {
  console.error('Missing or invalid GITHUB_REPOSITORY, TARGET_SHA, or GITHUB_TOKEN')
  process.exit(1)
}

const url = `https://api.github.com/repos/${repo}/commits/${sha}/statuses?per_page=100`
const startedAt = Date.now()
let lastState = 'not-reported'

async function latestVercelStatus() {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`GitHub status API returned HTTP ${res.status}`)
  const statuses = await res.json()
  if (!Array.isArray(statuses)) throw new Error('Unexpected GitHub status API response')
  // GitHub returns individual statuses newest-first, across contexts.
  return statuses.find(item => item.context === 'Vercel') || null
}

try {
  while (Date.now() - startedAt < maxWaitMs) {
    const status = await latestVercelStatus()
    const state = status?.state ?? 'not-reported'
    if (state !== lastState) {
      console.log(`Vercel Production: ${state}`)
      if (status?.target_url) console.log(`Deployment details: ${status.target_url}`)
      lastState = state
    }

    if (state === 'success') {
      // A skipped deployment can also report success. Accept only the known completed message.
      if (status?.description !== 'Deployment has completed') {
        console.error(`Vercel returned success without a confirmed deployment: ${status?.description ?? 'no description'}`)
        process.exit(1)
      }
      console.log('Vercel Production is deployed successfully for this exact main SHA.')
      process.exit(0)
    }

    if (state === 'failure' || state === 'error') {
      console.error('Vercel Production FAILED. Do not report this release as deployed.')
      console.error('Inspect the deployment in Vercel > Deployments > Build Logs, fix it or restore the last known good production deployment.')
      if (status?.target_url) console.error(`Deployment details: ${status.target_url}`)
      process.exit(1)
    }

    await new Promise(resolve => setTimeout(resolve, intervalMs))
  }

  console.error('Timed out waiting for Vercel Production status for this exact PR head SHA.')
  console.error('Check that Vercel is connected to this repository and that automatic deployment is enabled for main.')
  process.exit(1)
} catch (err) {
  console.error('Unable to verify Vercel Production deployment:', err instanceof Error ? err.message : err)
  process.exit(1)
}
