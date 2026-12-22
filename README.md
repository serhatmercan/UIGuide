# UIGuide — SAPUI5 Control & Pattern Reference

> A code-first SAPUI5 cookbook: **123 control folders**, Fiori Elements pages, OData/SAP Gateway
> examples and reusable formatter/binding patterns, collected across several years of enterprise
> SAP project work — written to be copied from, not read through.

**Start here → [`TOOLS/` control index (123 controls)](TOOLS/README.md)**

## Highlights

- **[`TOOLS/`](TOOLS/README.md)** — 123 control folders, each classified by control, library, file types and cookbook-vs-app in a single index table.
- **Fiori Elements** — Analytical List Page (`ANALYTICALLISTPAGE/`), List Report + Object Page extensions (`LISTREPORT/`), Overview Page (`OVERVIEWPAGE/`), and a controller extension (`EXTENSION/`), with their annotation XML.
- **OData / SAP Gateway** — `TOOLS/TREETABLE - GW/` carries the full stack: the UI5 TreeTable and the ABAP DPC/MPC extension source.
- **Reusable patterns** — `FORMAT/Formatter.js` (formatter library), `BIND/` (data-binding cookbook), `PROMISE/` (async patterns), `CUSTOMCONTROL/` (extending `sap.m.Table`).
- **Legacy *and* modern UI5 side by side** — deliberately preserved rather than modernized away (see [Legacy vs. modern patterns](#legacy-vs-modern-patterns)).
- **[`docs/UI-Development-Rules.md`](docs/UI-Development-Rules.md)** — the coding standard this repository applies to new and modified code.
- **[`TYPESCRIPT/`](TYPESCRIPT/README.md)** — a runnable OData V4 app in TypeScript (OpenUI5 1.148) with a local mock service, unit and integration tests; the worked example of UI Rules sections 8 and 21.

## How to use this repository

This is a reference, not a runnable project — there is no root `package.json` and no build. Find the
control or pattern in the [`TOOLS/` index](TOOLS/README.md) or the [Structure](#structure) table
below, open the folder, and copy the snippet into your own application.

The one exception is [`TYPESCRIPT/`](TYPESCRIPT/README.md), an app that runs on its own with a local
OData V4 mock, so it needs no backend and no SAP account:

```
cd TYPESCRIPT
npm ci
npm start
npm test
```

Two things to know before copying:

- **Shared `BaseController`.** Most controller snippets `sap.ui.define` a dependency on
  `com/serhatmercan/controller/BaseController`. That module lives in this repo at
  [`APPLICATION/BaseController.js`](APPLICATION/BaseController.js) — copy it alongside the snippet,
  or repoint the dependency at your own base controller. Snippets that call `getRouter()`,
  `getModel()`, `setModel()` or similar without defining them are relying on it.
- **Namespaces vary on purpose.** Examples were written across several years and carry different
  namespace conventions (`com.serhatmercan.*`, `com.sm.*`, and the placeholder `xxx.*`). They are
  left as-is rather than mass-renamed; substitute your own namespace when copying.

## What this is

A personal, code-first SAPUI5 reference built up over several years of real project work. It is a **cookbook**, not a tutorial: most folders are small, self-contained examples of one control or one pattern, with the "live" example next to a large block of commented-out alternatives (other attributes, other event handlers, other layouts) for quick copy-paste lookup. A smaller number of folders are runnable mini-apps demonstrating a full flow (navigation, a Fiori Elements extension, a Gateway-backed control, etc).

This repo spans multiple SAPUI5 generations on purpose. Legacy APIs (`sap.ui.getCore()`, `neo-app.json`, Smart Controls, older event-handler conventions) sit next to their modern equivalents deliberately, so both are preserved rather than "modernized away." Where a legacy pattern is used, it's labeled in a comment pointing at the modern equivalent elsewhere in the repo, rather than rewritten.

## Structure

| Folder | What it is |
|---|---|
| [`TOOLS/`](TOOLS/README.md) | One folder per SAPUI5 control (123 in total) — the bulk of the repo. See its own index for the full per-control breakdown (control, library, cookbook vs. app, notes). |
| `APPLICATION/` | Shared application shell: `Component.js`, `App.controller.js`/`.view.xml`, `BaseController.js`, `Main.controller.js`/`.view.xml`, `Object.controller.js`/`.view.xml` (routes `Object` with the key `Object/{ID}` and `ObjectCreate`), `NotFound`, `CRUD.js`, `model/formatter.js`, `manifest.json`, and fragments under `fragments/<area>/`. `Component.js` also requires `xxx/model/models` (the device model), which is not part of this snapshot. Treated as high-risk shared infrastructure — not modified casually. |
| `ANALYTICALLISTPAGE/` | Fiori Elements Analytical List Page: annotation.xml, manifest.json, and a CDS view definition (`CDS.txt`). |
| `ANNOTATION/` | Standalone OData annotation XML reference. |
| `BIND/` | Data-binding cookbook (`Bind.js` + a `Dialog.xml` binding example). |
| `CONTROLLER/` | Bare controller lifecycle/pattern reference. |
| `CSS/` | Custom CSS class usage with a view/controller/manifest to demonstrate it end to end. |
| `CUSTOMCONTROL/` | Example of extending `sap.ui.core.Control` (a custom `Table`). |
| `DEPLOYMENT/` | `ui5.yaml` / `ui5-deploy.yaml` build & deploy config, plus `webapp/index.html`. `.env`/`.env.example` hold deployment credentials — `.env` is git-ignored; see `.env.example` for the expected shape. |
| `DOCUMENT/` | File/document handling: `UPLOADCOLLECTION` and `UPLOADSET` control examples. |
| `EXTENSION/` | A Fiori Elements controller extension example (`CV_ATTACHMENT_SRV`), including its own `manifest.json`/`neo-app.json`. |
| `FORMAT/` | `Formatter.js` — a large library of reusable formatter functions, paired with `Formatter.xml` showing them bound in views. |
| `JSON/` | `JSONModel` usage reference. |
| `LISTREPORT/` | Fiori Elements List Report extensions: custom filters, controller extensions, annotations. |
| `MANIFEST/` | `manifest.json` structure reference with a minimal controller. |
| `OVERVIEWPAGE/` | Fiori Elements Overview Page: annotation.xml + manifest.json. |
| `PAGE/` | OData association (`ASSOCIATION/`) and routing (`NAVIGATION/`) mini-apps. |
| `PROMISE/` | `Promise`/async patterns reference. |
| `TEMPLATE/` | Minimal controller+view scaffold used as a starting point for new examples. |
| [`TYPESCRIPT/`](TYPESCRIPT/README.md) | Runnable OData V4 app in TypeScript: order list, order page with edit, create and approve, a V4 `BaseController` of its own, the fe-mockserver as local service, QUnit and OPA5 tests. Its own `package.json`, `tsconfig.json` and build; the only folder with them. |
| `UI5/` | Misc. core UI5 references: expression binding, `sap.m.MessageBox`-adjacent `Message.js`, `Path.js`, `Shell.js`, plus `BindingDiagnostics.js`, a DevTools console snippet that inventories OData list bindings. |
| `docs/` | [`UI-Development-Rules.md`](docs/UI-Development-Rules.md) — the coding-standard rules this repo's *new* code follows (not retroactive — see below). |

### TOOLS folder-naming suffixes

A handful of `TOOLS/` folder names carry a deliberate `" - <suffix>"` marker distinguishing which library or backend flavor of a control the folder covers — this is intentional and preserved as-is, not a naming inconsistency:

- `" - UI"` — `sap.ui.table`-based (e.g. `GRIDTABLE - UI`, `TREETABLE - UI`)
- `" - M"` — `sap.m`-based (e.g. `RESPONSIVETABLE - M`, `SEMANTICPAGE - M`)
- `" - F"` — `sap.f`-based (e.g. `SEMANTICPAGE - F`)
- `" - GW"` — SAP Gateway/OData-backed (e.g. `TREETABLE - GW`)

`MICROCHART-` (no surrounding spaces) is a separate, unrelated prefix distinguishing chart-type variants, e.g. `MICROCHART-BULLET` vs. `MICROCHART-COLUMN`.

### Namespace conventions

Examples use more than one namespace convention — `com.serhatmercan.*` (the most common),
`com.sm.*`, and the placeholder `xxx.*`. This is historical: the examples were written across
several years and different project conventions, and they are kept as written rather than
mass-renamed, for the same reason legacy APIs are kept (see below). Nothing depends on the
namespace being uniform — each folder is self-contained — so substitute your own when copying.

## Legacy vs. modern patterns

`docs/UI-Development-Rules.md` states the rules for **new and modified** code. It is explicitly not retroactive: existing examples that predate a rule (e.g. `sap.ui.getCore()` lookups, `sap.ui.controller()` factories) are kept as historical reference and labeled with a comment pointing at the modern equivalent elsewhere in the repo, rather than being rewritten to match current style. Uses of an API that the SAPUI5 API Reference marks deprecated carry the one-line comment `// Legacy Pattern: <old API> (deprecated since <version>) — use <replacement>, see UI Rule <n.m>` (the same text in an XML comment in views and fragments); a feature that depends on the release carries `// VERSION-DEPENDENT: <feature>.` If you're looking for "the current recommended way," follow the comment pointers or the non-legacy-labeled examples.

### SAP BTP Neo routing examples

`APPLICATION/` and `EXTENSION/CV_ATTACHMENT_SRV/` contain `neo-app.json` files from SAP BTP
Neo-era application development. They are intentionally preserved as historical references for
destination routing, SAPUI5 resource configuration, and S/4HANA reuse-library integration.

For new application architectures, evaluate the routing and deployment model appropriate to the
target SAP BTP runtime instead of treating these files as current project templates. Destination
names in these files are placeholders.

## Compatibility

APPLICATION's `manifest.json` declares minUI5Version 1.118.0, the release that introduced `sap/ui/core/Messaging`, the newest API the app uses (raised from 1.65.6 in `c73c7f9`). Its `neo-app.json`, kept as a Neo-era historical reference, still pins 1.71.47; the two are not reconciled. Verify against your own target release, and don't read the `neo-app.json` number as authoritative or use it to justify a deprecation claim anywhere else in the repo.

`TYPESCRIPT/` runs on OpenUI5 1.148 (`minUI5Version` 1.148.0), the long-term line of the cloud releases; on-premise systems usually run an older version, see UI Rule 0.5 in [`docs/UI-Development-Rules.md`](docs/UI-Development-Rules.md#05-read-rule-examples-as-contextual-snippets).

## Review status

This repo has not had a uniform pass — different areas have gotten different levels of scrutiny, and the buckets below say which. Historical work is verifiable via `git log --name-only` against each commit named.

**Line-by-line reviewed and fixed** — read in full, with deterministic defects found and corrected (module loading, broken bindings, malformed markup, wrong OData key names):

- `APPLICATION/` — `4ebb6c4`, `f5f1267`, `817ef66`
- `BIND/`, `CONTROLLER/` — `37ff62e`
- `FORMAT/` — `6d55e68`, `37ff62e`, `d92a02d`
- `CSS/`, `MANIFEST/`, `PAGE/` (both `ASSOCIATION/` and `NAVIGATION/`), `PROMISE/` — `9c5ebf4`
- `JSON/`, `UI5/Path.js`, `OVERVIEWPAGE/annotation.xml`
- `DEPLOYMENT/` — configuration read; no credentials (`.env` is untracked by design and deliberately not read). A client number in `ui5.yaml` was missed in the first review and is now the placeholder `<client>`
- 21 of the 123 `TOOLS/` folders — `BUTTON`, `CSSGRID`, `DIALOG`, `GRIDLIST`, `GRIDTABLE - UI`, `INPUT`, `LIST`, `LISTSELECTOR`, `MESSAGEPOPOVER`, `MULTIINPUTTOKEN`, `POPOVER`, `RESPONSIVETABLE - M`, `RICHTEXTEDITOR`, `SEMANTICPAGE - F`, `SEMANTICPAGE - M`, `SMARTFILTERBAR`, `SMARTMULTIINPUT`, `SPLITTER`, `TREETABLE - GW`, `TREETABLE - UI`, `VIEWSETTINGSDIALOG` — the earlier fifteen under `3b0273b`, `d92a02d`

**Line-by-line reviewed, no defects found**:

- `TEMPLATE/` — `View.xml` confirmed an intentional fragment scaffold rather than a mis-rooted view
- `UI5/Message.js`, `UI5/ExpressionBinding.xml`

**Reviewed with intentionally deferred semantic/documentation findings** — usable as reference, but what remains needs author or domain intent rather than a mechanical fix:

- `ANNOTATION/` — reviewed and deterministic defects fixed; two annotations still need a business decision (contradictory `UI.Hidden` values, and which field `UI.HeaderInfo` `Title` should carry)
- `DOCUMENT/UPLOADCOLLECTION/` — reviewed and deterministic defects fixed; `_getSingleData` has no definition anywhere in this repo and its provenance is unresolved
- `DOCUMENT/UPLOADSET/` — reviewed; a foreign fragment namespace, mixed control-lookup styles and a duplicated `setSource` are recorded as observations
- `LISTREPORT/` — `annotation.xml` and `manifest.json` reviewed and fixed (ObjectPage controller-extension registration, `Measures` alias declaration); `Measures.Unit` vs `Measures.ISOCurrency` remains an open semantic choice. The remaining files in the folder are not line-by-line reviewed.
- `TOOLS/TABCONTAINER` — active markup is valid; a trailing documentation comment contains a token XML cannot represent inside a comment
- `TOOLS/PROCESSFLOW` — the decorative logo assets are not shipped; the example renders without them

The last two were inspected for those specific findings, not read line by line. The `minUI5Version` / `neo-app.json` mismatch under [Compatibility](#compatibility) is also unresolved by design.

**Phase 2 changes** — deterministic fixes and legacy labels made under [`docs/UI-Development-Rules.md`](docs/UI-Development-Rules.md) after the buckets above were set. Every changed file keeps its bucket; a change is not a full re-read, and none of it was run against a live system. Each range is inclusive (oldest–newest) and lists every file it touched:

- Batch 1, small fixes — `3258dbd`–`c4e8d8f` (11 commits): `APPLICATION/manifest.json` (`bypassed`), `APPLICATION/Object.controller.js`, `APPLICATION/fragments/dialog/InformationItem.fragment.xml`, `APPLICATION/i18n.properties`, `APPLICATION/CRUD.js` and `PROMISE/Promise.js` (i18n key `errorOccurred`), `CUSTOMCONTROL/Table.js`, `CUSTOMCONTROL/Table.xml`, `TOOLS/SMARTTABLE/SmartTable.js`, `TOOLS/SPREADSHEET/Spreadsheet.js`, `TOOLS/HTML/Html.js`
- Batch A, APPLICATION routing and error handling — `09e9387`–`d3d47c6` (12 commits): fragments moved from `fragments/view/<area>` to `fragments/<area>`; route `Object` with the key `Object/{ID}` and a separate `ObjectCreate` route; `minUI5Version` 1.118.0; `BaseController.showError` (no public signature changed); `MessageItem` instead of `MessagePopoverItem`. Files: `APPLICATION/` (`BaseController.js`, `CRUD.js`, `Main.controller.js`, `Object.controller.js`, `Object.view.xml`, `manifest.json`, `fragments/`), `CUSTOMCONTROL/Table.js`, `PROMISE/Promise.js`, `TOOLS/MESSAGEPOPOVER/Controller.js`, `TOOLS/SMARTTABLE/SmartTable.js`, `docs/UI-Development-Rules.md`
- Batch B, security (UI Rules 13.2–13.7) — `1f75ecc`–`6f7d4cb` (9 commits): encoded `<iframe>` sources, URL checks before `openWindow`, CSRF token from `securityTokenAvailable`, logout removes only the app's own storage keys, and a declarative example in `TOOLS/RICHTEXTEDITOR/RichTextEditor.xml`. Files: `DOCUMENT/UPLOADCOLLECTION/Document.js`, `TOOLS/FILEUPLOADER/FileUploader.js`, `TOOLS/GENERICTILE/GenericTile.js`, `TOOLS/HORIZONTALLAYOUT/HorizontalLayout.js`, `TOOLS/HTML/Html.js`, `TOOLS/LINK/Link.js`, `TOOLS/RICHTEXTEDITOR/RichTextEditor.xml`, `TOOLS/SLIDETILE/SlideTile.js`, `UI5/Shell.js`
- Batch C, fixes — `1fbdd6c`–`fb2af9a` (8 commits): `TOOLS/RESPONSIVETABLE - M/Responsive.js` (`openWindow`), `DOCUMENT/UPLOADSET/Document.js` (`securityTokenAvailable`), `APPLICATION/Main.controller.js` and `APPLICATION/Object.controller.js` (one formatter path, `resetChanges`), the two `APPLICATION/fragments/` files with a `smartForm:Group` (deprecated `label` removed), `TOOLS/HTML/Html.js` (`EventBus` and `Fragment` required), `docs/UI-Development-Rules.md`
- Batch C, labels — `9d8de26`–`7fad411` (34 commits, comment-only, one per folder): uses of APIs that the SAPUI5 1.148 API Reference marks deprecated, as found by the UI5 linter (`no-deprecated-api`) and a grep for the APIs named in the rules, carry a `Legacy Pattern` comment; uses outside that search may remain unlabeled (see [Legacy vs. modern patterns](#legacy-vs-modern-patterns)). Folders: `BIND/`, `CONTROLLER/`, `CUSTOMCONTROL/`, `DOCUMENT/UPLOADCOLLECTION/`, `DOCUMENT/UPLOADSET/`, `EXTENSION/CV_ATTACHMENT_SRV/`, `FORMAT/`, `LISTREPORT/`, `PAGE/NAVIGATION/`, `UI5/` and 24 `TOOLS/` folders (listed in the Notes column of [`TOOLS/README.md`](TOOLS/README.md))
- Batch E1, small content fixes — `56e41cf`–`9e42dd4` (12 commits): `APPLICATION/formatter.js` moved to `APPLICATION/model/formatter.js` (the path both controllers require) and the README `APPLICATION/` row; placeholder-image comments in `TOOLS/CAROUSEL/Carousel.js`, `TOOLS/NETWORKGRAPH/NetworkGraph.js` and `TOOLS/IMAGE/Image.xml`, which also gained an `Image` with `alt` and `decorative="false"`; `FORMAT/Formatter.xml` (types through `core:require`, locale styles instead of fixed patterns); `EXTENSION/CV_ATTACHMENT_SRV/i18n.properties` in English; `TOOLS/DIALOG/Dialog.js` (`createDialogII` where an id and a module are passed); `TOOLS/RICHTEXTEDITOR/RichTextEditor.xml` (`{Message}`); `deleteCreatedEntry` replaced by `resetChanges` in `BIND/Bind.js`, `TOOLS/GRIDTABLE - UI/Grid.js` and `TOOLS/RESPONSIVETABLE - M/Responsive.js`
- Batch E2, error handling (UI Rule 9.1) — `6a52340`–`28116e9` (11 commits): every `catch` that was empty or held only `// Handle Error` now calls `this.showError(oError)`, except two cosmetic steps that log with `Log.error` (`TOOLS/HTML/Html.js`, `TOOLS/LISTSELECTOR/ListSelector.js`) and two SmartField lookups that ignore exactly a 404. Files: `APPLICATION/CRUD.js` (also the save example, `showError` instead of a toast), `APPLICATION/Object.controller.js`, `DOCUMENT/UPLOADCOLLECTION/Document.js`, `DOCUMENT/UPLOADSET/Document.js`, `PROMISE/Promise.js`, `TOOLS/FLEXIBLECOLUMNLAYOUT/` (both detail controllers), `TOOLS/SMARTFIELD/SmartField.js`, `TOOLS/SMARTFILTERBAR/SmartFilterBar.js`, `TOOLS/FORMATTEDTEXT/FormattedText.xml` (`{Message}`), `docs/UI-Development-Rules.md` (9.1)
- Batch E2b, open points of E2 — `e487c0d`–`59f2728` (5 commits): `onFireToShowMessages` moved from `finally` to the end of `try`, so a failed request shows only `showError` (`APPLICATION/CRUD.js`, `APPLICATION/Object.controller.js`, `PROMISE/Promise.js`); the error toast after `onCreate` in `APPLICATION/CRUD.js` now calls `showError`; `TOOLS/FLEXIBLECOLUMNLAYOUT/` requires the shared BaseController by its full module path; `CLAUDE.md` example comment
- Batch E2c, last small items — `2fc562b`–`5c9abc1` (10 commits): the error toast after `onCreate` in `PROMISE/Promise.js` now calls `showError`; the shared BaseController is required by its full module path in `CONTROLLER/Controller.js`, `JSON/JSON.js`, `MANIFEST/Main.controller.js`, `TOOLS/MESSAGEPOPOVER/App.js`, `TOOLS/PLANNINGCALENDAR/PlanningCalendar.js`, `TOOLS/SEMANTICMASTERPAGE/App.controller.js`, `TOOLS/SPLITAPP/SplitApp.js` and `TOOLS/TILECONTAINER/TileContainer.js`, so `./BaseController` remains only in `APPLICATION/`; `CLAUDE.md` note updated
- Batch E3, OData V4 app in TypeScript — `4555e01`–`4b1d05d` (18 commits): the new folder `TYPESCRIPT/` (tooling, app shell, V4 BaseController, routing, order list and page, edit, create and approve, fe-mockserver scripts, `OrderRules` with unit tests, OPA5 journey, `ui5-test-runner`); no file outside `TYPESCRIPT/` changed

**Added under the current rules, not run against a live system**:

- `UI5/BindingDiagnostics.js` — written to `docs/UI-Development-Rules.md` and read in full, but never executed in a running UI5 application
- `TYPESCRIPT/` (41 files) — written under these rules in batch E3. What ran: `tsc --noEmit`, ESLint with typescript-eslint and the UI5 linter without findings; `ui5 build`; the QUnit tests (10/10) and OPA5 tests (3/3) headless in Edge through `ui5-test-runner`; scripted headless browser scenarios (edit, save, cancel, add and delete items, create, approve, input rules, backend errors) against the fe-mockserver. Not run against a live system or a real OData service

**Classified/scanned only — not line-by-line reviewed**:

- The remaining 102 `TOOLS/` folders — catalogued by control, library and file type in [`TOOLS/README.md`](TOOLS/README.md)
- `ANALYTICALLISTPAGE/`, `CUSTOMCONTROL/`, `EXTENSION/`

These were scanned repository-wide for high-value risks — secrets, customer or system identifiers, malformed markup, AMD dependency/parameter alignment, merge-conflict markers and broken local references — but were not read line by line. Don't read "not flagged" as "verified clean" for anything in this bucket.

Across every bucket, legacy APIs and commented-out alternatives were left in place deliberately: this is a multi-generation SAPUI5 reference, and the older form is frequently the point of the example. Deterministic defects were corrected; legacy patterns were not modernized.

## Related guides

| Guide | Focus |
|---|---|
| [ABAPGuide](https://github.com/serhatmercan/ABAPGuide) | ABAP language and techniques, classic to modern |
| [CDSGuide](https://github.com/serhatmercan/CDSGuide) | ABAP CDS, structured route through both generations |
| [CDS-Cookbook](https://github.com/serhatmercan/CDS-Cookbook) | CDS and AMDP pattern library |
| [GWGuide](https://github.com/serhatmercan/GWGuide) | SAP Gateway: SEGW and OData V2 |
| **UIGuide** (this repository) | SAPUI5 and Fiori control and pattern reference |
| [JSGuide](https://github.com/serhatmercan/JSGuide) | Plain JavaScript and browser APIs |
| [PYGuide](https://github.com/serhatmercan/PYGuide) | Python reference with verified outputs |

## Author

**Serhat Mercan** — SAP BTP & AI Technical Lead | Generative AI for SAP | ABAP & SAP Fiori/UI5

- LinkedIn: [serhat-mercan](https://www.linkedin.com/in/serhat-mercan/)
- E-mail: serhatmercan94@gmail.com
- GitHub: [serhatmercan](https://github.com/serhatmercan)

## License

MIT — see [`LICENSE`](LICENSE). This covers the example code and notes in this repository only. SAPUI5, Fiori, and related APIs, controls, and trademarks referenced throughout remain the property of SAP SE; this repo does not grant any rights to them.
