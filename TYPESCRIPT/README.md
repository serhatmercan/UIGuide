# TYPESCRIPT — OData V4 example app in TypeScript

> **Lifecycle:** `ABAP CLOUD / MODERN CONTEXT`. An OData V4 app written in TypeScript; the rest of this guide is JavaScript on OData V2.

This is the one folder in the guide that runs on its own: it has its own `package.json`, build and checks. It serves a local OData V4 mock, so it needs no backend and no SAP account. It is the worked example of sections 8 (OData V4) and 21 (TypeScript) of [`docs/UI-Development-Rules.md`](../docs/UI-Development-Rules.md); section 20 holds its profile.

## Versions

- **Runtime:** OpenUI5 1.148, `minUI5Version` 1.148.0.
- 1.148 is the long-term version of the cloud line. On-premise systems usually run an older version; see [`docs/UI-Development-Rules.md`](../docs/UI-Development-Rules.md#05-read-rule-examples-as-contextual-snippets), UI Rule 0.5.

## What the app does

- **Order list:** the orders of the mock service; Create opens a dialog bound to a new entry.
- **Order page:** header, form and items; Edit, Save and Cancel with the update group `orderChanges`; add and delete items; Approve calls the bound action `Approve` with a comment.
- **Not found:** an unknown order key or route shows an illustrated message.
- **Checks before saving:** `model/OrderRules.ts` reports a missing customer or currency and a negative amount at the fields.

## Run

```
cd TYPESCRIPT
npm ci
npm start
```

`npm start` serves the app with the OData V4 mock under `/odata/v4/orders/`. The mock keeps changes in memory; a restart brings back the data in `webapp/localService/data/`.

## Checks

```
npm run typecheck
npm run lint
npm run ui5lint
npm run build
```

- `typecheck` runs `tsc --noEmit` over the app and the tests.
- `lint` runs ESLint with typescript-eslint; `ui5lint` runs the UI5 linter.
- `build` writes `dist/` without TypeScript sources, the mock service and the tests.

## Tests

```
npm test
```

- `npm test` starts its own `ui5 serve` on port 8081, runs the QUnit and OPA5 tests in a headless browser through `ui5-test-runner`, and stops the server again.
- The unit tests are in `webapp/test/unit/`, the OPA5 journey and its page objects in `webapp/test/integration/`. `webapp/test/testsuite.qunit.html` lists both and runs them in a browser while `npm start` serves the app.
- **Browser:** Puppeteer downloads no browser. `.puppeteerrc.cjs` takes the first installed Edge or Chrome at their usual paths. For another browser, set `PUPPETEER_EXECUTABLE_PATH` to its executable.
- **Report:** the runner writes its report to `report/`, which git ignores. Pass `-- --report-dir <folder>` to write it elsewhere.

## Known advisories

> 📝 `npm audit` reported 42 advisories on 2026-12-22 (1 low, 25 moderate, 16 high), all in development tools: the UI5 CLI and its packages, the UI5 linter, the OData mock server and `ui5-tooling-transpile`. None of them ends up in `dist/`, and the test tools add none. npm's only fixes are breaking downgrades of `@ui5/cli` and `ui5-tooling-transpile`; the others have no fix yet.

## Notes

- **Empty required field:** an empty input in a required String field with a maximum length shows UI5's standard text for the length, such as "Enter a text with a maximum of 40 characters", not a text that says the field is required (UI Rule 6.5).
- **Leaving with unsaved changes:** the breadcrumb link to the order list asks before changes are dropped. The browser's Back button and a hash typed into the address bar are not intercepted; pending changes are dropped when the next order opens.
