# Software bills of materials

These [CycloneDX 1.6 JSON](https://cyclonedx.org/docs/1.6/json/) files inventory **direct declared components** for three different uses of DabbaBolo. They share the application version in [package.json](../package.json).

| Inventory | What it covers |
| --- | --- |
| [Website](web.cdx.json) | Optional Firebase App, Auth and Database browser modules loaded for team access. DM Sans and Manrope are remote resources on the classic page. |
| [Standalone](standalone.cdx.json) | The portable HTML contains first-party code. The direct third-party component list is empty. Sign-in and classic assets are excluded. |
| [Tooling](tooling.cdx.json) | Node engine range, Docker base tag, Chrome and Python Playwright checks, GitHub Actions, Java and emulator package declarations. |

## Update and verify

From the repository root with Node 22 or newer, run `node scripts/sbom.mjs`, inspect `git diff -- sbom` and run `npm test`. Commit changed inventories with the dependency change. [The test](../tests/sbom.test.mjs) compares the generated records with the checked-in files. Update [the generator](../scripts/sbom.mjs) for new import styles, tools or distribution targets.

The generator reads source declarations without installing packages. Exact imported versions stay exact. Floating tags and major ranges are recorded as declared. Missing versions are unspecified. These inventories do not resolve transitive packages, OS layers, remote font files or deployment-specific binaries. They are not vulnerability scans or license clearance. Generate a resolved image inventory from the exact deployed digest before claiming image coverage. [Tooling follow-up](https://github.com/HemaBharsat/DabbaBolo/issues/9).

## Resolved emulator inventory

Run `node scripts/emulator.mjs` for the [locked emulator tools](../tools/emulator/package-lock.json). The runner generates `tools/emulator/resolved.cdx.json` using npm's lockfile inventory and uploads it as the resolved-emulator-inventory artifact for seven days in CI. It covers the emulator npm graph, excluding the downloaded Java emulator binary, browser binaries and OS packages. The three committed inventories above are direct declarations.
