# UI Development Rules — compact

One line per rule. Cite rules by number (UI Rule 6.4). Apply them to new and changed SAPUI5 and Fiori code: controllers, views, fragments, data binding, Fiori elements extensions and the UI side of OData services.

Generated from `docs/UI-Development-Rules.md` and the "Find It Fast" table of `README.md` of UIGuide (https://github.com/serhatmercan/UIGuide) by `scripts/build_compact_rules.py`; do not edit by hand. The rules document holds the binding text and the reasons, the cookbook files the examples. Section 20 holds the example project profiles of `APPLICATION/` and `TYPESCRIPT/` and has no rules.

Markers in brackets: a lifecycle label, such as "(LEGACY / HISTORICAL REFERENCE)", says how current the technology of a section or rule is; a legacy rule names what replaces it. "(version-dependent)" marks a rule about a feature that not every UI5 version has; check it against the minimum version of the app (UI Rule 1.1). "(verify)" marks a rule with a statement that is not yet confirmed, "(withdrawn)" a rule that no longer applies.

Scope: SAPUI5 in JavaScript, mostly on OData V2. Legacy APIs and commented-out alternatives in the examples are kept on purpose; never modernize them for style. `TYPESCRIPT/` is the example of OData V4 and TypeScript (OpenUI5 1.148). Version 1.120 is the last long-term version that on-premise systems commonly run; a feature introduced after it is labelled `VERSION-DEPENDENT` (UI Rules 0.5, 1.3).

BaseController: every controller extends one shared BaseController through its full module path; in this guide it is `com/serhatmercan/controller/BaseController` (`APPLICATION/BaseController.js`). Copy it into your app once and adapt its namespace; do not write a second one, and keep its public signatures stable (UI Rules 4.1, 4.7). `TYPESCRIPT/` has its own V4 BaseController, `com/serhatmercan/orders/controller/BaseController`.

Labels in the code: the lifecycle labels are `CURRENT / RECOMMENDED`, `CLASSIC BUT STILL RELEVANT`, `LEGACY / HISTORICAL REFERENCE`, `VERSION-DEPENDENT` and `ABAP CLOUD / MODERN CONTEXT`. A comment `// Legacy Pattern: <API> — <modern equivalent>` marks legacy code that stays as it is; write new code with the modern equivalent it names. `// VERSION-DEPENDENT:` and `// NOT A RELEASED API` mark code to check in your system.

Other guides (UI Rule 0.3): the OData service side follows GWGuide (https://github.com/serhatmercan/GWGuide/blob/master/ai/AGENTS.md), CDS annotations follow CDSGuide (https://github.com/serhatmercan/CDSGuide/blob/master/ai/AGENTS.md), plain JavaScript follows JSGuide (https://github.com/serhatmercan/JSGuide).

## 0 Purpose and Status
- 0.1 Treat this document as the team rule set for UI5 and Fiori code
- 0.2 Apply the rules to new and modified code; keep legacy examples as labelled content
- 0.3 Follow the sibling guides for backend, service and plain JavaScript topics
- 0.4 Cite rules by number
- 0.5 Read rule examples as contextual snippets

## 1 Versions, Lifecycle and Technology Choice
- 1.1 Know the minimum UI5 version of the app, and use nothing newer (version-dependent)
- 1.2 Use no deprecated API in new code; only the API Reference decides what is deprecated
- 1.3 Label release-dependent behaviour and unreleased APIs; never guess (version-dependent)
- 1.4 Call only public APIs: no `_` members, no inner DOM of controls
- 1.5 Choose the OData model by the service: V4 for new services, V2 for existing ones
- 1.6 Choose Fiori elements before freestyle, and standard controls before custom controls
- 1.7 Use smart controls only in OData V2 apps; do not start a V4 app with them (CLASSIC BUT STILL RELEVANT)

## 2 Naming and Language
- 2.1 Prefix variables by type
- 2.2 Name arrays in the plural and Booleans as a statement
- 2.3 Start event handlers with `on`, name methods after the business action, and give internal methods no `on`
- 2.4 Write names, comments and keys in English
- 2.5 Name files, folders and namespaces by the naming table

## 3 Modules and Manifest
- 3.1 Declare every dependency in `sap.ui.define`; use no global `sap.*` names
- 3.2 Load views, fragments, components and libraries asynchronously (version-dependent)
- 3.3 Describe libraries, models and routing in `manifest.json`, not in code
- 3.4 Write modern JavaScript within the supported language level (version-dependent)
- 3.5 Replace `jQuery.sap.*` and global `jQuery` with UI5 modules or browser APIs (LEGACY / HISTORICAL REFERENCE)

## 4 Controllers
- 4.1 Extend the shared BaseController through its full module path
- 4.2 Order methods as lifecycle, event handlers, internal methods
- 4.3 Keep handlers short; move logic and data access into modules
- 4.4 Keep UI state in a model, not in controller fields
- 4.5 Release in `onExit` what the controller created or attached
- 4.6 Wait for events and promises, never for a `setTimeout`
- 4.7 Add to BaseController only what several controllers use, and keep its signatures stable

## 5 Views, Fragments and Dialogs
- 5.1 Define the UI in XML; create controls in code only where the content is dynamic
- 5.2 Declare every namespace prefix, and give each XML file one root
- 5.3 Give controls a stable `id`, and treat it as part of the app's public API
- 5.4 Write attributes in the fixed order, and no comments in production XML
- 5.5 Split large views into fragments by area
- 5.6 Load fragments with the controller's `loadFragment`, and keep the reference
- 5.7 Give every dialog one owner and one defined end of life

## 6 Data Binding and JSON Models
- 6.1 Bind properties; do not read or set control values in code
- 6.2 Use a `JSONModel` for UI state, not as a copy of OData
- 6.3 Change model data through the model API with a new array or object, never in place
- 6.4 Use expression binding for short conditions and a pure formatter for the rest
- 6.5 Use binding types with constraints for values the user edits
- 6.6 Keep constants in one place: a constants model or module

## 7 OData V2 (CLASSIC BUT STILL RELEVANT)
- 7.1 Bind lists and objects; call `read` only when no binding fits
- 7.2 Build entity paths with `createKey`, never by joining strings
- 7.3 Wait for `metadataLoaded` before code that needs metadata
- 7.4 Wrap model calls in a promise once, and await them with `try`/`catch`
- 7.5 Decide on submit or reset for every pending change, including entries from `createEntry`
- 7.6 Keep `$batch` on, and put changes that belong together in one change set
- 7.7 Send clean payloads: no `__metadata`, values in the format of their Edm type

## 8 OData V4 (ABAP CLOUD / MODERN CONTEXT)
- 8.1 Work through bindings and contexts; do not rebuild the V2 CRUD helpers
- 8.2 Let the model derive `$select` and `$expand` from the bindings
- 8.3 Create, change and delete through the list binding and the context
- 8.4 Call actions and functions through operation bindings (version-dependent)
- 8.5 Control with update groups when changes are sent

## 9 Messages, Errors and Confirmation
- 9.1 Never swallow an error: no empty `catch`
- 9.2 Show the backend message first, and an i18n text when there is none
- 9.3 Collect messages in the central message model and show them in a message popover
- 9.4 Choose the message control by weight: toast, strip, popover, box
- 9.5 Ask for confirmation before an action that destroys data or cannot be undone
- 9.6 Show busy state on the control that waits, in one way per app

## 10 Texts and Formatting
- 10.1 Take every visible text from i18n
- 10.2 Take field labels from the service metadata first
- 10.3 Write sorted English keys with a text-type comment, and keep the default file in English
- 10.4 Use placeholders in whole sentences; never join text fragments
- 10.5 Format dates, numbers and amounts with locale-aware types, not by hand

## 11 Layout and Theming
- 11.1 Choose the page control by floorplan: dynamic page, object page, flexible column layout
- 11.2 Choose the table by use: `sap.m.Table` for mixed content and phones, `sap.ui.table` for many rows on desktop
- 11.3 Build responsive screens: no fixed pixel sizes, content density from the component
- 11.4 Use UI5 classes and theme parameters before own CSS; never style through the DOM or override `.sapM…` classes (version-dependent)

## 12 Accessibility
- 12.1 Connect every input to a label
- 12.2 Give icon-only buttons a tooltip and meaningful images an `alt` text
- 12.3 Never show a state by colour alone
- 12.4 Keep every function usable by keyboard, and set the focus on purpose
- 12.5 Give pages, tables and dialogs a title that screen readers can find

## 13 Security
- 13.1 Treat client-side checks as convenience; the backend decides
- 13.2 Show untrusted text only through controls that escape it; never build HTML from strings
- 13.3 Sanitize HTML before it reaches `FormattedText`, `core:HTML` or a rich text editor
- 13.4 Keep the app compatible with a strict CSP: no inline script, no `eval` (version-dependent)
- 13.5 Let the OData model handle the CSRF token; pass it on only for uploads
- 13.6 Check a URL before opening it, and send no user data to third parties
- 13.7 Put no credentials, hosts or personal data into code, logs, URLs or browser storage

## 14 Routing and Launchpad
- 14.1 Navigate through the router, with matching names for route, target and view
- 14.2 Put the object key into the route, so that a reload or a shared link works
- 14.3 Handle an unknown route and a missing object with a not-found page
- 14.4 Navigate to other apps by intent through the launchpad service, and handle its absence (version-dependent)
- 14.5 Declare inbound intents in the manifest, and read start parameters from the component

## 15 Fiori Elements, Annotations and Smart Controls
- 15.1 Use Fiori elements for OData V4 in new apps; keep the V2 templates for existing ones (ABAP CLOUD / MODERN CONTEXT)
- 15.2 Keep UI annotations in CDS; use a local annotation file only for what one app needs
- 15.3 Extend in this order: annotation, manifest setting, extension point, controller extension
- 15.4 Write controller extensions with the extension API of the template's generation, not with `sap.ui.controller` (version-dependent)
- 15.5 Use the extension API instead of generated control IDs
- 15.6 Configure smart controls through annotations and their documented events, such as `beforeRebindTable` (CLASSIC BUT STILL RELEVANT)

## 16 Performance
- 16.1 Measure before you optimise
- 16.2 Page long lists by growing or scrolling; do not raise `setSizeLimit`
- 16.3 Request only the fields and expansions the screen shows
- 16.4 Filter, sort and count on the server
- 16.5 Ship a component preload, and load rarely used libraries on demand
- 16.6 Do not force a refresh or a re-rendering; let the binding update the screen

## 17 Testing
- 17.1 Write unit tests for formatters, types and modules (version-dependent)
- 17.2 Cover the main user journeys with integration tests
- 17.3 Test against a mock service with neutral data, never with business data

## 18 Custom Controls
- 18.1 Write a custom control only when no standard control or composition fits, and use only the public API of the parent
- 18.2 Render through the current renderer API, which escapes text

## 19 Quality Gates, Deployment and AI Assistance
- 19.1 Release nothing that fails the syntax check, the linters or the tests
- 19.2 Claim a check only after it ran, and record it without system data
- 19.3 Keep credentials out of the deployment configuration; read them from the environment
- 19.4 Treat `neo-app.json` as history; choose routing for the target BTP runtime (LEGACY / HISTORICAL REFERENCE)
- 19.5 Review generated UI code against a checklist of these rules

## 21 TypeScript
- 21.1 Write UI5 modules as ES modules; let the build create `sap.ui.define`
- 21.2 Use the type definitions of your runtime line, and pin them
- 21.3 Switch on `strict`, and resolve the namespace with `moduleResolution: "bundler"` and `paths` (version-dependent)
- 21.4 Give models, controls and the component their type where you fetch them
- 21.5 Type event handlers with the generated event types
- 21.6 Name each class with `@name` for the transformer
- 21.7 Check types and lint as steps of their own; the build only removes the types
- 21.8 Generate the interfaces of custom controls in TypeScript

## Where to look

The files for a topic, and the rule sections that govern it. Paths are relative to the root of UIGuide. In a project that copied this file, read them under `../UIGuide/` when the guide is cloned next to the project, or under https://github.com/serhatmercan/UIGuide/blob/master/.

- The rule set: versions, lifecycle labels, naming, citing rules, sibling guides: docs/UI-Development-Rules.md (rule sections 0, 1, 2)
- Project profiles: decisions each app writes down, with `APPLICATION/` and `TYPESCRIPT/` as examples: docs/UI-Development-Rules.md (rule section 20)
- Controls, one folder each: index by control, library, cookbook or app: TOOLS/README.md (rule sections 5, 11, 12)
- Shared app shell (OData V2): component, manifest, BaseController and its helpers: APPLICATION/Component.js, APPLICATION/manifest.json, APPLICATION/BaseController.js (rule sections 3, 4)
- List and object page with routing, fragments by area, dialogs and messages: APPLICATION/Main.controller.js, APPLICATION/Object.controller.js, APPLICATION/Object.view.xml, APPLICATION/NotFound.controller.js (rule sections 5, 9, 14)
- OData V2 create, read, update, delete and function calls through promises: APPLICATION/CRUD.js, PROMISE/Promise.js (rule sections 7, 9)
- Texts and formatters of the app: APPLICATION/i18n.properties, APPLICATION/model/formatter.js (rule section 10)
- Formatter library, bound in views: FORMAT/Formatter.js, FORMAT/Formatter.xml (rule sections 6, 10)
- Data binding: element binding, binding a dialog to a context: BIND/Bind.js, BIND/Dialog.xml (rule section 6)
- JSON models for UI state: JSON/JSON.js, APPLICATION/JSON.js (rule section 6)
- Expression binding, binding paths, OData messages, language and logout in the launchpad: UI5/ExpressionBinding.xml, UI5/Path.js, UI5/Message.js, UI5/Shell.js (rule sections 6, 9, 13)
- Console snippet that lists the OData list bindings of a running app: UI5/BindingDiagnostics.js (rule section 16)
- Controller lifecycle and a scaffold for new examples: CONTROLLER/Controller.js, TEMPLATE/Controller.js, TEMPLATE/View.xml (rule sections 4, 5)
- `manifest.json`: models, routing, libraries: MANIFEST/Manifest.json, MANIFEST/Main.controller.js (rule section 3)
- Navigation with parameters, and pages over an OData association: PAGE/NAVIGATION/Navigation.js, PAGE/NAVIGATION/Manifest.json, PAGE/ASSOCIATION/Main.js, PAGE/ASSOCIATION/Object.js (rule section 14)
- Own CSS classes and theme: CSS/Style.css, CSS/View.xml, CSS/Manifest.json (rule section 11)
- Custom control that extends a standard table: CUSTOMCONTROL/Table.js, CUSTOMCONTROL/Main.js (rule section 18)
- Tables: `sap.m.Table` and `sap.ui.table`: TOOLS/RESPONSIVETABLE - M/Responsive.js, TOOLS/GRIDTABLE - UI/Grid.js (rule sections 11, 16)
- Dialogs, confirmation and the message popover: TOOLS/DIALOG/Dialog.js, TOOLS/DIALOG/ConfirmDialog.xml, TOOLS/MESSAGEPOPOVER/Controller.js (rule sections 5, 9)
- HTML, rich text, links and uploads: escaping, URL checks, CSRF token: TOOLS/HTML/Html.js, TOOLS/RICHTEXTEDITOR/RichTextEditor.xml, TOOLS/LINK/Link.js, TOOLS/FILEUPLOADER/FileUploader.js (rule section 13)
- File upload with `UploadSet` and the older `UploadCollection`: DOCUMENT/UPLOADSET/Document.js, DOCUMENT/UPLOADCOLLECTION/Document.js (rule sections 9, 13)
- Smart controls in OData V2 apps: TOOLS/SMARTTABLE/SmartTable.js, TOOLS/SMARTFILTERBAR/SmartFilterBar.js (rule section 15)
- Fiori elements List Report and Object Page: annotations, custom filter, controller extensions: LISTREPORT/manifest.json, LISTREPORT/annotation.xml, LISTREPORT/ListReportExt.controller.js (rule section 15)
- Fiori elements Analytical List Page, Overview Page and a local annotation file: ANALYTICALLISTPAGE/annotation.xml, OVERVIEWPAGE/annotation.xml, ANNOTATION/Annotation.xml (rule section 15)
- Controller extension of a Fiori elements app: EXTENSION/CV_ATTACHMENT_SRV/Controller.js, EXTENSION/CV_ATTACHMENT_SRV/manifest.json (rule section 15)
- Build and deployment configuration: DEPLOYMENT/ui5.yaml, DEPLOYMENT/ui5-deploy.yaml, DEPLOYMENT/webapp/index.html (rule sections 13, 19)
- OData V4 app in TypeScript: run, checks, tests: TYPESCRIPT/README.md, TYPESCRIPT/package.json (rule sections 19, 21)
- OData V4: bindings and contexts, create, edit, actions, update groups, messages: TYPESCRIPT/webapp/controller/BaseController.ts, TYPESCRIPT/webapp/controller/OrderList.controller.ts, TYPESCRIPT/webapp/controller/Order.controller.ts, TYPESCRIPT/webapp/view/Order.view.xml (rule sections 8, 9)
- TypeScript setup: `tsconfig.json`, linting, build: TYPESCRIPT/tsconfig.json, TYPESCRIPT/eslint.config.mjs, TYPESCRIPT/ui5.yaml (rule section 21)
- Unit and integration tests against a mock OData V4 service: TYPESCRIPT/webapp/test/unit/model/OrderRules.qunit.ts, TYPESCRIPT/webapp/test/integration/OrderJourney.ts, TYPESCRIPT/webapp/localService/data/Orders.js (rule section 17)
