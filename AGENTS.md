# Repository development agreement

- Preserve working functionality; keep changes focused and reversible.
- Use feature branches and pull requests; do not merge failing checks or claim unrun checks passed.
- Read existing documentation and tests before editing. Add regression tests for changed behavior.
- Keep secrets out of source, logs, artifacts and examples. Use environment variables and least-privilege permissions.
- Prefer existing dependencies and architecture. Document significant changes and migration/rollback steps.
- Keep builds reproducible where supported; do not deploy production or publish releases without explicit approval.
- In PRs report tests run, failures, unavailable checks and security/privacy implications.

## Training
- Preserve offline behavior, IndexedDB history, existing workout records and data migrations.
- Do not introduce analytics or remote storage of training data without approval.
- Run `npm ci`, `npm test` and `npm run build`; check mobile layouts and PWA/offline behavior for UI changes.
- Keep GitHub Pages deployment separate from PR validation; do not publish from feature branches.
