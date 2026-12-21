# TYPESCRIPT — OData V4 example app in TypeScript

> **Lifecycle:** `ABAP CLOUD / MODERN CONTEXT`. An OData V4 app written in TypeScript; the rest of this guide is JavaScript on OData V2.

> 🚧 **Work in progress.** This folder holds the scaffold of the app; the screens follow.

This is the one folder in the guide that runs on its own: it has its own `package.json`, build and checks. It serves a local OData V4 mock, so it needs no backend and no SAP account.

## Versions

- **Runtime:** OpenUI5 1.148, `minUI5Version` 1.148.0.
- 1.148 is the long-term version of the cloud line. On-premise systems usually run an older version; see [`docs/UI-Development-Rules.md`](../docs/UI-Development-Rules.md#05-read-rule-examples-as-contextual-snippets), UI Rule 0.5.

## Run

```
cd TYPESCRIPT
npm ci
npm start
```

`npm start` serves the app with the OData V4 mock under `/odata/v4/orders/`.

## Checks

```
npm run typecheck
npm run lint
npm run ui5lint
npm run build
```

## Known advisories

> 📝 `npm audit` reports advisories in the development tools only: the UI5 CLI, the UI5 linter and the OData mock server. None of them ends up in `dist/`. For most of them npm's only fix is a major downgrade of `@ui5/cli`; the others have no fix yet.
