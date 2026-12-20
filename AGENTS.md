# Repository instructions

## Release process

- Make changes in a feature branch and open a PR. Read docs/deployment-release-checklist.md before releasing.
- Wait for the latest PR's Build and tests and Traditional Chinese check to pass before merging. Do not bypass a failing or pending required check.
- This project intentionally disables automatic Vercel previews. Do not re-enable them or require their status without the owner's approval.
- Only main deploys automatically to production. After merging, verify the exact main commit's Vercel production status and the production verification workflow. Do not report a release as deployed from merge success alone.
- Check the affected functionality; state explicitly if authenticated pages or data-dependent operations could not be verified. Report blockers rather than silently ignoring failures.
- Never expose production secrets or customer data in logs or PRs.
