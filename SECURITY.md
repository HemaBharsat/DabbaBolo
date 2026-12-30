# Security and privacy

## Report privately

For a problem involving account access or customer data, use **Security → Report a vulnerability** on GitHub if available. Otherwise contact the repository owner privately through a verified contact method on [their profile](https://github.com/HemaBharsat). If neither is available, ask for a private reporting channel without posting details.

Include the affected commit, workspace, role, expected behaviour and a reproduction using fictional records. Omit passwords, tokens, real IDs, backups and personal details. Do not test against another team's data.

## Phase 1 boundaries

- Browser storage and JSON backups are readable by anyone with access to them. Use a private profile, keep exports protected and use one local editing tab.
- All team members can read orders, notes, amounts and history. Revocation cannot recall earlier copies. Shared accounts obscure who made a change.
- The Firebase web configuration identifies the app. [Database rules](database.rules.json) and verified membership govern database access. Keep privileged credentials out of the client and repository.
- [Message suggestions](dist/suggest.js) run locally. Optional speech input may send audio to the browser provider. Type instead when privacy requires it.
- The app records payments manually. Do not enter card details or banking credentials.

## Maintainer response

Confirm scope with synthetic data. Restrict affected access, preserve redacted evidence and reproduce in the emulator when appropriate. Test the fix and regression case. Verify any separate rule deployment before closing. Review the [SBOMs](sbom/README.md) when a dependency changes.
