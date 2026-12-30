# Contributing to DabbaBolo

Start with [the backlog](docs/ROADMAP.md) and reproduce the relevant [guide step](docs/GUIDE.md) with fictional orders. For private concerns follow [security reporting](SECURITY.md).

## From issue to review

1. Search existing issues. Describe one operator problem, its role, expected result and acceptance checks. Refer to an S or T requirement where useful.
2. Branch from updated `main`. Use a short name such as `fix/packing-count`. Keep application changes, evidence and docs together.
3. Open a PR against `main`. Link the issue. Include expected and actual results, screenshots for visible changes and any effect on backups, access or cost.
4. A reviewer checks behaviour against acceptance criteria. Resolve failed checks and document any manual verification still needed.

## Local verification

Use Node 22 or newer. No install is needed for the local application. Run `npm start` and open [localhost](http://localhost:3000).

```sh
npm test
node scripts/standalone.mjs
docker compose up --build
```

Run Docker separately from the local server to avoid a port conflict. Check [health](http://localhost:3000/health) and stop with `docker compose down`.

For UI changes, install Chrome and use a Python environment with Playwright.

```sh
python -m pip install playwright
python tests/browser_smoke.py
python tests/account_smoke.py
```

Both scripts intercept requests locally. The account test uses simulated Firebase modules. Run [the database emulator](docs/TEAM.md#verification) for membership and rule changes. Never point automated tests at a live kitchen.

## Definition of done

- The linked scenario passes. Include a negative case for changed rules and a regression test for a bug.
- UI changes work on a phone and desktop with keyboard navigation, Lunch, Dinner and reduced motion where relevant.
- Review role restrictions and data exposure. Use synthetic screenshots. Keep the local demo usable without billing.
- Update affected requirements, screenshots, [inventories](sbom/README.md) and [change log](CHANGELOG.md). Record checks actually run.

## Release checklist

1. Review the diff and passing Prototype checks and Team access rules workflows. Record any remaining manual checks.
2. Test a fresh demo, the late swap, delivery, payment and a disposable backup restore. Test revocation if permissions changed.
3. Confirm package version and SBOMs match. Record the commit and prior deployment for rollback.
4. Verify the target deployment and live routes separately after merge. Database rules have a separate release path. Reverting the site does not roll back orders or rules.
5. Close completed issues, publish release notes only for verified changes and carry unresolved work into planning.
