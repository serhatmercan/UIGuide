# UI Development Rules

> 📝 **Status:** Draft complete: sections 0–21 written and verified.

## 0 Purpose and Status

### 0.1 Treat this document as the team rule set for UI5 and Fiori code

These rules cover what UIGuide teaches: SAPUI5 controllers, views, fragments and data binding, Fiori elements extensions, and the use of OData services from the UI. They are numbered so that reviews can cite them instead of arguing from taste. The examples are JavaScript. [Section 21](#21-typescript) covers TypeScript, with the example app in [`TYPESCRIPT/`](../TYPESCRIPT/README.md).

Facts about UI5 come from SAP's documentation and API Reference on [ui5.sap.com](https://ui5.sap.com/). When a rule and the documentation disagree on a fact, the documentation wins and the rule gets fixed. This is the same principle as [ABAPGuide Rule 0.1](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#01-treat-this-document-as-the-team-rule-set-for-abap-code). A rule that rests on team practice says so: *This is a team rule.*

A rule without a label is `CURRENT / RECOMMENDED`. Only the other labels are written out:

| Label | Meaning here |
|---|---|
| `CLASSIC BUT STILL RELEVANT` | Maintained and extended in existing apps, not the first choice for a new one |
| `LEGACY / HISTORICAL REFERENCE` | Kept so that old code can be read; the rule says what replaces it |
| `ABAP CLOUD / MODERN CONTEXT` | Belongs to OData V4 services, Fiori elements for OData V4 or SAP BTP |
| `VERSION-DEPENDENT` | Depends on the UI5 version the app runs on |

### 0.2 Apply the rules to new and modified code; keep legacy examples as labelled content

The rules are not retroactive. UIGuide shows several UI5 generations side by side, and an old example is content, not a defect. It stays as written and carries a comment that points to the modern equivalent, as described under "Legacy vs. modern patterns" in the [`README.md`](../README.md#legacy-vs-modern-patterns).

```js
// Legacy Pattern: sap.ui.xmlview() — use XMLView.create() from sap/ui/core/mvc/XMLView
```

In an existing app, apply the rules to the code you change. Do not rewrite untouched code in the same change.

This is a team rule.

### 0.3 Follow the sibling guides for backend, service and plain JavaScript topics

This document covers the UI5 side only. It cites the other rule sets instead of repeating them:

| Topic | Rules |
|---|---|
| OData V2 services in SEGW | [Gateway Development Rules](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md) |
| CDS views, annotations, service definitions | [CDS Development Rules](https://github.com/serhatmercan/CDSGuide/blob/master/docs/CDS-Development-Rules.md) |
| ABAP code | [ABAP Development Rules](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md) |
| Plain JavaScript | [JSGuide](https://github.com/serhatmercan/JSGuide), a collection of examples without numbered rules |

This is a team rule.

### 0.4 Cite rules by number

Rule numbers stay stable, as described in [ABAPGuide Rule 0.4](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#04-cite-rules-by-number). The same conventions hold here:

- Write `UI Development Rules 5.6` or, inside UIGuide, short `UI Rule 5.6`.
- A changed rule keeps its number, and a new rule takes the next free number in its section.
- A withdrawn rule is marked *Withdrawn*, and its number is never reused.

### 0.5 Read rule examples as contextual snippets

Rule examples show the point and nothing more, as in [ABAPGuide Rule 0.5](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#05-read-rule-examples-as-contextual-snippets).

- The ✅ examples assume SAPUI5 1.148, the current long-term maintenance version in SAP's [version overview](https://ui5.sap.com/versionoverview.html) as of December 2026. The overview lists it as cloud only, so on-premise systems run an older version.
- A feature introduced after 1.120 carries `VERSION-DEPENDENT` with the version that introduced it, because 1.120 is the last long-term version that on-premise systems commonly run.
- A controller method stands alone. It assumes the shared BaseController (4.1) and its helpers, such as `getModel` and `getText`.
- Error handling is left out unless the rule is about it. Production code handles errors (section 9).
- `com.serhatmercan` is a placeholder for your own namespace.

---

## 1 Versions, Lifecycle and Technology Choice

### 1.1 Know the minimum UI5 version of the app, and use nothing newer

The manifest names the minimum version in `sap.ui5/dependencies/minUI5Version`. UI5 does not enforce it: an older runtime only logs a warning ([manifest](https://ui5.sap.com/#/topic/be0cf40f61184b358b5faedaec98b2da)). A call to a method that does not exist yet fails at runtime, on the customer's system and not on yours.

- Find out the lowest version on which the app has to run, and enter it in the manifest.
- Compare it with the "since" version in the API Reference before you use a control, property or method.
- Read the documentation of that version, not only the newest one. Each version has its own copy under `https://ui5.sap.com/<full version>/`.

> ⚠️ **VERSION-DEPENDENT: available APIs.** A minor release can add APIs, so the version decides what you may call ([compatibility rules](https://ui5.sap.com/#/topic/91f087396f4d1014b6dd926db0e91070)).

### 1.2 Use no deprecated API in new code; only the API Reference decides what is deprecated

A deprecated API is no longer developed and can be removed in a later release ([SAP's recommendation](https://ui5.sap.com/#/topic/a8bd1a8c4183412fb5ed6abb434a9ed2)). Age, style or a blog post do not make an API deprecated. The entry in the API Reference does, and it names the replacement.

Common deprecated calls. All except `sap.ui.xmlfragment()` still appear in this guide's legacy examples:

| Deprecated | Since | Use instead | Available since |
|---|---|---|---|
| `sap.ui.controller()`, `sap.ui.xmlview()` | 1.56 | `Controller.extend()`, `XMLView.create()` | `create`: 1.56 |
| `sap.ui.xmlfragment()` | 1.58 | `loadFragment()` (5.6) | 1.93 |
| `jQuery.sap.*` | 1.58 | UI5 modules (3.5) | see 3.5 |
| `sap.ui.getCore()` | 1.118 | the module that offers the function | depends on the module |
| `getMessageManager()` of the Core | 1.118 | `sap/ui/core/Messaging` | 1.118 |
| `byId()` of the Core | 1.119 | `this.byId()`, or `Element.getElementById()` for a global ID | `getElementById`: 1.119 |

If the replacement is newer than the app's minimum version (1.1), the deprecated call stays until the version is raised. Say so in a comment.

Experimental APIs are also off limits in productive code. They can change or disappear without notice.

### 1.3 Label release-dependent behaviour and unreleased APIs; never guess

A statement or an example that depends on the UI5 version says so, with a link to the API Reference:

> ⚠️ **VERSION-DEPENDENT: \<feature\>.** \<what changes, and since which version\>

In code, the comment is `// VERSION-DEPENDENT: <feature>.` above the statement. An API that is not public (1.4) carries this note:

> 📝 **Not a released API.** Verify availability and stability in your system.

A statement that could not be checked is marked **[verify]**, as in [ABAPGuide Rule 15.4](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#154-ask-the-assistant-to-list-what-it-did-not-verify). Never fill the gap with a plausible guess.

This is a team rule.

### 1.4 Call only public APIs: no `_` members, no inner DOM of controls

UI5 guarantees compatibility only for APIs of the type `public` ([API types](https://ui5.sap.com/#/topic/b0d5fe2f1b0b497cbd67cd5a1d35fa4c)). Private members usually start with `_`, but not always. A member that the API Reference does not list is private.

The HTML and CSS classes that a control renders are not part of the public API either, and they may change even in a patch release ([compatibility rules](https://ui5.sap.com/#/topic/91f087396f4d1014b6dd926db0e91070)).

```js
// ✅
const aSelectedItems = this.byId("OrderTable").getSelectedItems();

// ❌ Private member, and private inner DOM
const oCheckBox = this.byId("OrderTable")._getSelectAllCheckbox();
this.byId("OrderTable").$().find(".sapMListTblCell").hide();
```

Methods marked `protected` are for control development, not for app code (section 18).

### 1.5 Choose the OData model by the service: V4 for new services, V2 for existing ones

The service decides the model, not the taste of the UI developer. A V2 service is read with `sap.ui.model.odata.v2.ODataModel` and a V4 service with `sap.ui.model.odata.v4.ODataModel`. The two differ in their whole programming style (sections 7 and 8).

- **Existing V2 service:** stay with the V2 model.
- **New service:** V4 is the default. How the backend decides this is described in [CDSGuide Rule 1.5](https://github.com/serhatmercan/CDSGuide/blob/master/docs/CDS-Development-Rules.md#15-expose-new-services-through-a-service-definition-and-a-binding) and [GWGuide Rule 1.2](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#12-decide-the-model-of-a-new-service-by-cdsguide-rule-15-and-the-landscape).

Agree on the version with the backend before the first screen is built, because a later change means rewriting the data access.

This is a team rule.

### 1.6 Choose Fiori elements before freestyle, and standard controls before custom controls

SAP recommends [as much Fiori elements as possible and as much freestyle UI5 as needed](https://ui5.sap.com/#/topic/4cb54eb25b7e4df794c05268e83c22b4). A list report or an object page then comes from annotations, and SAP maintains the code behind it. For new apps, SAP recommends [Fiori elements for OData V4](https://ui5.sap.com/#/topic/03265b0408e2432c9571d6b3feb6b1fd).

Decide in this order:

1. A Fiori elements floorplan covers the requirement.
2. A floorplan covers most of it, and an extension covers the rest (section 15).
3. A freestyle view with standard controls.
4. A custom control (section 18).

Give the reason when you skip a step. The last step is the most expensive one: code that inherits from a UI5 control [can break when UI5 is updated](https://ui5.sap.com/#/topic/91f087396f4d1014b6dd926db0e91070).

Putting standard controls before custom ones is a team rule.

### 1.7 Use smart controls only in OData V2 apps; do not start a V4 app with them

The controls in `sap.ui.comp`, such as `SmartTable`, `SmartFilterBar`, `SmartForm` and `SmartField`, [support only OData V2](https://ui5.sap.com/#/api/sap.ui.comp) and work only with the unnamed default model.

> **Lifecycle:** `CLASSIC BUT STILL RELEVANT`. Smart controls are maintained and extended in existing V2 apps. For OData V4, use Fiori elements and its building blocks (1.6).

A new screen in an existing V2 app may use them. The examples are in [`TOOLS/SMARTTABLE/SmartTable.xml`](../TOOLS/SMARTTABLE/SmartTable.xml) and its neighbours.

---

## 2 Naming and Language

### 2.1 Prefix variables by type

JavaScript does not show the type of a variable, and UI5 APIs mix strings, objects and arrays freely. A short prefix makes the type visible at the point of use.

| Prefix | Type | Example |
|---|---|---|
| `a` | Array | `aOrders` |
| `b` | Boolean | `bIsEditable` |
| `d` | Date | `dDeliveryDate` |
| `f` | Decimal number | `fAmount` |
| `fn` | Function | `fnResolve` |
| `i` | Integer | `iCount` |
| `m` | Map of keys and values | `mParameters` |
| `o` | Object, control, model | `oViewModel` |
| `p` | Promise | `pItemDialog` |
| `r` | Regular expression | `rPostalCode` |
| `s` | String | `sOrderId` |
| `x` | Value of any type | `xValue` |

[OpenUI5's coding guidelines](https://github.com/SAP/openui5/blob/master/docs/guidelines.md#naming-conventions) strongly recommend the same notation. They write `v` where this table has `x`.

This is a deliberate exception to [ABAPGuide Rule 2.1](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#21-use-descriptive-snake_case-names-without-type-or-scope-prefixes), which forbids type prefixes. ABAP declares its types, and JavaScript does not.

This is a team rule.

### 2.2 Name arrays in the plural and Booleans as a statement

The name says what the value means, so that a condition reads like a sentence.

```js
// ✅
const aOrders = oViewModel.getProperty("/Orders");
const bHasOpenItems = aOrders.some(oOrder => oOrder.IsOpen);

// ❌
const aOrder = oViewModel.getProperty("/Orders");
const bFlag = aOrder.some(oOrder => oOrder.IsOpen);
```

This is a team rule.

### 2.3 Start event handlers with `on`, name methods after the business action, and give internal methods no `on`

A reader of the XML sees at once which methods the UI calls, and a reader of the controller sees which ones it does not.

| Kind | ✅ | ❌ |
|---|---|---|
| Event handler | `onDeleteItem` | `deleteItem`, `onButton2Press` |
| Internal method | `validateRequiredFields` | `onValidate` |

Names are in camelCase. The helpers `onRead`, `onCreate` and `onCallFunction` in the shared BaseController are internal methods and still start with `on`. They keep their names because apps depend on them (4.7). Section 20 records this exception.

This is a team rule.

### 2.4 Write names, comments and keys in English

Variables, methods, files, control IDs, i18n keys, model properties and comments are in English. Other languages appear only as translated values in the i18n files of that language (section 10).

This is a team rule.

### 2.5 Name files, folders and namespaces by the naming table

UI5 finds views, fragments and controllers by name. A view or fragment must end in [`.view.xml`](https://ui5.sap.com/#/topic/91f292806f4d1014b6dd926db0e91070) or [`.fragment.xml`](https://ui5.sap.com/#/topic/04129b2798c447368f4c8922c3c33cd7), and a controller referenced in dot notation in [`.controller.js`](https://ui5.sap.com/#/topic/121b8e6337d147af9819129e428f1f75). Names are case-sensitive.

| Object | Pattern | Example |
|---|---|---|
| View and its controller | PascalCase, same name | `view/OrderDetail.view.xml`, `controller/OrderDetail.controller.js` |
| Fragment | PascalCase, in a folder for its area | `fragments/dialog/OrderItem.fragment.xml` |
| Other module | camelCase for function collections, PascalCase for classes | `model/formatter.js`, `model/OrderService.js` |
| Folder | lower case | `controller`, `fragments`, `model`, `view` |
| Namespace | lower case, reverse domain | `com.serhatmercan.orders` |

SAP's [folder structure](https://ui5.sap.com/#/topic/003f755d46d34dd1bbce9ffe08c8d46a) puts fragments into the `view` folder. This table gives them their own folder, because split views (5.5) produce many of them. Never use a namespace that starts with `sap.m` or `sap.ui`.

The examples of this guide use several older namespaces. They stay as written (see "Namespace conventions" in the [`README.md`](../README.md#namespace-conventions)).

This is a team rule, except for the file suffixes and the reserved namespaces.

---

## 3 Modules and Manifest

### 3.1 Declare every dependency in `sap.ui.define`; use no global `sap.*` names

A module lists everything it uses. SAP asks for [local references instead of global names](https://ui5.sap.com/#/topic/676b636446c94eada183b1218a824717), because a global name works only if some other code has already loaded the class. Global access to old APIs can also trigger [synchronous loading](https://ui5.sap.com/#/topic/493a15aa978d4fe9a67ea9407166eb01).

```js
// ✅
sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/MessageToast"
], (BaseController, MessageToast) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.controller.Main", {

		onSave() {
			MessageToast.show(this.getText("saved"));
		}
	});
});

// ❌ Works only if another module has loaded sap/m/MessageToast before
sap.m.MessageToast.show("Saved");
```

- One file holds [one `sap.ui.define` call without a module name](https://ui5.sap.com/#/topic/00737d6c1b864dc3ab72ef56611491c4).
- An enum usually lives in the library module: `sap/m/library` and then `ButtonType`, not `sap/m/ButtonType`. The API Reference names the module of each enum.
- A module that is rarely needed can be loaded on demand with `sap.ui.require`.

### 3.2 Load views, fragments, components and libraries asynchronously

Synchronous requests block the browser and load one file after the other. SAP documents [an asynchronous replacement for each synchronous factory](https://ui5.sap.com/#/topic/491bd9c70b9f4c4d913c8c7b4a970833).

| Object | ✅ | ❌ |
|---|---|---|
| View | routing target in the manifest, or `XMLView.create()` | `sap.ui.view()`, `sap.ui.xmlview()` |
| Fragment | `this.loadFragment()` (5.6), outside a controller `Fragment.load()` | `sap.ui.fragment()`, `sap.ui.xmlfragment()` |
| Component | `Component.create()`, or `componentUsages` in the manifest | `sap.ui.component()` |
| Controller | `Controller.extend()` to define it, `Controller.create()` to create one | `sap.ui.controller()` |
| Standalone start page | `data-sap-ui-async="true"` | no `async` setting |

The root view and the router must be asynchronous too. One of these settings is enough:

- `"async": true` in `rootView` and in `routing/config`;
- the interface `sap.ui.core.IAsyncContentCreation` in the component metadata;
- a manifest with `_version` 2, which is always asynchronous.

[`IAsyncContentCreation`](https://ui5.sap.com/#/api/sap.ui.core.IAsyncContentCreation) exists since 1.89. Below that version, set `"async": true`.

> ⚠️ **VERSION-DEPENDENT: manifest version 2.** It exists [since 1.136](https://ui5.sap.com/#/topic/676b636446c94eada183b1218a824717). On an older version, use one of the other two settings.

The legacy call and its replacement stand side by side in [`CONTROLLER/Controller.js`](../CONTROLLER/Controller.js).

### 3.3 Describe libraries, models and routing in `manifest.json`, not in code

UI5 reads the [manifest](https://ui5.sap.com/#/topic/be0cf40f61184b358b5faedaec98b2da) before it creates the component. It can therefore preload the libraries early, and it creates and destroys the models together with the component. A model created in a controller misses both.

```json
"sap.ui5": {
	"dependencies": {
		"minUI5Version": "1.148.0",
		"libs": {
			"sap.m": {},
			"sap.ui.layout": {},
			"sap.ui.export": { "lazy": true }
		}
	},
	"models": {
		"i18n": {
			"type": "sap.ui.model.resource.ResourceModel",
			"settings": { "bundleName": "com.serhatmercan.i18n.i18n" }
		}
	}
}
```

- List every library whose controls appear in the XML. Mark one that is needed only sometimes as [`lazy`](https://ui5.sap.com/#/topic/8521ad1955f340f9a6207d615c88d7fd), and load it before its first use.
- A model that belongs to one view, such as its UI state (4.4), is created in that view's controller.

[`APPLICATION/manifest.json`](../APPLICATION/manifest.json) is a complete example.

### 3.4 Write modern JavaScript within the supported language level

Use `const` and `let`, arrow functions, template literals, spread and `async`/`await`. Do not use `var`. UI5 sets [limits on modern syntax](https://ui5.sap.com/#/topic/0cb44d7a147640a0890cefa5fd7c7f8e):

- Load modules with `sap.ui.define`, not with `import` and `export`.
- Derive from UI5 classes with `.extend()`, not with `class … extends`.
- Write module names, class names and library names as plain string literals.
- Do not make a controller module's factory function `async`.
- Do not make lifecycle methods such as `onInit` and `onExit` `async`, and return nothing from them.
- An event handler may be `async`. UI5 does not wait for it, so it has to handle its own errors.

> ⚠️ **VERSION-DEPENDENT: language level.** The documentation of 1.148 allows features up to ECMAScript 2023. The documentation of 1.120 says that modern syntax up to ES2022 is supported since 1.116. For an older version, the supported browsers and the build tools decide.

Use optional chaining (`?.`) only where a value may really be missing. Used everywhere, it hides the error instead of showing it. An assignment through `?.` is a syntax error, and the whole module fails to load:

```js
// ✅
const oContext = oEvent.getParameter("listItem")?.getBindingContext();

if (oContext) {
	this.showDetail(oContext);
}

// ❌ SyntaxError: the module does not load
oSettings?.width = "10rem";
```

The limits on `?.` are a team rule.

### 3.5 Replace `jQuery.sap.*` and global `jQuery` with UI5 modules or browser APIs

`jQuery.sap` is [deprecated since 1.58](https://ui5.sap.com/#/api/jQuery.sap). The old modules may still be [loaded synchronously](https://ui5.sap.com/#/topic/408b40efed3c416681e1bd8cdd8910d4) when code calls them. SAP lists [the replacement for each function](https://ui5.sap.com/#/topic/a075ed88ef324261bca41813a6ac4a1c).

```js
// ✅ With "sap/base/Log" as a dependency
Log.error("Order could not be read", sOrderId);

// ❌
jQuery.sap.log.error("Order could not be read", sOrderId);
```

> **Lifecycle:** `LEGACY / HISTORICAL REFERENCE`. `jQuery.sap.*` appears in older examples of this guide. Use the modules under `sap/base` and `sap/ui` instead.

jQuery itself is a third-party library. UI5's [compatibility rules do not cover it](https://ui5.sap.com/#/topic/91f087396f4d1014b6dd926db0e91070), and its version can change even with a patch. Where the browser or plain JavaScript offers the function, use that. If you cannot avoid jQuery, import `sap/ui/thirdparty/jquery` instead of using the global `$`.

Preferring browser APIs to jQuery is a team rule.

---

## 4 Controllers

### 4.1 Extend the shared BaseController through its full module path

Every controller needs the same access to models, router and texts. One BaseController holds these methods, and every controller extends it.

```js
// ✅
sap.ui.define([
	"com/serhatmercan/controller/BaseController"
], (BaseController) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.controller.Main", {});
});

// ❌ Breaks as soon as the controller moves to another folder
sap.ui.define(["./BaseController"], (BaseController) => { /* ... */ });
```

[`APPLICATION/BaseController.js`](../APPLICATION/BaseController.js) is the shared one of this guide. Copy it into your app and adapt its namespace. Do not write a second one.

This is a team rule.

### 4.2 Order methods as lifecycle, event handlers, internal methods

A fixed order makes every controller readable in the same way. Sort the event handlers and the internal methods alphabetically within their block.

```js
/* ================= */
/* Lifecycle Methods */
/* ================= */

onInit() {},

onExit() {},

/* ============== */
/* Event Handlers */
/* ============== */

onDeleteItem() {},

/* ================ */
/* Internal Methods */
/* ================ */

validateRequiredFields() {}
```

Comments explain a reason or a constraint. They do not repeat what the code says.

This is a team rule.

### 4.3 Keep handlers short; move logic and data access into modules

A handler reads the event, calls the method that does the work, and shows the result. Calculations, checks and service calls go into a module of their own. Such a module can be tested without a view (section 17) and used by a second controller.

```js
// ✅ OrderRules is a module under model/
onSubmitOrder() {
	const oViewModel = this.getModel("model");
	const aMissingFields = OrderRules.getMissingFields(oViewModel.getProperty("/Order"));

	if (aMissingFields.length) {
		this.showMissingFields(aMissingFields);
		return;
	}

	this.submitOrder();
}
```

This is a team rule.

### 4.4 Keep UI state in a model, not in controller fields

A view can bind to a model, but not to a controller field. A Boolean in a field forces code to set the property of every control that depends on it. In a model, the bindings do this.

```js
// ✅ View: editable="{model>/IsEditable}"
onEdit() {
	this.getModel("model").setProperty("/IsEditable", true);
}

// ❌
onEdit() {
	this.bIsEditable = true;
	this.byId("Quantity").setEditable(true);
	this.byId("DeliveryDate").setEditable(true);
}
```

A field is right for things a view cannot bind: a dialog promise (5.6), a registration ID or a timer.

This is a team rule.

### 4.5 Release in `onExit` what the controller created or attached

UI5 calls [`onExit` when the view is destroyed](https://ui5.sap.com/#/topic/121b8e6337d147af9819129e428f1f75). It destroys the controls of the view itself. It does not know about a handler on an object that lives longer, such as a model of the component, the event bus or a resize listener. Such a handler keeps running for a view that no longer exists.

Release the following:

- handlers on the component's models, on the event bus and on other objects outside the view;
- registrations such as `ResizeHandler.register`, with the ID it returned;
- timers;
- controls and fragments that were created in code and never added to the view.

```js
// ✅ The component's default model is an OData V2 model
onInit() {
	this.getOwnerComponent().getModel().attachRequestFailed(this.showRequestError, this);
},

onExit() {
	this.getOwnerComponent().getModel().detachRequestFailed(this.showRequestError, this);
}

// ❌ bind() creates a new function, so this handler can never be detached
onInit() {
	this.getOwnerComponent().getModel().attachRequestFailed(this.showRequestError.bind(this));
}
```

Detaching works only with [the same function and the same listener](https://ui5.sap.com/#/api/sap.ui.model.Model) as attaching. A fragment loaded with `loadFragment` needs no cleanup here, because it is destroyed with the view (5.6).

### 4.6 Wait for events and promises, never for a `setTimeout`

A fixed delay guesses how long something takes. It is too short on a slow connection and too long on a fast one. UI5 reports when the work is done.

```js
// ✅
onOpenQuantityDialog() {
	this.oQuantityDialog.attachEventOnce("afterOpen", () => this.byId("Quantity").focus());
	this.oQuantityDialog.open();
}

// ❌
onOpenQuantityDialog() {
	this.oQuantityDialog.open();
	setTimeout(() => this.byId("Quantity").focus(), 500);
}
```

| Wait for | Use |
|---|---|
| A view, a fragment or a module | the promise of the loading call |
| Data of a binding | the binding event `dataReceived` |
| An opened or closed dialog | `afterOpen`, `afterClose` |
| Rendered content | `onAfterRendering` |

A timer that is meant as a timer is fine, for example to delay a search while the user types. Clear it in `onExit` (4.5).

Several examples in this guide still wait with `setTimeout`. They show older practice, not this rule.

This is a team rule.

### 4.7 Add to BaseController only what several controllers use, and keep its signatures stable

Every controller inherits each method of the BaseController, so a change there reaches every screen.

- Add a method when a second controller needs it, not before.
- Do not rename a public method, and do not remove or reorder its parameters. A new parameter is optional and comes last.
- Logic without reference to the view belongs in a module (4.3), not in the BaseController.

This is a team rule.

---

## 5 Views, Fragments and Dialogs

### 5.1 Define the UI in XML; create controls in code only where the content is dynamic

SAP recommends [XML views for all new development](https://ui5.sap.com/#/topic/ea87c42d1bdb4365b86b7359d083b306). XML separates the structure from the logic and can be checked by tools. Dialogs, popovers and value helps are XML fragments too.

```xml
<!-- ✅ -->
<List items="{/OrderSet}">
	<StandardListItem description="{CustomerName}" title="{OrderId}" />
</List>
```

```js
// ❌ Rebuilds by hand what a list binding does
aOrders.forEach(oOrder => oList.addItem(new StandardListItem({ title: oOrder.OrderId })));
```

Controls in code are right when the structure itself is known only at runtime, for example columns that come from a configuration. Use a factory function in the binding for that, not a loop.

### 5.2 Declare every namespace prefix, and give each XML file one root

A prefix without an `xmlns` declaration, or a second root element, makes the XML invalid, and the view does not load. A fragment with several controls wraps them in `core:FragmentDefinition`.

```xml
<!-- ✅ -->
<core:FragmentDefinition
	xmlns="sap.m"
	xmlns:core="sap.ui.core"
	xmlns:form="sap.ui.layout.form">
	<form:SimpleForm editable="true">
		<Label labelFor="Quantity" text="{i18n>quantity}" />
		<Input id="Quantity" value="{model>/Quantity}" />
	</form:SimpleForm>
</core:FragmentDefinition>
```

Declare the prefixes on the root element, and remove a declaration that is no longer used.

Keeping all declarations on the root is a team rule.

### 5.3 Give controls a stable `id`, and treat it as part of the app's public API

UI5 generates an ID for a control without one, and the generated ID changes with the structure of the app. UI5 flexibility, automated tests and in-app help need IDs that stay the same. SAP therefore recommends [stable IDs whenever possible](https://ui5.sap.com/#/topic/f51dbb78e7d5448e838cdc04bdf65403). Purely technical elements such as `CustomData` need none.

- Set an `id` on every control that a user sees or operates, and on containers that can be adapted.
- Use a name that says what the control is for, in PascalCase: `OrderTable`, `SaveButton`.
- Do not rename an ID after the release. SAP advises hiding a control with `visible="false"` instead of deleting it.
- Set the ID of a view in the manifest or where it is embedded, not on `<mvc:View>` itself.
- Read a control with `this.byId("OrderTable")`. Do not build or parse the full ID, because the prefix syntax may change.

An ID is no invitation to set values in code. Values come from bindings (6.1).

The PascalCase form is a team rule.

### 5.4 Write attributes in the fixed order, and no comments in production XML

Attributes always come in this order, sorted alphabetically within each group:

1. `id`, followed by `core:require` if the element has one
2. bindings of data, such as `items` or `value`
3. basic properties, such as `text` or `maxLength`
4. state, such as `editable`, `enabled`, `required`, `visible`
5. layout, such as `class` or `width`
6. events

On a root element, the `xmlns` declarations and `controllerName` come before `id`. A `text`, `icon` or `src` that is bound to data counts as a data binding, `state` and `valueState` count as state, and `demandPopin` and `minScreenWidth` count as layout.

```xml
<!-- ✅ -->
<Input
	id="Quantity"
	value="{model>/Quantity}"
	maxLength="3"
	editable="{model>/IsEditable}"
	required="true"
	width="10rem"
	change="onChangeQuantity" />
```

Production XML carries no comments and no commented-out controls. The version history keeps old variants.

The cookbook files of this guide are exempt. Their banners and commented-out alternatives are the content. The comments in the examples of this document are markers for the reader.

This is a team rule.

### 5.5 Split large views into fragments by area

A view of several hundred lines is hard to review and leads to merge conflicts. Move each area of the screen, such as the header, a section or the footer, into its own fragment:

```xml
<!-- ✅ -->
<f:footer>
	<core:Fragment fragmentName="com.serhatmercan.fragments.object.Footer" type="XML" />
</f:footer>
```

Split by area, not by line count, and put the fragments into a folder named after the view or area (2.5). [`APPLICATION/Object.view.xml`](../APPLICATION/Object.view.xml) is built this way.

This is a team rule.

### 5.6 Load fragments with the controller's `loadFragment`, and keep the reference

[`loadFragment`](https://ui5.sap.com/#/topic/04129b2798c447368f4c8922c3c33cd7) does by default what code around `Fragment.load` has to do by hand:

- It passes the controller, so that the handlers in the fragment work.
- It prefixes the IDs with the view ID, so that `this.byId()` finds the controls.
- It adds the content to the `dependents` of the view. The content then sees the models of the view and is destroyed with it.

```js
// ✅
async onOpenItemDialog() {
	this.pItemDialog ??= this.loadFragment({
		name: "com.serhatmercan.fragments.dialog.OrderItem"
	});

	const oDialog = await this.pItemDialog;

	oDialog.open();
}

// ❌ Loads the fragment again on every press, and creates duplicate IDs
async onOpenItemDialog() {
	const oDialog = await this.loadFragment({
		name: "com.serhatmercan.fragments.dialog.OrderItem"
	});

	oDialog.open();
}
```

Keep the promise, not only the dialog. A second press while the fragment is still loading then waits for the same promise. If loading can fail, set the field to `null` in the `catch`, so that the next press tries again.

Read the controls of the fragment only after the promise has resolved. Before that, `byId` returns `undefined`.

`loadFragment` exists since 1.93. Below that version, use `Fragment.load` with the view ID and the controller, and add the result with `addDependent`, as `createDialog` in [`APPLICATION/BaseController.js`](../APPLICATION/BaseController.js) does. The operator `??=` belongs to ES2021 (3.4).

### 5.7 Give every dialog one owner and one defined end of life

The controller that opens a dialog owns it. No other controller opens, changes or destroys it. The end of life follows from the use:

| Dialog | Life |
|---|---|
| Opened repeatedly: value help, filter, display, edit of an existing entry | Created once, reused, destroyed with the view (5.6) |
| Bound to a new entry that is created for it | Destroyed on close |

A reused dialog keeps its state. Set its binding or reset its model data before every `open()`. A dialog for a new entry is destroyed, so that no input or message of the last entry appears in the next one:

```js
// ✅ Dialog for a new entry
async onCreateItem() {
	this.pCreateDialog ??= this.loadFragment({
		name: "com.serhatmercan.fragments.dialog.OrderItemCreate"
	});

	const oDialog = await this.pCreateDialog;

	oDialog.attachEventOnce("afterClose", () => {
		oDialog.destroy();
		this.pCreateDialog = null;
	});
	oDialog.open();
}
```

Destroy the dialog in `afterClose`, not right after `close()`. Closing is not finished before that event.

`afterClose` can arrive after the app has navigated on and the next page has added its messages. Remove only the dialog's own messages there: those of its new entry and the validation messages of its fields. `Messaging.removeAllMessages()` in `afterClose` also deletes the next page's messages. `destroyCreateDialog` in [`TYPESCRIPT/webapp/controller/OrderList.controller.ts`](../TYPESCRIPT/webapp/controller/OrderList.controller.ts) shows the narrow removal.

The variants of dialogs are in [`TOOLS/DIALOG/Dialog.js`](../TOOLS/DIALOG/Dialog.js).

This is a team rule.

---

## 6 Data Binding and JSON Models

### 6.1 Bind properties; do not read or set control values in code

A binding keeps the screen and the data equal in both directions. Code that reads and sets controls has to do this for every field, and it breaks when a control is renamed or replaced.

```js
// ✅ View: value="{model>/Quantity}"
const iQuantity = this.getModel("model").getProperty("/Quantity");

// ❌
const iQuantity = Number(this.byId("Quantity").getValue());
this.byId("Quantity").setValue(iQuantity + 1);
```

`byId` is right for what cannot be bound: setting the focus, scrolling, reading a selection or reaching a list binding to filter it. [`BIND/Bind.js`](../BIND/Bind.js) collects the binding variants.

This is a team rule.

### 6.2 Use a `JSONModel` for UI state, not as a copy of OData

A `JSONModel` is [meant for small data sets that are completely on the client](https://ui5.sap.com/#/topic/96804e3315ff440aa0a50fd290805116). It has no server-side paging and cannot send changes back. A list that is read from OData and copied into a `JSONModel` loses paging, server-side filters and change tracking, and the copy is outdated as soon as the service changes.

| Data | Model |
|---|---|
| Business data of the service | the OData model, bound directly |
| Edit mode, visibility, selected filter, input of a small form | `JSONModel` |
| Fixed values of the app | constants (6.6) |

A copy is acceptable when the screen works on data the service does not know, such as a simulation. Say so in a comment.

That last exception is a team rule.

### 6.3 Change model data through the model API with a new array or object, never in place

`getProperty` returns the object in the model, not a copy. When code changes that object directly, the model does not know about it. UI5 informs the bindings [when the value is set through the model](https://ui5.sap.com/#/api/sap.ui.model.json.JSONModel). Setting the same object again is not reliable either, because a binding that compares the old with the new value then compares an object with itself.

```js
// ✅
const aItems = [...oViewModel.getProperty("/Items"), oNewItem];
oViewModel.setProperty("/Items", aItems);

// ✅ One value of one entry
oViewModel.setProperty("/Items/0/Quantity", 5);

// ❌ Changes the model behind its back
oViewModel.getProperty("/Items").push(oNewItem);
oViewModel.getProperty("/Items")[0].Quantity = 5;
```

Do not repair an in-place change with `refresh(true)`. The second constructor parameter of the `JSONModel`, which observes the data, is no way out either: it does not notice new or removed array entries.

Many `setProperty` calls in a row [cost performance](https://ui5.sap.com/#/topic/96804e3315ff440aa0a50fd290805116), because each one checks all bindings. Build the new object first and set it once.

[`JSON/JSON.js`](../JSON/JSON.js) shows the array operations.

### 6.4 Use expression binding for short conditions and a pure formatter for the rest

SAP recommends [expression binding](https://ui5.sap.com/#/topic/daf6852a04b44d118963968a1239d2c0) where a formatter would be trivial, such as a comparison. Anything longer goes into [a separate `formatter.js`](https://ui5.sap.com/#/topic/07e4b920f5734fd78fdaa236f26236d8), where it has a name and can be tested.

```xml
<!-- ✅ -->
<ObjectStatus
	text="{i18n>overdue}"
	visible="{= %{DaysOverdue} > 0 }" />
<ObjectStatus
	state="{ path: 'Status', formatter: '.formatter.getStatusState' }" />

<!-- ❌ -->
<ObjectStatus
	state="{= ${Status} === 'A' ? 'Success' : ${Status} === 'B' ? 'Warning' : ${Status} === 'C' ? 'Error' : 'None' }" />
```

- One condition is the limit. A nested `? :` goes into a formatter.
- SAP recommends [`%{Prop}` in expressions by default](https://ui5.sap.com/#/topic/daf6852a04b44d118963968a1239d2c0). `${Prop}` delivers the value formatted for the type of the control property. With OData V4, the model adds the type of the property, so `{= ${Status} === 'N' }` in `visible` converts the string `N` to a Boolean and fails. The `ApproveButton` in [`TYPESCRIPT/webapp/view/Order.view.xml`](../TYPESCRIPT/webapp/view/Order.view.xml) compares `%{Status}`.
- A formatter depends only on its arguments. It reads no model and no control and changes nothing. UI5 calls it again only when a bound value changes, so a value it fetches by itself goes stale.
- A formatter makes the binding one-way. For a field the user edits, use a type (6.5).

[`UI5/ExpressionBinding.xml`](../UI5/ExpressionBinding.xml) and [`FORMAT/Formatter.js`](../FORMAT/Formatter.js) hold examples of both.

The limit of one condition and the pure formatter are team rules.

### 6.5 Use binding types with constraints for values the user edits

A [data type](https://ui5.sap.com/#/topic/07e4b920f5734fd78fdaa236f26236d8) works in both directions. It formats the value for the screen, converts the input back, and checks it against the constraints. A check in a `change` handler repeats this work for every field.

```xml
<!-- ✅ -->
<Input
	id="Quantity"
	core:require="{ IntegerType: 'sap/ui/model/type/Integer' }"
	value="{
		path: 'model>/Quantity',
		type: 'IntegerType',
		constraints: { minimum: 1, maximum: 999 }
	}" />
```

- `core:require` loads the type and gives it a short name. A global name such as `sap.ui.model.type.Integer` breaks rule 3.1.
- To show a failed check at the field, switch on [`"handleValidation": true`](https://ui5.sap.com/#/topic/a90d93df5a024e8bb18826b699c9aaa7) in the `sap.ui5` section of the manifest.
- For OData properties, use the types under `sap.ui.model.odata.type`. With OData V4, a binding without a type [determines the type and its constraints from the metadata](https://ui5.sap.com/#/topic/53cdd55a77ce4f33a14bd0767a293063).
- A required String property (`Nullable="false"`) with a `MaxLength` rejects an empty input with UI5's standard text for the length, such as "Enter a text with a maximum of 40 characters", not with a text that says the field is required. A field the user never touched gets no message at all; check required fields before saving (4.3), as [`TYPESCRIPT/webapp/model/OrderRules.ts`](../TYPESCRIPT/webapp/model/OrderRules.ts) does.

Such checks help the user. They do not replace the checks in the backend (section 13).

### 6.6 Keep constants in one place: a constants model or module

A status code or a limit that appears in five files gets changed in four of them. Keep such values in one module for code, or in one `JSONModel` for values that views bind to.

```js
// ✅ model/constants.js
sap.ui.define([], () => {
	"use strict";

	return Object.freeze({
		MaxItemCount: 100,
		StatusApproved: "A",
		StatusRejected: "R"
	});
});
```

Do not keep the same value in both. Values that the business changes belong in the backend, and texts belong in i18n (section 10).

This is a team rule.

---

## 7 OData V2

> **Lifecycle:** `CLASSIC BUT STILL RELEVANT`. V2 is the model for existing services and for services built with SEGW. A new service uses OData V4 (1.5, section 8).

### 7.1 Bind lists and objects; call `read` only when no binding fits

A binding requests the data, pages through long lists and refreshes after a change. It also puts changed values into the next submit. Code around `read` has to do all of this itself.

```xml
<!-- ✅ -->
<Table
	id="Orders"
	items="{/OrderSet}"
	growing="true">
	<!-- columns and items -->
</Table>
```

```js
// ❌ Reads the list and copies it into a JSONModel
async loadOrders() {
	const oData = await this.onRead("/OrderSet", this.getModel());

	this.getModel("model").setProperty("/Orders", oData.results);
}
```

For a single object, bind the view with `bindElement` (7.3). `read` is right when the value is not shown, such as a check before a save.

[`BIND/Bind.js`](../BIND/Bind.js) shows the binding calls, and [`APPLICATION/CRUD.js`](../APPLICATION/CRUD.js) shows the direct calls.

This is a team rule.

### 7.2 Build entity paths with `createKey`, never by joining strings

[`createKey`](https://ui5.sap.com/#/api/sap.ui.model.odata.v2.ODataModel) builds the path from the set and the key values. It takes the types of the keys from the metadata, so quotes, encoding and the format of dates and GUIDs are right. A joined string breaks as soon as a value contains a quote or a slash, and it lets user input change the request.

```js
// ✅
const sPath = oModel.createKey("/OrderItemSet", {
	OrderID: sOrderId,
	ItemNo: sItemNo
});

// ❌
const sPath = `/OrderItemSet(OrderID='${sOrderId}',ItemNo='${sItemNo}')`;
```

The metadata must be loaded first (7.3). When the entity is already bound, take the path from its context with `getBindingContext().getPath()` and build nothing.

### 7.3 Wait for `metadataLoaded` before code that needs metadata

Bindings wait for the metadata on their own. Your code does not: `createKey` in the first route handler can run before the metadata is there.

```js
// ✅
async onRouteMatched(oEvent) {
	const { OrderID } = oEvent.getParameter("arguments");
	const oModel = this.getModel();

	await oModel.metadataLoaded(true);
	this.getView().bindElement(oModel.createKey("/OrderSet", { OrderID }));
}
```

By default, the promise of [`metadataLoaded`](https://ui5.sap.com/#/api/sap.ui.model.odata.v2.ODataModel) never rejects. When the metadata request fails, the code behind it does not run, and nobody learns why. Since 1.79, `metadataLoaded(true)` rejects in this case, so that the app can show the error (section 9).

### 7.4 Wrap model calls in a promise once, and await them with `try`/`catch`

The V2 model works with `success` and `error` callbacks. Wrapped in a promise, calls can run one after the other without nesting. The shared BaseController already holds these wrappers, such as `onRead`, `onCreate` and `onSubmitChanges` in [`APPLICATION/BaseController.js`](../APPLICATION/BaseController.js). Do not write a second set in the app.

```js
// ✅
async onApprove() {
	const oModel = this.getModel();
	const { OrderID } = this.getView().getBindingContext().getObject();

	try {
		await this.onCallFunction("/ApproveOrder", "POST", oModel, { OrderID });
		MessageToast.show(this.getText("orderApproved"));
	} catch (oError) {
		this.showError(oError);
	}
}
```

`showError` stands for the one method of the app that shows an error (9.2).

`submitChanges` needs one more check. Its `success` callback reports that the `$batch` request came back, not that every change in it was accepted. In the [OpenUI5 source of 1.148](https://github.com/SAP/openui5/blob/rel-1.148/src/sap.ui.core/src/sap/ui/model/odata/v2/ODataModel.js), a rejected change set arrives there as an entry of `__batchResponses` with a `message`:

```js
// ✅
async onSave() {
	try {
		const oData = await this.onSubmitChanges(this.getModel());
		const bFailed = (oData?.__batchResponses ?? []).some(oResponse => oResponse.message);

		if (bFailed) {
			this.showError();
			return;
		}
		MessageToast.show(this.getText("orderSaved"));
	} catch (oError) {
		this.showError(oError);
	}
}
```

[`PROMISE/Promise.js`](../PROMISE/Promise.js) shows how to run several calls in a row or in parallel.

The single set of wrappers is a team rule.

### 7.5 Decide on submit or reset for every pending change, including entries from `createEntry`

With two-way binding, changes are collected in the deferred group `changes` until [`submitChanges` sends them or `resetChanges` drops them](https://ui5.sap.com/#/topic/6c47b2b39db9404582994070ec3d57a2). Forgotten changes go out with the next save, perhaps from another page of the app. UI5 also cannot filter or sort while such changes are pending.

```js
// ✅
async onCancel() {
	const oModel = this.getModel();

	if (oModel.hasPendingChanges(true)) {
		await oModel.resetChanges(undefined, true, true);
	}
	this.onNavBack();
}
```

- The third parameter of [`resetChanges`](https://ui5.sap.com/#/api/sap.ui.model.odata.v2.ODataModel) (since 1.95) deletes entries made with `createEntry`. Without it, they stay in the model.
- The second parameter of `resetChanges`, and the first one of `hasPendingChanges`, include deferred `create`, `update` and `remove` calls.
- A created entry whose request failed is sent again with the next `submitChanges`. Correct it or reset it.
- To drop only the changes of one entity, pass its path in an array as the first parameter.

Ask the user before entered data is lost (9.5).

### 7.6 Keep `$batch` on, and put changes that belong together in one change set

The V2 model [sends its requests in `$batch` by default](https://ui5.sap.com/#/topic/6c47b2b39db9404582994070ec3d57a2). Switching it off with `useBatch: false` costs one round trip per request, and changes can no longer be saved together.

`$batch` alone does not make a save all-or-nothing. By default, every change gets a change set of its own, so one can be saved while the next one fails. Changes that belong together need the same change set:

```js
// ✅ All bound changes of one submit form one change set
oModel.setChangeGroups({
	"*": { groupId: "changes", changeSetId: "order", single: false }
});

// ✅ The same for direct calls
oModel.setDeferredGroups([...oModel.getDeferredGroups(), "approval"]);
oModel.update(sOrderPath, oOrder, { groupId: "approval", changeSetId: "order" });
oModel.update(sItemPath, oItem, { groupId: "approval", changeSetId: "order" });
oModel.submitChanges({ groupId: "approval" });

// ❌ Replaces the list, so that the group "changes" is no longer deferred
oModel.setDeferredGroups(["approval"]);
```

The service has to support this. See [GWGuide Rule 6.2](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#62-handle-several-operations-of-a-changeset-through-the-changeset-methods) for several operations in one change set and [GWGuide Rule 9.1](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#91-write-every-modifying-method-so-that-it-can-run-as-one-operation-of-a-changeset) for the methods behind them.

Use `useBatch: false` only for a service that does not support `$batch`, and say so in a comment.

### 7.7 Send clean payloads: no `__metadata`, values in the format of their Edm type

An object read from the model contains `__metadata` and the navigation properties. [Remove `__metadata` from a copy](https://ui5.sap.com/#/topic/6c47b2b39db9404582994070ec3d57a2) before you send it as a new entity. It is clearer to name the fields that are sent:

```js
// ✅
const oSource = this.getView().getBindingContext().getObject();
const oOrder = {
	CustomerID: oSource.CustomerID,
	NetAmount: oSource.NetAmount,
	CurrencyCode: oSource.CurrencyCode
};

// ❌ Sends whatever the model returned
const oOrder = this.getView().getBindingContext().getObject();
```

The V2 model keeps each Edm type in a fixed JavaScript type. Send the value in the same one:

| Edm type | Value in the payload |
|---|---|
| [`Edm.Decimal`](https://ui5.sap.com/#/api/sap.ui.model.odata.type.Decimal), [`Edm.Int64`](https://ui5.sap.com/#/api/sap.ui.model.odata.type.Int64) | string, such as `"12.50"` |
| [`Edm.DateTime`](https://ui5.sap.com/#/api/sap.ui.model.odata.type.DateTime) for a date without time | `Date` at midnight UTC |
| [`Edm.DateTimeOffset`](https://ui5.sap.com/#/api/sap.ui.model.odata.type.DateTimeOffset) | `Date` |
| [`Edm.Time`](https://ui5.sap.com/#/api/sap.ui.model.odata.type.Time) | `{ ms: 41635000, __edmType: "Edm.Time" }` |

A field bound with the matching type from `sap.ui.model.odata.type` (6.5) already has the right value. Convert by hand only what does not come from such a field. A date built at local midnight can arrive in the backend as the day before.

---

## 8 OData V4

> **Lifecycle:** `ABAP CLOUD / MODERN CONTEXT`. These rules apply to apps on an OData V4 service. The V4 example is the TypeScript app in [`TYPESCRIPT/`](../TYPESCRIPT/README.md) (section 21); each rule links to the code that applies it.

### 8.1 Work through bindings and contexts; do not rebuild the V2 CRUD helpers

The V4 model has no `read`, `create`, `update` or `remove`. [Controller code works with bindings and contexts too](https://ui5.sap.com/#/topic/17b30ac2d5474078be31e695e97450cc). Helpers such as `onRead` and `onCreate` (7.4) therefore have no V4 counterpart. A wrapper that sends its own requests would bypass the model, its data and its messages.

```js
// ✅ Value of the bound order
const sStatus = await this.getView().getBindingContext().requestProperty("Status");

// ✅ Data that is not on the screen
const oListBinding = this.getModel().bindList("/Orders", undefined, undefined, [
	new Filter("Status", FilterOperator.EQ, "A")
]);
const aContexts = await oListBinding.requestContexts(0, 10);

// ❌ Not available in the V4 model
this.getModel().read("/Orders", { success: fnResolve });
```

If you come from V2, read the [changes compared to the V2 model](https://ui5.sap.com/#/topic/abd4d7c7548d4c29ab8364d3904a6d74) first.

`onPatternMatched` in [`TYPESCRIPT/webapp/controller/Order.controller.ts`](../TYPESCRIPT/webapp/controller/Order.controller.ts) binds the page to the order and waits with `requestObject` for the data, or for a 404.

### 8.2 Let the model derive `$select` and `$expand` from the bindings

With [`autoExpandSelect`](https://ui5.sap.com/#/topic/10ca58b701414f7f93cd97156f898f80), the model reads the binding paths of the controls and requests exactly these properties. A list written by hand soon asks for too much or too little. The setting is off unless you switch it on:

```json
"models": {
	"": {
		"dataSource": "mainService",
		"settings": {
			"autoExpandSelect": true,
			"operationMode": "Server"
		}
	}
}
```

[`TYPESCRIPT/webapp/manifest.json`](../TYPESCRIPT/webapp/manifest.json) switches it on.

Name a property in `$select` only when code needs it and no control shows it. Key properties are requested anyway:

```xml
<!-- ✅ The controller reads Status, but no column shows it -->
<Table
	id="Orders"
	items="{ path: '/Orders', parameters: { $select: 'Status' } }">
	<!-- columns and items -->
</Table>
```

### 8.3 Create, change and delete through the list binding and the context

The [list binding creates](https://ui5.sap.com/#/topic/c9723f8265f644af91c0ed941e114d46), two-way binding or the context changes, and the [context deletes](https://ui5.sap.com/#/topic/2613ebc835764abd9aefd2e6fa8b7392). The screen follows at once, without a refresh.

```js
// ✅ The new row appears in the table
onAddItem() {
	this.byId("Items").getBinding("items").create({ Quantity: 1 });
}

// ✅
async onDeleteItem(oEvent) {
	const oContext = oEvent.getParameter("listItem").getBindingContext();

	try {
		await oContext.delete();
		MessageToast.show(this.getText("itemDeleted"));
	} catch (oError) {
		if (!oError.canceled) {
			this.showError(oError);
		}
	}
}
```

- A failed deletion puts the row back and rejects the promise.
- A failed creation behaves differently: the entry stays, the error goes to the message model, and the promise of `created()` is not rejected. Do not wait for `created()` to find an error.
- `created()` is rejected when the new entry is deleted or reset before it was saved. Handle that rejection, or the browser reports an uncaught error when the user cancels.

[`TYPESCRIPT/webapp/controller/OrderList.controller.ts`](../TYPESCRIPT/webapp/controller/OrderList.controller.ts) creates an order in `onCreateOrder` and ignores the canceled `created()`; [`TYPESCRIPT/webapp/controller/Order.controller.ts`](../TYPESCRIPT/webapp/controller/Order.controller.ts) creates and deletes items in `onAddItem` and `deleteItem`.

### 8.4 Call actions and functions through operation bindings

An [operation binding](https://ui5.sap.com/#/topic/b54f7895b7594c61a83fa7257fa9d13f) has a path that ends with `(...)`. It waits until the code starts it. A bound action also gets the context of its entity:

```js
// ✅ Bound action
async onApprove() {
	const oContext = this.getView().getBindingContext();
	const oOperation = this.getModel().bindContext("com.serhatmercan.Approve(...)", oContext);

	oOperation.setParameter("Comment", this.getModel("model").getProperty("/Comment"));
	try {
		await oOperation.invoke();
		MessageToast.show(this.getText("orderApproved"));
	} catch (oError) {
		this.showError(oError);
	}
}
```

The promise of `invoke` does not deliver the result of the operation. Bind controls to the operation binding to show it.

> ⚠️ **VERSION-DEPENDENT: `invoke`.** Available since 1.123. Earlier versions call the same method `execute`, which is [deprecated since 1.123](https://ui5.sap.com/#/api/sap.ui.model.odata.v4.ODataContextBinding).

`onApprove` and `onConfirmApprove` in [`TYPESCRIPT/webapp/controller/Order.controller.ts`](../TYPESCRIPT/webapp/controller/Order.controller.ts) invoke a bound action. The dialog in [`TYPESCRIPT/webapp/fragments/dialog/ApproveOrder.fragment.xml`](../TYPESCRIPT/webapp/fragments/dialog/ApproveOrder.fragment.xml) binds its input to `getParameterContext()`, so the parameter gets its type and length from the metadata.

### 8.5 Control with update groups when changes are sent

By default, the V4 model uses the group `$auto` and sends each change on its own accord before the next rendering. An editable page with Save and Cancel needs [an update group of its own](https://ui5.sap.com/#/topic/74142a38e3d4467c8d6a70b28764048f) that waits for the code:

```xml
<!-- ✅ -->
<Table
	id="Items"
	items="{ path: 'Items', parameters: { $$updateGroupId: 'orderChanges' } }">
	<!-- columns and items -->
</Table>
```

```js
// ✅
async onSave() {
	const oModel = this.getModel();

	try {
		await oModel.submitBatch("orderChanges");
		if (oModel.hasPendingChanges("orderChanges")) {
			this.showError();
			return;
		}
		MessageToast.show(this.getText("orderSaved"));
	} catch (oError) {
		this.showError(oError);
	}
}

// ✅
onCancel() {
	this.getModel().resetChanges("orderChanges");
}
```

- `submitBatch` is rejected only when the whole request fails. A single rejected change is still pending afterwards, and its message is in the message model.
- Changes of different `submitBatch` calls are in different change sets. Send what belongs together with one call.
- SAP recommends the submit modes `API` and `Auto` for production, not `Direct`.

[`TYPESCRIPT/webapp/view/Order.view.xml`](../TYPESCRIPT/webapp/view/Order.view.xml) binds the page and its items to the group `orderChanges`; `submitChanges` in [`TYPESCRIPT/webapp/controller/BaseController.ts`](../TYPESCRIPT/webapp/controller/BaseController.ts) sends a group and checks for changes still pending.

---

## 9 Messages, Errors and Confirmation

### 9.1 Never swallow an error: no empty `catch`

With an empty `catch`, the user sees nothing and believes the data is saved. A `catch` that holds only the comment `// Handle Error` is empty too. The examples in this guide call `this.showError(oError)` in a controller and `Log.error` elsewhere; only the ❌ case below keeps the empty form.

```js
// ✅
try {
	await this.onUpdate(sPath, oOrder, oModel);
	MessageToast.show(this.getText("orderSaved"));
} catch (oError) {
	this.showError(oError);
}

// ❌
try {
	await this.onUpdate(sPath, oOrder, oModel);
} catch (oError) {
	// Handle Error
}
```

- Show the error, or pass it on with `throw`. Do not do both, or the user sees it twice.
- A promise that nobody awaits loses its error as well. Await it, or end it with `.catch()`.
- When an error may be ignored, such as a cancelled request, check for exactly that case and say why in a comment.

This is a team rule.

### 9.2 Show the backend message first, and an i18n text when there is none

The backend knows why it rejected the change. "An error occurred" does not help the user. Use your own text only when the response has none, for example after a lost connection.

The V2 model [parses the error response and puts its messages into the message model](https://ui5.sap.com/#/topic/81c735e69d354de98b0bd139e4bd4e10), and the V4 model [does the same](https://ui5.sap.com/#/topic/fbe1cb5613cf4a40a841750bf813238e). Take the text from there instead of parsing the response again:

```js
// ✅ The one method of the app that shows an error
showError(oError) {
	const oMessage = Messaging.getMessageModel().getData()
		.filter(oEntry => oEntry.getType() === MessageType.Error)
		.pop();

	Log.error("Request failed", String(oError?.statusCode ?? ""));
	MessageBox.error(oMessage?.getMessage() || this.getText("errorOccurred"));
}

// ❌ Shows the raw response
showError(oError) {
	MessageBox.error(oError.responseText);
}
```

- Call `Messaging.removeAllMessages()` before the request. Otherwise an old text can appear for a new error.
- A raw response confuses the user and can reveal details of the system (13.7).
- Tell the user [what to do next](https://ui5.sap.com/#/topic/f5df293b96dc41699b8b357e9bcf7ed6), not only what failed.

A useful text arrives only when the service sends one: [GWGuide Rule 5.2](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#52-fill-the-message-container-before-raising-and-pass-it-to-the-exception).

The single method is a team rule.

### 9.3 Collect messages in the central message model and show them in a message popover

UI5 has [one central message model](https://ui5.sap.com/#/topic/62b1481d3e084cb49dd30956d183c6a0). Failed input checks and messages of the OData models arrive there without code of your own. A message list that the app keeps itself misses them.

```xml
<!-- ✅ Button in the footer -->
<Button
	text="{= ${message>/}.length }"
	icon="sap-icon://message-popup"
	tooltip="{i18n>showMessages}"
	visible="{= ${message>/}.length > 0 }"
	press=".onShowMessages" />

<!-- ✅ Fragment that onShowMessages opens -->
<MessagePopover items="{message>/}">
	<MessageItem
		description="{message>description}"
		title="{message>message}"
		type="{message>type}" />
</MessagePopover>
```

```js
// ✅ Component.js
this.setModel(Messaging.getMessageModel(), "message");

// ✅ A message of the app itself
Messaging.addMessages(new Message({
	message: this.getText("quantityMissing"),
	type: MessageType.Error,
	target: "/Quantity",
	processor: this.getModel("model")
}));
```

- `sap/ui/core/Messaging` is available since 1.118. Older versions use `sap.ui.getCore().getMessageManager()`.
- `MessageItem` replaces `MessagePopoverItem`, which is [deprecated since 1.46](https://ui5.sap.com/#/api/sap.m.MessagePopoverItem).
- The app itself has to remove [persistent messages and messages it added](https://ui5.sap.com/#/topic/62b1481d3e084cb49dd30956d183c6a0).

[`APPLICATION/BaseController.js`](../APPLICATION/BaseController.js) opens such a popover in `onShowMessages`.

### 9.4 Choose the message control by weight: toast, strip, popover, box

The more a message needs the user, the more it may interrupt. SAP describes the controls under [Message Handling](https://ui5.sap.com/#/topic/f5df293b96dc41699b8b357e9bcf7ed6):

| Situation | Control | Chapter |
|---|---|---|
| Success, nothing to do | `MessageToast` | [`TOOLS/MESSAGETOAST/MessageToast.js`](../TOOLS/MESSAGETOAST/MessageToast.js) |
| State of the page or of one area | `MessageStrip` | [`TOOLS/MESSAGESTRIP/MessageStrip.xml`](../TOOLS/MESSAGESTRIP/MessageStrip.xml) |
| Error in one field | `valueState` and `valueStateText` of the field | 6.5 |
| Several messages at once | `MessagePopover` | [`TOOLS/MESSAGEPOPOVER/Controller.js`](../TOOLS/MESSAGEPOPOVER/Controller.js) |
| The user must react before going on | `MessageBox` | [`TOOLS/MESSAGEBOX/MessageBox.js`](../TOOLS/MESSAGEBOX/MessageBox.js) |

Do not use a toast for an error. It disappears after a few seconds, and the user may not have read it.

The assignment in the table is a team rule.

### 9.5 Ask for confirmation before an action that destroys data or cannot be undone

A question before every save trains users to press OK without reading. Then it protects nothing when it matters. Ask before a deletion, before a final step such as a posting, and before entered data is dropped. Do not ask before a normal save.

```js
// ✅
onDeleteOrder() {
	const sDelete = this.getText("delete");

	MessageBox.warning(this.getText("confirmDeleteOrder"), {
		actions: [sDelete, MessageBox.Action.CANCEL],
		emphasizedAction: sDelete,
		onClose: sAction => {
			if (sAction === sDelete) {
				this.deleteOrder();
			}
		}
	});
}

// ❌ A question before a normal save
onSave() {
	MessageBox.confirm(this.getText("confirmSave"), {
		onClose: () => this.saveOrder()
	});
}
```

- Name the action on the button: "Delete", not "OK" or "Yes".
- Say what is affected: "Delete order 4711?", not "Are you sure?".
- Check the action in `onClose`. It is also called when the user cancels, so the ❌ example saves in both cases.

This is a team rule.

### 9.6 Show busy state on the control that waits, in one way per app

A [busy control](https://ui5.sap.com/#/topic/0dd211065c714c0d8a35cecb5fea8557) blocks only itself, and the user can go on working elsewhere. The global `BusyIndicator` blocks the whole page, even for a request that concerns one table.

```js
// ✅
async onRefreshStock() {
	const oPanel = this.byId("Stock");

	oPanel.setBusy(true);
	try {
		await this.loadStock();
	} catch (oError) {
		this.showError(oError);
	} finally {
		oPanel.setBusy(false);
	}
}
```

- End the busy state in `finally`. Otherwise one error blocks the control for good.
- [`sap.m.Table` and `sap.m.List`](https://ui5.sap.com/#/api/sap.m.ListBase) show it on their own while their binding loads. [`sap.ui.table.Table`](https://ui5.sap.com/#/api/sap.ui.table.Table) does so with `enableBusyIndicator="true"`.
- While the whole page is saved, set the page busy. This also prevents a second click on Save.
- The indicator appears after one second by default. Keep this delay, or short requests make the screen flicker.

A project can decide to use the global indicator for all requests. That decision belongs in its profile (section 20). [`TOOLS/BUSYINDICATOR/BusyIndicator.js`](../TOOLS/BUSYINDICATOR/BusyIndicator.js) shows the call.

This is a team rule.

---

## 10 Texts and Formatting

### 10.1 Take every visible text from i18n

A text in the XML or in the code cannot be translated. This covers labels, titles, tooltips, placeholders, messages, `alt` texts and texts for screen readers.

```xml
<!-- ✅ -->
<Button
	text="{i18n>save}"
	press=".onSave" />

<!-- ❌ -->
<Button
	text="Save"
	press=".onSave" />
```

```js
// ✅
MessageToast.show(this.getText("orderSaved"));

// ❌
MessageToast.show("Order saved!");
```

Field labels can come from the service (10.2). Log texts are for developers and stay in the code.

This is a team rule.

### 10.2 Take field labels from the service metadata first

The label of a field belongs to the field, not to one app. When it comes from the service, every app shows the same word, and it is translated once. Smart controls and Fiori elements use it on their own. In a freestyle view on a V2 service, [bind the label to the metadata](https://ui5.sap.com/#/topic/f5aa4bb75c20445194494b264d3b3cd2):

```xml
<!-- ✅ -->
<Label
	labelFor="NetAmount"
	text="{/#Order/NetAmount/@sap:label}" />
```

`Order` is the entity type here, not the entity set.

When a label is wrong or missing, correct it in the service: in CDS as in [CDSGuide Rule 3.2](https://github.com/serhatmercan/CDSGuide/blob/master/docs/CDS-Development-Rules.md#32-give-every-entity-an-endusertextlabel), in SEGW as in [GWGuide Rule 3.2](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#32-add-annotations-in-define-after-the-call-to-super). Use an i18n text for what the service does not know: titles, buttons, and labels with a special meaning on this page.

This is a team rule.

### 10.3 Write sorted English keys with a text-type comment, and keep the default file in English

The line above a text tells the translator what kind of text it is and how long it may be. SAP calls this [text classification](https://ui5.sap.com/#/topic/582ce93d326540f59d149031a44d5fb0). The text type is mandatory; the maximum length and a note are optional.

```properties
#XBUT,30: Button that deletes the order
delete=Delete

#XFLD,40: Label of the delivery date
deliveryDate=Delivery Date

#XMSG: Toast after saving, {0} is the order number
orderSaved=Order {0} saved.

#XTIT,25: Title of the item table
titleItems=Items
```

| Type | Use |
|---|---|
| `XBUT` | button |
| `XCOL` | column header |
| `XFLD` | label |
| `XTIT` | table title |
| `XTOL` | tooltip |
| `XMSG`, `YMSG` | message, up to 120 characters and longer |
| `XACT` | text for screen readers |
| `YDES` | description of more than 120 characters |
| `NOTR` | not to be translated |

- `i18n.properties` without a language suffix is the [default version](https://ui5.sap.com/#/topic/91f385926f4d1014b6dd926db0e91070), which UI5 uses when a language is missing. Keep it in English, and put every other language in its own file, such as `i18n_de.properties`.
- Leave room for the translation. For a text of 8 to 30 characters, SAP's page recommends three times its length.
- Name the key after its meaning (`deliveryDate`), not after its place (`label3`).
- Sort the keys alphabetically. Duplicates become visible, and two people seldom change the same line.

[`APPLICATION/i18n.properties`](../APPLICATION/i18n.properties) shows the comments.

The names, the order and the English default file are team rules.

### 10.4 Use placeholders in whole sentences; never join text fragments

Word order differs between languages. A sentence put together from pieces cannot be translated correctly. Write the whole sentence once and leave gaps for the values. [`getText`](https://ui5.sap.com/#/api/module:sap/base/i18n/ResourceBundle) fills them from an array.

```js
// ✅ itemsDeleted={0} of {1} items deleted.
const oBundle = this.getModel("i18n").getResourceBundle();
const sText = oBundle.getText("itemsDeleted", [iDeleted, iTotal]);

// ❌
const sText = iDeleted + " " + this.getText("of") + " " + iTotal + " " + this.getText("itemsDeleted");
```

In XML, [`formatMessage`](https://ui5.sap.com/#/api/module:sap/base/strings/formatMessage) does the same:

```xml
<!-- ✅ titleOrder=Order {0} -->
<Title
	core:require="{ formatMessage: 'sap/base/strings/formatMessage' }"
	text="{
		parts: ['i18n>titleOrder', 'OrderID'],
		formatter: 'formatMessage'
	}" />
```

- Singular and plural need two keys. Do not add an "s" in the code.
- A single quote has a special meaning in a text with placeholders. Write it twice (`''`) to show one.

### 10.5 Format dates, numbers and amounts with locale-aware types, not by hand

The [formatting types](https://ui5.sap.com/#/topic/91f2eba36f4d1014b6dd926db0e91070) follow the language of the user. A fixed pattern shows `03.04.2026` to a user who reads it as the 4th of March.

```xml
<!-- ✅ -->
<Text
	core:require="{ DateTimeType: 'sap/ui/model/odata/type/DateTime' }"
	text="{
		path: 'DeliveryDate',
		type: 'DateTimeType',
		formatOptions: { style: 'medium' },
		constraints: { displayFormat: 'Date' }
	}" />
<ObjectNumber
	core:require="{ CurrencyType: 'sap/ui/model/type/Currency' }"
	number="{
		parts: ['NetAmount', 'CurrencyCode'],
		type: 'CurrencyType',
		formatOptions: { showMeasure: false }
	}"
	unit="{CurrencyCode}" />

<!-- ❌ -->
<Text
	core:require="{ DateType: 'sap/ui/model/type/Date' }"
	text="{
		path: 'DeliveryDate',
		type: 'DateType',
		formatOptions: { pattern: 'dd.MM.yyyy' }
	}" />
```

- Set a `style` such as `medium`, or a `format` such as `yMMMd`. Use a fixed `pattern` only for technical formats, such as a date in a file name.
- Never show an amount without its currency, or a quantity without its unit. The currency also decides the [number of decimals](https://ui5.sap.com/#/topic/e978728a6ef6490c971248948f9101e0). The service has to link the two fields: [CDSGuide Rule 3.5](https://github.com/serhatmercan/CDSGuide/blob/master/docs/CDS-Development-Rules.md#35-link-every-amount-to-its-currency-and-every-quantity-to-its-unit).
- The example uses `sap.ui.model.type.Currency` as an exception to 6.5, because [`sap.ui.model.odata.type.Currency`](https://ui5.sap.com/#/api/sap.ui.model.odata.type.Currency) needs the currency customizing as a third part and shows nothing without it.
- A V2 date without a time is in UTC. Bind it with the [constraint `displayFormat: 'Date'`](https://ui5.sap.com/#/topic/6c9e61dc157a40c19460660ece8368bc), or users in some time zones see the day before.
- In code, create dates with [`UI5Date.getInstance()`](https://ui5.sap.com/#/topic/6c9e61dc157a40c19460660ece8368bc) (since 1.111) instead of `new Date()`. It respects the configured time zone.

[`FORMAT/Formatter.xml`](../FORMAT/Formatter.xml) collects bindings with types. Some of them use global type names or fixed patterns, which new code avoids.

---

## 11 Layout and Theming

### 11.1 Choose the page control by floorplan: dynamic page, object page, flexible column layout

The page control decides how header, actions and footer behave on every screen size. Choose it by the task of the page:

| Page | Control | Chapter |
|---|---|---|
| List with filters, worklist | [`sap.f.DynamicPage`](https://ui5.sap.com/#/api/sap.f.DynamicPage) | [`TOOLS/DYNAMICPAGE/DynamicPage.xml`](../TOOLS/DYNAMICPAGE/DynamicPage.xml) |
| The same, with standard actions in fixed places | [`sap.f.semantic.SemanticPage`](https://ui5.sap.com/#/api/sap.f.semantic.SemanticPage) | [`TOOLS/SEMANTICPAGE - F/SemanticPage.xml`](../TOOLS/SEMANTICPAGE%20-%20F/SemanticPage.xml) |
| One business object with sections | [`sap.uxap.ObjectPageLayout`](https://ui5.sap.com/#/topic/2e61ab6c68a2480eb666c1927a707658) | [`TOOLS/OBJECTPAGELAYOUT/ObjectPageLayout.xml`](../TOOLS/OBJECTPAGELAYOUT/ObjectPageLayout.xml) |
| List and details side by side | [`sap.f.FlexibleColumnLayout`](https://ui5.sap.com/#/topic/2abdefbe3c184d79b46cbeb0f22d764d) | [`TOOLS/FLEXIBLECOLUMNLAYOUT/Main.view.xml`](../TOOLS/FLEXIBLECOLUMNLAYOUT/Main.view.xml) |

`FlexibleColumnLayout` holds pages and does not replace them. Each column contains a dynamic page or an object page.

Before you build one of these pages yourself, check whether [a floorplan of Fiori elements](https://ui5.sap.com/#/topic/797c3239b2a9491fa137e4998fd76aa7) covers it (1.6).

The assignment in the table is a team rule.

### 11.2 Choose the table by use: `sap.m.Table` for mixed content and phones, `sap.ui.table` for many rows on desktop

SAP compares the two table families under [Tables: Which One Should I Choose?](https://ui5.sap.com/#/topic/148892ff9aea4a18b912829791e38f3e):

| | `sap.m.Table` | `sap.ui.table.Table` |
|---|---|---|
| Phone | yes | no |
| Narrow screen | columns move into the pop-in area | horizontal scrolling |
| Content of a cell | all controls | a limited set |
| More than 200 rows | partly: up to 1000 with `growing` | yes |
| Fixed columns, condensed density | no | yes |

- Start with `sap.m.Table`. Change to `sap.ui.table.Table` when users compare many rows or columns on a desktop.
- For a hierarchy use `sap.ui.table.TreeTable`, for totals `sap.ui.table.AnalyticalTable`. The V4 model [does not support the `AnalyticalTable`](https://ui5.sap.com/#/topic/5de13cf4dd1f4a3480f7e2eaaee3f5b8).
- The numbers are recommendations, not limits of the control. Many columns or complex cells lower them.

The chapters are [`TOOLS/RESPONSIVETABLE - M/Responsive.xml`](../TOOLS/RESPONSIVETABLE%20-%20M/Responsive.xml) and [`TOOLS/GRIDTABLE - UI/Grid.xml`](../TOOLS/GRIDTABLE%20-%20UI/Grid.xml).

The starting point is a team rule.

### 11.3 Build responsive screens: no fixed pixel sizes, content density from the component

A width in pixels fits one screen. Use `rem` or percent, and let layout controls arrange the content. In a table, say [which columns may move](https://ui5.sap.com/#/topic/38855e06486f4910bfa6f4485f7c2bac) into the pop-in area:

```xml
<!-- ✅ -->
<Column width="12rem">
	<Text text="{i18n>orderId}" />
</Column>
<Column
	demandPopin="true"
	minScreenWidth="Tablet">
	<Text text="{i18n>customer}" />
</Column>

<!-- ❌ -->
<Column width="350px">
	<Text text="{i18n>customer}" />
</Column>
```

The [content density](https://ui5.sap.com/#/topic/e54f729da8e3405fae5e4fe8ae7784c1) decides how large the controls are: cozy for touch, compact for the mouse. Determine it in the component and set it once on the root view:

```js
// ✅ App.controller.js
onInit() {
	this.getView().addStyleClass(this.getOwnerComponent().getContentDensityClass());
}
```

The method `getContentDensityClass` is in [`APPLICATION/Component.js`](../APPLICATION/Component.js). It returns an empty string when the page, for example in the launchpad, already has a density class.

A popup [lies outside the view in the page and needs the class too](https://ui5.sap.com/#/topic/13e6f3bfc54c4bd7952403e20ff447e7). For a `MessageBox`, pass it in the option `styleClass`. For a dialog, call [`syncStyleClass`](https://ui5.sap.com/#/api/module:sap/ui/core/syncStyleClass).

### 11.4 Use UI5 classes and theme parameters before own CSS; never style through the DOM or override `.sapM…` classes

SAP [does not guarantee that class names and the inner DOM of controls stay the same](https://ui5.sap.com/#/topic/9d87f925dfbb4e99b9e2963693aa00ef). CSS built on them can break with every update. In the launchpad, it can also change other apps that run in the same page.

Look for a solution in this order:

1. A property of the control, such as `type`, `state` or `design`.
2. A UI5 class, such as [`sapUiSmallMarginTop`](https://ui5.sap.com/#/topic/777168ffe8324873973151dae2356d1c).
3. A class of your own with a prefix of the app, and colours from the theme.

```css
/* ✅ */
.zsmOrderNote {
	background-color: var(--sapBackgroundColor);
	padding: 1rem;
}

/* ❌ */
.sapMInputBaseInner {
	background-color: #fabd64 !important;
}
```

- Use no fixed colours. They do not follow a dark or high-contrast theme.
- Use no element names, no generated IDs and no `!important`.
- Do not set styles on DOM elements in code. The next rendering can remove them.
- Code that needs a theme value, for example for a chart, reads it with [`Parameters.get`](https://ui5.sap.com/#/api/sap.ui.core.theming.Parameters) and a callback. The synchronous call is deprecated.

[`CSS/Style.css`](../CSS/Style.css) overrides many `.sapM…` classes. Read it as a collection of what existing apps contain, not as a model for new ones.

> ⚠️ **VERSION-DEPENDENT: CSS custom properties.** SAP documents all theme values as `var(--sap…)` [as of 1.127](https://ui5.sap.com/#/topic/497c27a8ee26426faacd2b8a1751794a). In an app for an older version, check in the browser that the theme provides the variable, or use `Parameters.get`.

---

## 12 Accessibility

### 12.1 Connect every input to a label

A sighted user sees which label stands next to a field. A screen reader needs the connection in the code. SAP asks for [a label for every input](https://ui5.sap.com/#/topic/329a029f39e249a1bf89e3ffc006c8e1), and a placeholder does not replace it.

```xml
<!-- ✅ -->
<Label
	labelFor="Quantity"
	text="{i18n>quantity}" />
<Input
	id="Quantity"
	value="{model>/Quantity}" />

<!-- ✅ No room for a visible label, such as in a toolbar -->
<core:InvisibleText
	id="SearchLabel"
	text="{i18n>searchOrders}" />
<SearchField
	ariaLabelledBy="SearchLabel"
	search=".onSearch" />

<!-- ❌ -->
<Input
	value="{model>/Quantity}"
	placeholder="{i18n>quantity}" />
```

A [`FormElement`](https://ui5.sap.com/#/api/sap.ui.layout.form.FormElement) assigns its label to its fields automatically. Set `labelFor` everywhere else.

### 12.2 Give icon-only buttons a tooltip and meaningful images an `alt` text

An icon without a text says nothing to a screen reader. SAP's [guidelines for labels and tooltips](https://ui5.sap.com/#/topic/329a029f39e249a1bf89e3ffc006c8e1) ask for a tooltip on an icon-only button, and for none on a button that has a text.

```xml
<!-- ✅ -->
<Button
	icon="sap-icon://delete"
	tooltip="{i18n>delete}"
	press=".onDelete" />
<Image
	src="{PhotoUrl}"
	alt="{i18n>productPhoto}"
	decorative="false" />

<!-- ❌ The alt text is ignored: an image is decorative by default -->
<Image
	src="{PhotoUrl}"
	alt="{i18n>productPhoto}" />
```

- [`Image`](https://ui5.sap.com/#/api/sap.m.Image) and [`Icon`](https://ui5.sap.com/#/api/sap.ui.core.Icon) are decorative by default, and accessibility tools skip them. Set `decorative="false"` when the picture carries information or can be pressed.
- A picture that is only decoration stays decorative and needs no `alt`.
- Say what the action does ("Delete"), not what the icon shows ("Bin").

### 12.3 Never show a state by colour alone

Some users cannot tell red from green, and a screen reader does not read colours. Show the state as a text, and use colour and icon in addition.

```xml
<!-- ✅ -->
<ObjectStatus
	icon="{ path: 'Status', formatter: '.formatter.getStatusIcon' }"
	text="{StatusText}"
	state="{ path: 'Status', formatter: '.formatter.getStatusState' }" />

<!-- ❌ -->
<core:Icon
	color="{ path: 'Status', formatter: '.formatter.getStatusColor' }"
	src="sap-icon://circle-task-2" />
```

- The same holds for rows, charts and tiles: a coloured row needs a column with the status.
- An input with `valueState="Error"` needs a `valueStateText` that says what is wrong.
- SAP suggests a simple test: [turn a screenshot into black and white](https://ui5.sap.com/#/topic/086c41c2441946219384197a6c82072b) and look for what disappears.

This is a team rule.

### 12.4 Keep every function usable by keyboard, and set the focus on purpose

[Every function must work with the keyboard alone](https://ui5.sap.com/#/topic/e3038209d0e94f4487531956a60ef457). Standard controls support this. Problems start where an app adds its own events to a control that is not made for them.

```xml
<!-- ✅ -->
<Link
	text="{CustomerName}"
	press=".onShowCustomer" />
```

```js
// ✅ After a failed check, go to the first wrong field
focusFirstError(aInputs) {
	aInputs.find(oInput => oInput.getValueState() === ValueState.Error)?.focus();
}

// ❌ The Tab key does not reach a text
addCustomerClick() {
	this.byId("CustomerName").attachBrowserEvent("click", this.onShowCustomer, this);
}
```

- Drag and drop, hover and double click need a second way, such as a button.
- Arrange controls in the view in the order in which they are read. Do not rearrange them with CSS.
- When the focused control disappears, [move the focus to where the user goes on](https://ui5.sap.com/#/topic/33fae3482358438e93daea5232527093). For a dialog, set `initialFocus` when the first control is not the right one.
- Do not move the focus while the user works elsewhere on the page.

A change that appears without focus, such as a message strip added later, is announced with [`InvisibleMessage`](https://ui5.sap.com/#/topic/b9a7d6f607f049988797b68b65e60901) (since 1.78).

To test it, put the mouse away and run through the whole process once.

### 12.5 Give pages, tables and dialogs a title that screen readers can find

Users of screen readers can jump from title to title. SAP asks for [a title on pages, panels and tables](https://ui5.sap.com/#/topic/33fae3482358438e93daea5232527093). A dialog without one is [read out completely when it opens](https://ui5.sap.com/#/topic/5709e73d51f2401a9a5a89d8f5479132).

```xml
<!-- ✅ -->
<Table
	id="Items"
	items="{ToItems}"
	ariaLabelledBy="ItemsTitle">
	<headerToolbar>
		<OverflowToolbar>
			<Title
				id="ItemsTitle"
				level="H2"
				text="{i18n>titleItems}" />
		</OverflowToolbar>
	</headerToolbar>
	<!-- columns and items -->
</Table>

<!-- ❌ A bold label looks like a title but is none -->
<OverflowToolbar>
	<Label
		design="Bold"
		text="{i18n>titleItems}" />
</OverflowToolbar>
```

- Use [`sap.m.Title`](https://ui5.sap.com/#/api/sap.m.Title) for headings. `level` follows the structure of the page. For the size, use `titleStyle`.
- Without a visible title, use a `core:InvisibleText` and `ariaLabelledBy`.
- Give every `Dialog` a `title`.

---

## 13 Security

### 13.1 Treat client-side checks as convenience; the backend decides

The user controls the browser. Every check there can be switched off, and every request can be sent without the app. SAP's documentation says the same: [the server always has to validate the data again](https://ui5.sap.com/#/topic/91f3b66b6f4d1014b6dd926db0e91070).

```xml
<!-- ✅ Spares the user a useless click; the service checks the authorization again -->
<Button
	text="{i18n>approve}"
	visible="{CanApprove}"
	press=".onApprove" />
```

- A hidden button, a disabled field or a filter in the app protects nothing. A user can call the service directly.
- Do not load data that the user may not see and then hide it. It is visible in the network trace.
- Do not decide on roles in the app, for example by comparing a user name. Let the service return what the user may do.

The checks belong in the backend: [GWGuide Rule 7.1](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#71-check-business-authorization-for-every-read-and-every-change-in-the-dpc-or-in-the-class-it-calls) and [ABAPGuide Rule 8.1](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#81-check-authorization-wherever-business-data-is-read-or-changed-and-evaluate-sy-subrc).

### 13.2 Show untrusted text only through controls that escape it; never build HTML from strings

UI5 controls [escape the text they show](https://ui5.sap.com/#/topic/91f0bd316f4d1014b6dd926db0e91070). A `<script>` in a comment field appears as text and does not run. HTML that is put together from strings loses this protection, and a value from the database becomes code (cross-site scripting).

```js
// ✅
this.byId("Comment").setText(sComment);

// ❌
this.byId("Comment").getDomRef().innerHTML = `<b>${sComment}</b>`;

// ❌ Preview is a core:HTML control
this.byId("Preview").setContent(`<div>${sComment}</div>`);
```

- Untrusted is every text that a user or another system has entered, also when your own backend delivers it.
- Do not escape a text before you give it to a control. The control expects it unescaped.
- To show a PDF, use `sap.m.PDFViewer` instead of an `<iframe>` made from a string.
- Where HTML from strings cannot be avoided, encode every value with [`encodeXML`](https://ui5.sap.com/#/api/module:sap/base/security/encodeXML).

### 13.3 Sanitize HTML before it reaches `FormattedText`, `core:HTML` or a rich text editor

Some texts are meant to be HTML, such as a long text with bold words. The controls for this protect differently:

| Control | Protection |
|---|---|
| [`sap.m.FormattedText`](https://ui5.sap.com/#/api/sap.m.FormattedText) | Shows only a limited set of tags and only safe links |
| [`sap.ui.core.HTML`](https://ui5.sap.com/#/api/sap.ui.core.HTML) | None by default; scripts in the content run |
| [`sap.ui.richtexteditor.RichTextEditor`](https://ui5.sap.com/#/topic/91f3768f6f4d1014b6dd926db0e91070) | Sanitizes by default (`sanitizeValue`) |

```xml
<!-- ✅ -->
<FormattedText htmlText="{LongText}" />

<!-- ✅ Only when FormattedText lacks a tag -->
<core:HTML
	content="{LongText}"
	sanitizeContent="true" />

<!-- ❌ -->
<core:HTML content="{LongText}" />
```

- Never set `sanitizeValue` to `false`.
- The backend also cleans the text before it stores it. Other consumers may have no such protection.

The chapters are [`TOOLS/FORMATTEDTEXT/FormattedText.xml`](../TOOLS/FORMATTEDTEXT/FormattedText.xml) and [`TOOLS/HTML/Html.xml`](../TOOLS/HTML/Html.xml). The second one shows fixed content, so it needs no sanitizer.

The order of the controls and the check in the backend are team rules.

### 13.4 Keep the app compatible with a strict CSP: no inline script, no `eval`

A [Content Security Policy](https://ui5.sap.com/#/topic/fe1a6dba940e479fb7c3bc753f92b28c) (CSP) tells the browser which scripts may run. It stops many injected scripts, but only when the app itself needs no exception. SAP [strongly recommends](https://ui5.sap.com/#/topic/1f81a093a9f3433983dcb2ebe11cd4cd) CSP-compliant apps.

```html
<!-- ✅ index.html -->
<script
	id="sap-ui-bootstrap"
	src="resources/sap-ui-core.js"
	data-sap-ui-compat-version="edge"
	data-sap-ui-async="true"
	data-sap-ui-on-init="module:sap/ui/core/ComponentSupport"
	data-sap-ui-resource-roots='{ "com.serhatmercan": "./" }'></script>

<!-- ❌ -->
<script>
	sap.ui.getCore().attachInit(function () { startApp(); });
</script>
```

- The attribute names with hyphens are [documented since 1.120](https://ui5.sap.com/#/topic/91f2d03b6f4d1014b6dd926db0e91070). Older versions use `data-sap-ui-oninit` and `data-sap-ui-resourceroots`.
- SAP asks new apps to set [`data-sap-ui-compat-version="edge"`](https://ui5.sap.com/#/topic/9feb96da02c2429bb1afcf6534d77c79); every other value, the default included, is deprecated. The UI5 linter reports a bootstrap without it. [`TYPESCRIPT/webapp/index.html`](../TYPESCRIPT/webapp/index.html) sets it.
- Write no `<script>` with code in the HTML, no `onclick="…"` and no `javascript:` links.
- Use no `eval` and no `new Function()`, and pass no text as the first argument of `setTimeout`.
- Load everything asynchronously (3.2). Synchronous loading needs `unsafe-eval`.

> ⚠️ **VERSION-DEPENDENT: CSP support of the libraries.** Some libraries still need `unsafe-eval` or `unsafe-inline`. [SAP's page](https://ui5.sap.com/#/topic/fe1a6dba940e479fb7c3bc753f92b28c) lists them; read it in the version of your app. Test a policy with the header `Content-Security-Policy-Report-Only` before you enforce it.

### 13.5 Let the OData model handle the CSRF token; pass it on only for uploads

The OData model [reads the token and sends it with every change](https://ui5.sap.com/#/topic/91f3e6056f4d1014b6dd926db0e91070). Code that fetches it again adds a round trip and a source of errors. Requests outside the model, such as a file upload, need the token from you:

```js
// ✅ V2: take the token from the model
async onUpload() {
	const oFileUploader = this.byId("FileUploader");
	const sToken = await this.getModel().securityTokenAvailable();

	oFileUploader.destroyHeaderParameters();
	oFileUploader.addHeaderParameter(new FileUploaderParameter({
		name: "x-csrf-token",
		value: sToken
	}));
	oFileUploader.setSendXHR(true);
	oFileUploader.upload();
}
```

- `FileUploader` sends header parameters [only with `sendXHR`](https://ui5.sap.com/#/api/sap.ui.unified.FileUploader).
- `getSecurityToken()` is [deprecated since 1.119](https://ui5.sap.com/#/api/sap.ui.model.odata.v2.ODataModel). Use `securityTokenAvailable()`.
- Never write the token to a log or into a URL.
- When an upload fails because of the token, correct the app. Do not have the check switched off in the backend: [GWGuide Rule 7.4](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#74-change-data-only-through-post-put-merge-patch-or-delete-and-keep-the-csrf-check-switched-on).

### 13.6 Check a URL before opening it, and send no user data to third parties

A URL from a data field can point anywhere, or start with `javascript:`. Define the targets you allow, and check against them with the [`URLListValidator`](https://ui5.sap.com/#/api/module:sap/base/security/URLListValidator) (since 1.85):

```js
// ✅ Once in Component.js
URLListValidator.add("https", "docs.example.com");

// ✅
onOpenDocument(oEvent) {
	const sUrl = oEvent.getSource().getBindingContext().getProperty("DocumentUrl");

	if (!URLListValidator.validate(sUrl)) {
		MessageBox.error(this.getText("urlNotAllowed"));
		return;
	}
	openWindow(sUrl);
}

// ❌
onOpenDocument(oEvent) {
	window.open(oEvent.getSource().getBindingContext().getProperty("DocumentUrl"), "_blank");
}
```

- While the list is empty, `validate` checks only [whether the URL is valid](https://ui5.sap.com/#/topic/91f3768f6f4d1014b6dd926db0e91070), not where it leads.
- With the first entry, every other target is rejected, also for links in sanitized HTML (13.3). The list is shared by the whole page. In the launchpad, agree on it with the operator, and never call `clear()`.
- Validate an absolute URL. The validator does not resolve relative ones.
- [`sap/ui/util/openWindow`](https://ui5.sap.com/#/api/module:sap/ui/util/openWindow) (since 1.84) opens the window with `noopener` and `noreferrer`, so that the new page has no access to the app.

Call no external service from the browser with data of the user, such as the location, the name or the IP address. Such a service needs an approval, and the call goes through the backend or a configured destination. This paragraph is a team rule.

### 13.7 Put no credentials, hosts or personal data into code, logs, URLs or browser storage

The user can read everything the browser loads: the source, the manifest, source maps and the browser storage. A URL also ends up in the browser history and in server logs.

The manifest names the service with a relative path (3.3). The server or a destination knows the host:

```json
"dataSources": {
	"mainService": {
		"uri": "/sap/opu/odata/sap/ZSM_ORDER_SRV/",
		"type": "OData"
	}
}
```

```js
// ✅ Logs the technical fact, not the data
Log.error("Order could not be saved", String(oError?.statusCode ?? ""));

// ❌
const sServiceUrl = "https://<host>:<port>/sap/opu/odata/sap/ZSM_ORDER_SRV/";
const mHeaders = { Authorization: "Basic <credentials>" };

// ❌
localStorage.setItem("user", JSON.stringify(oUser));
Log.info("Current user", JSON.stringify(oUser));
```

- Hosts and users belong in destinations, or in a local file that is never committed.
- Keep only harmless settings in `localStorage`, such as a chosen view. Use a key with the prefix of the app, and remove only that key. `localStorage.clear()` also deletes the data of other apps on the same host.
- A route pattern contains technical keys, no names and no e-mail addresses.
- A secret that was committed once counts as known. Change it. Deleting the line is not enough.

The same rules apply in ABAP: [ABAPGuide Rule 8.5](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#85-never-hard-code-credentials-hosts-or-destinations) and [ABAPGuide Rule 8.8](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#88-log-no-secrets-and-no-personal-data-beyond-what-the-purpose-needs).

This is a team rule.

---

## 14 Routing and Launchpad

### 14.1 Navigate through the router, with matching names for route, target and view

The router keeps the URL, the browser history and the visible page in step. Code that swaps pages by hand, for example with `oApp.to()`, breaks the Back button and the reload. UI5 describes the parts under [Routing and Navigation](https://ui5.sap.com/#/topic/3d18f20bd2294228acb6910d8e8a5fb5).

```json
"routing": {
	"config": {
		"routerClass": "sap.m.routing.Router",
		"type": "View",
		"viewType": "XML",
		"path": "com.serhatmercan.view",
		"controlId": "App",
		"controlAggregation": "pages",
		"async": true,
		"bypassed": { "target": "NotFound" }
	},
	"routes": [
		{ "name": "Main", "pattern": "", "target": "Main" },
		{ "name": "Order", "pattern": "Orders/{OrderID}", "target": "Order" }
	],
	"targets": {
		"Main": { "id": "Main", "name": "Main", "level": 1 },
		"Order": { "id": "Order", "name": "Order", "level": 2 },
		"NotFound": { "id": "NotFound", "name": "NotFound", "transition": "show" }
	}
}
```

- One screen has one name: the route `Order` shows the target `Order`, which loads `Order.view.xml`.
- Navigate with `navTo` and the route name. Never write the hash yourself.
- The `level` sets the direction of the slide animation.

[`PAGE/NAVIGATION/Navigation.js`](../PAGE/NAVIGATION/Navigation.js) shows the variants of `navTo`.

The matching names are a team rule.

### 14.2 Put the object key into the route, so that a reload or a shared link works

A model lives only until the next reload. When the key of the object is kept there, a reload, a bookmark or a link in an e-mail opens an empty page. With the key as a [mandatory parameter](https://ui5.sap.com/#/topic/f96d2522a5ca4382a274ae3c6d002ca0) of the pattern, the URL is enough to show the object.

```js
// ✅ Route pattern: Orders/{OrderID}
onOpenOrder(oEvent) {
	const sOrderId = oEvent.getSource().getBindingContext().getProperty("OrderID");

	this.getRouter().navTo("Order", { OrderID: encodeURIComponent(sOrderId) });
}

// ❌ Route pattern: Order
onOpenOrder(oEvent) {
	const sOrderId = oEvent.getSource().getBindingContext().getProperty("OrderID");

	this.getModel("model").setProperty("/OrderID", sOrderId);
	this.getRouter().navTo("Order");
}
```

The target decodes the key and then binds the view as in 7.3.

- `navTo` leaves [reserved characters such as `/` and `?`](https://ui5.sap.com/#/api/sap.ui.core.routing.Router) as they are. Encode a key that can contain them, and [decode it with `decodeURIComponent`](https://ui5.sap.com/#/topic/2366345a94f64ec1a80f9d9ce50a59ef) in the target.
- Pass the key, not the whole object. The target reads the current data.
- The key is technical. Names and e-mail addresses do not belong in a URL (13.7).

[`APPLICATION/Object.controller.js`](../APPLICATION/Object.controller.js) reads the key from the route `Object/{ID}`; a second route `ObjectCreate` opens the same view for a new entry.

### 14.3 Handle an unknown route and a missing object with a not-found page

Two things can be wrong with a link: no route matches it, or the object behind it does not exist. Without handling, the user sees an empty page in both cases.

- **No route matches.** The router shows the target in [`bypassed`](https://ui5.sap.com/#/topic/e047e0596e8a4a1db50f4a53c11f4276) (14.1). The key is written in lower case.
- **The object is missing.** The binding has no context. Show the same target [without changing the hash](https://ui5.sap.com/#/topic/d9efab307ecc42b180b12cc8956e22d7), so that the wrong link stays visible:

```js
// ✅
bindOrder(sPath) {
	this.getView().bindElement({
		path: sPath,
		events: {
			change: () => {
				if (!this.getView().getBindingContext()) {
					this.getRouter().getTargets().display("NotFound");
				}
			}
		}
	});
}
```

- Build the page with [`sap.m.IllustratedMessage`](https://ui5.sap.com/#/api/sap.m.IllustratedMessage). `sap.m.MessagePage` is [deprecated since 1.112](https://ui5.sap.com/#/api/sap.m.MessagePage).
- Give the page [a way back](https://ui5.sap.com/#/topic/66670b0aab3948469d5cc8276113e9ea).

The page is [`APPLICATION/NotFound.view.xml`](../APPLICATION/NotFound.view.xml).

### 14.4 Navigate to other apps by intent through the launchpad service, and handle its absence

An intent such as `Customer-display` names what the user wants to do, not where the app is. The launchpad finds the app and checks whether the user has it. A URL built by hand breaks when the launchpad or the app moves.

```js
// ✅
async onOpenCustomer(oEvent) {
	const sCustomerId = oEvent.getSource().getBindingContext().getProperty("CustomerID");
	const oContainer = sap.ui.require("sap/ushell/Container");

	if (!oContainer) {
		MessageToast.show(this.getText("launchpadOnly"));
		return;
	}

	const oTarget = {
		target: { semanticObject: "Customer", action: "display" },
		params: { CustomerID: sCustomerId }
	};
	const oComponent = this.getOwnerComponent();

	try {
		const oNavigation = await oContainer.getServiceAsync("Navigation");
		const [oResult] = await oNavigation.isNavigationSupported([oTarget], oComponent);

		if (oResult.supported) {
			await oNavigation.navigate(oTarget, oComponent);
		} else {
			MessageToast.show(this.getText("appNotAvailable"));
		}
	} catch (oError) {
		this.showError(oError);
	}
}
```

- `sap.ui.require` with a single name returns the module only when it is already loaded. In a standalone app it is not, so the result is `undefined`.
- `getService` is [deprecated since 1.77](https://ui5.sap.com/#/api/sap.ushell.Container). Use `getServiceAsync`.
- To return to the home page, navigate to `{ target: { shellHash: "#" } }`. SAP [warns against `#Shell-home`](https://ui5.sap.com/#/api/sap.ushell.services.Navigation).

> ⚠️ **VERSION-DEPENDENT: the `Navigation` service.** It exists [since 1.120](https://ui5.sap.com/#/api/sap.ushell.services.Navigation). Older versions use [`CrossApplicationNavigation`](https://ui5.sap.com/#/api/sap.ushell.services.CrossApplicationNavigation), which is deprecated since 1.120, and reach the container through the global `sap.ushell.Container`.

[`PAGE/NAVIGATION/Navigation.js`](../PAGE/NAVIGATION/Navigation.js) shows the older calls.

### 14.5 Declare inbound intents in the manifest, and read start parameters from the component

The [manifest](https://ui5.sap.com/#/topic/be0cf40f61184b358b5faedaec98b2da) tells which intents the app answers and which parameters it takes. Other teams and the launchpad administrator read it there, not in the code.

```json
"crossNavigation": {
	"inbounds": {
		"OrderDisplay": {
			"semanticObject": "SalesOrder",
			"action": "display",
			"signature": {
				"parameters": {
					"OrderID": { "required": false }
				},
				"additionalParameters": "ignored"
			}
		}
	}
}
```

The launchpad passes the values as [component data](https://ui5.sap.com/#/topic/ecbc417ff264498b96bc364c53280242). Each parameter arrives as an array:

```js
// ✅ Component.js
init() {
	UIComponent.prototype.init.apply(this, arguments);

	const oRouter = this.getRouter();
	const sOrderId = this.getComponentData()?.startupParameters?.OrderID?.[0];

	oRouter.initialize();

	if (sOrderId && !oRouter.getHashChanger().getHash()) {
		oRouter.navTo("Order", { OrderID: encodeURIComponent(sOrderId) }, true);
	}
}

// ❌ Reads the URL of the launchpad
const sOrderId = new URLSearchParams(window.location.search).get("OrderID");
```

- An existing hash wins. Otherwise a reload on another page would jump back to the start parameter.
- The third argument of `navTo` replaces the history entry, so that Back leaves the app.
- A start parameter comes from a URL. Treat it as untrusted input (13.1).
- Outside the launchpad there is no component data. The optional chaining covers that case.

---

## 15 Fiori Elements, Annotations and Smart Controls

### 15.1 Use Fiori elements for OData V4 in new apps; keep the V2 templates for existing ones

> **Lifecycle:** `ABAP CLOUD / MODERN CONTEXT`. Fiori elements for OData V4 needs a V4 service. Existing apps on the V2 templates are `CLASSIC BUT STILL RELEVANT`.

SAP [recommends the V4 version for new applications](https://ui5.sap.com/#/topic/03265b0408e2432c9571d6b3feb6b1fd). It offers building blocks in addition to the floorplans, so one app can mix generated pages with freestyle parts.

| | OData V2 | OData V4 |
|---|---|---|
| Library | `sap.suite.ui.generic.template` | `sap.fe.templates` |
| Configuration in the manifest | `sap.ui.generic.app` | `sap.ui5/routing/targets` |
| Parts for own pages | smart controls (15.6) | [building blocks](https://ui5.sap.com/#/topic/24c1304739dd4f19af0ce2482c4d9bbe) |

- The two versions share no extension code. Check the version of each example before you copy it; SAP documents most topics twice.
- Do not move a V2 app to V4 only for the template. The service decides (1.5).

The examples of this guide use V2: [`LISTREPORT/manifest.json`](../LISTREPORT/manifest.json), [`ANALYTICALLISTPAGE/manifest.json`](../ANALYTICALLISTPAGE/manifest.json) and [`OVERVIEWPAGE/manifest.json`](../OVERVIEWPAGE/manifest.json).

### 15.2 Keep UI annotations in CDS; use a local annotation file only for what one app needs

SAP [recommends maintaining annotations in the backend](https://ui5.sap.com/#/topic/83c89ccef12f48ab98f6c3811bd025b3). They then live next to the data model, and every app on the service can use them. A local file serves only the app that contains it.

| Where | What |
|---|---|
| Metadata extension in CDS | Columns, field groups, filters, labels: everything that describes the data |
| Local annotation file | A difference that only this app needs, or a backend that you cannot change |

- A term in a local file [replaces the backend term as a whole](https://ui5.sap.com/#/topic/83c89ccef12f48ab98f6c3811bd025b3). A local `UI.LineItem` with one column hides all others.
- Register the file in `dataSources` of the manifest, as in [`LISTREPORT/manifest.json`](../LISTREPORT/manifest.json).
- Put its texts into i18n (10.1).

How to write the annotations is described in [CDSGuide Rule 3.6](https://github.com/serhatmercan/CDSGuide/blob/master/docs/CDS-Development-Rules.md#36-put-presentation-annotations-into-metadata-extensions) and [CDSGuide Rule 9.5](https://github.com/serhatmercan/CDSGuide/blob/master/docs/CDS-Development-Rules.md#95-write-one-metadata-extension-per-entity-and-layer). The same terms in XML are in [`ANNOTATION/Annotation.xml`](../ANNOTATION/Annotation.xml).

### 15.3 Extend in this order: annotation, manifest setting, extension point, controller extension

Each step puts more code into the responsibility of the app. SAP says to use extensions [only when annotations and manifest settings cannot do it](https://ui5.sap.com/#/topic/d9c146a4e0f049108cf8231bfca5585b), and the same holds [for V2](https://ui5.sap.com/#/topic/a5d985e8958743c8a99c09f31f117cbb).

1. **Annotation:** a column, a field group, a criticality.
2. **Manifest setting:** the table type, the initial load, a variant.
3. **Extension point:** a custom column, section or filter as a fragment.
4. **Controller extension:** logic at a documented hook, such as a check before saving.

Replacing a whole controller is not a step in this list. SAP [prefers controller extensions](https://ui5.sap.com/#/topic/b0b14bf4dcdb476fb0d63877c1beff7c) for most cases.

When a page needs extensions in most of its parts, the floorplan does not fit. Go back to 1.6.

The order of steps 3 and 4 is a team rule.

### 15.4 Write controller extensions with the extension API of the template's generation, not with `sap.ui.controller`

A [class-based controller extension](https://ui5.sap.com/#/topic/21515f09c0324218bb705b27407f5d61) adds methods and overrides documented hooks. Several extensions can work on one controller without knowing each other.

```js
// ✅ V4: ext/controller/OrderPageExt.controller.js
sap.ui.define([
	"sap/ui/core/mvc/ControllerExtension"
], (ControllerExtension) => {
	"use strict";

	return ControllerExtension.extend("com.serhatmercan.ext.controller.OrderPageExt", {

		override: {
			editFlow: {
				onBeforeSave() {
					return this.confirmLargeOrder();
				}
			}
		},

		confirmLargeOrder() {
			// Returns a promise; a rejection stops the save
		}

	});
});

// ❌ Deprecated factory
sap.ui.controller("com.serhatmercan.ext.controller.OrderPageExt", {});
```

The manifest connects the extension to the page:

```json
"extends": {
	"extensions": {
		"sap.ui.controllerExtensions": {
			"sap.fe.templates.ObjectPage.ObjectPageController": {
				"controllerName": "com.serhatmercan.ext.controller.OrderPageExt"
			}
		}
	}
}
```

| | OData V2 | OData V4 |
|---|---|---|
| Page in the manifest | `sap.suite.ui.generic.template.ObjectPage.view.Details` | `sap.fe.templates.ObjectPage.ObjectPageController` |
| Hooks | [`beforeSaveExtension` and others](https://ui5.sap.com/#/api/sap.suite.ui.generic.template.ObjectPage.controllerFrameworkExtensions) | [`editFlow.onBeforeSave` and others](https://ui5.sap.com/#/api/sap.fe.core.controllerextensions.EditFlow) |

> ⚠️ **VERSION-DEPENDENT: class-based extensions in the V2 templates.** SAP describes this form [together with 1.120](https://ui5.sap.com/#/topic/4120052d90374ce8b1cea24a0d8bd317), where `registerControllerExtensions` is deprecated. Verify it in your version before you convert an existing extension.

[`LISTREPORT/ListReportExt.controller.js`](../LISTREPORT/ListReportExt.controller.js) still uses `sap.ui.controller`, which is deprecated (1.2). It stays as a historical example.

### 15.5 Use the extension API instead of generated control IDs

The template creates the controls, and SAP may exchange them in any release. SAP's rule is clear: [do not access controls, properties or models that the framework has created](https://ui5.sap.com/#/topic/d9c146a4e0f049108cf8231bfca5585b). The extension API stays compatible.

```js
// ✅ V4
async onApproveSelected() {
	const oExtensionAPI = this.base.getExtensionAPI();
	const aContexts = oExtensionAPI.getSelectedContexts();

	await this.approveOrders(aContexts);
	await oExtensionAPI.refresh();
}

// ❌ Generated ID
onApproveSelected() {
	const aContexts = this.base.byId("fe::table::Orders::LineItem-innerTable").getSelectedContexts();
}
```

| | OData V2 | OData V4 |
|---|---|---|
| Access | [`extensionAPI` of the page controller](https://ui5.sap.com/#/topic/a5a4ec60365a42a5b7b64b4a0e23cdd6) | [`this.base.getExtensionAPI()`](https://ui5.sap.com/#/topic/bd2994b69ef542998becbc69ab093f7e) |
| Selected rows | `getSelectedContexts()` | `getSelectedContexts()` |
| Reload the list | `refreshTable()` | `refresh()` |

- Controls in your own fragments are yours. Access them by ID as usual.
- Some SAP samples use generated IDs. They work in the version they were written for.

[`CONTROLLER/Controller.js`](../CONTROLLER/Controller.js) notes that generated IDs differ between releases.

### 15.6 Configure smart controls through annotations and their documented events, such as `beforeRebindTable`

> **Lifecycle:** `CLASSIC BUT STILL RELEVANT`. Smart controls belong to existing OData V2 apps (1.7). New V4 apps use Fiori elements and its building blocks (15.1).

A [smart table](https://ui5.sap.com/#/topic/bed8274140d04fc0b9bcb2db42d8bac2) reads its columns from the metadata and binds its inner table again on every search. Code that changes the inner binding is lost with the next search. The event `beforeRebindTable` runs before each binding and receives its parameters:

```xml
<!-- ✅ -->
<smartTable:SmartTable
	id="OrderTable"
	enableAutoBinding="true"
	entitySet="OrderSet"
	requestAtLeastFields="OrderID,Status"
	smartFilterId="OrderFilter"
	tableType="ResponsiveTable"
	beforeRebindTable=".onBeforeRebindOrderTable" />
```

```js
// ✅
onBeforeRebindOrderTable(oEvent) {
	const { filters: aFilters } = oEvent.getParameter("bindingParams");

	aFilters.push(new Filter("IsDeleted", FilterOperator.EQ, false));
}

// ❌ Lost with the next search
onSearch() {
	this.byId("OrderTable").getTable().getBinding("items").filter([
		new Filter("IsDeleted", FilterOperator.EQ, false)
	]);
}
```

- Columns, filters and labels come from annotations (15.2), not from code.
- `requestAtLeastFields` names fields that the code needs and no column shows.
- Read loading errors and results through `bindingParams.events`. The event `dataReceived` is [deprecated since 1.56](https://ui5.sap.com/#/api/sap.ui.comp.smarttable.SmartTable).
- The event of both smart controls is spelled `initialise`.

The chapters are [`TOOLS/SMARTTABLE/SmartTable.xml`](../TOOLS/SMARTTABLE/SmartTable.xml), [`TOOLS/SMARTFILTERBAR/SmartFilterBar.xml`](../TOOLS/SMARTFILTERBAR/SmartFilterBar.xml) and [`TOOLS/SMARTFIELD/`](../TOOLS/SMARTFIELD/).

---

## 16 Performance

### 16.1 Measure before you optimise

A guess about the slow part is often wrong, and the change makes the code harder to read for nothing. Measure, change one thing, measure again.

| Question | Tool |
|---|---|
| Which requests run, how long, how large? | Network tab of the browser |
| Does the app break known UI5 rules? | [Support Assistant](https://ui5.sap.com/#/topic/57ccd7d7103640e3a187ed55e1d2c163) |
| How long does my own code take? | [`sap/ui/performance/Measurement`](https://ui5.sap.com/#/topic/78880c09a1954a02b49c21357d45c91f) |

- Test with a realistic amount of data. Ten rows hide every problem.
- Start with SAP's [performance checklist](https://ui5.sap.com/#/topic/9c6400eb7dc145b78e94a81e6e390780).
- When one request takes most of the time, the cause is in the backend: [ABAPGuide Rule 9.1](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#91-measure-before-you-optimise).

This is a team rule.

### 16.2 Page long lists by growing or scrolling; do not raise `setSizeLimit`

SAP lists [loading large amounts of data](https://ui5.sap.com/#/topic/966d67c8cc5046419d1b35556cd9e447) as an important performance issue. A list that pages requests only what the user looks at.

```xml
<!-- ✅ -->
<Table
	id="Orders"
	items="{/OrderSet}"
	growing="true"
	growingScrollToLoad="true"
	growingThreshold="50">
	<!-- columns and items -->
</Table>
```

```js
// ❌ Every list of the model can now load 10,000 entries
this.getModel().setSizeLimit(10000);
```

- [`growing`](https://ui5.sap.com/#/topic/9164ba7047b74a25a19baf9c5bb986ae) works for `sap.m.List` and `sap.m.Table`. `sap.ui.table.Table` pages on its own while scrolling. Rule 11.2 helps to choose.
- A model uses [at most 100 entries](https://ui5.sap.com/#/api/sap.ui.model.Model) for a list binding by default. A control without paging, such as `ComboBox`, therefore shows only the first 100.
- When a `ComboBox` needs more than that, use an input with a value help. For a small fixed list slightly above the limit, set [`length` in that one binding](https://ui5.sap.com/#/topic/91f0d8ab6f4d1014b6dd926db0e91070) instead of changing the model.

[`APPLICATION/CRUD.js`](../APPLICATION/CRUD.js) reads in blocks with `$skip` and `$top`. This is meant for a mass export, not for a list on the screen.

### 16.3 Request only the fields and expansions the screen shows

Without a selection, the service returns every property of the entity, also the calculated ones. SAP recommends [a `$select` for list bindings](https://ui5.sap.com/#/topic/408b40efed3c416681e1bd8cdd8910d4) of the V2 model.

```xml
<!-- ✅ V2 -->
<List
	id="Customers"
	items="{ path: '/CustomerSet', parameters: { select: 'CustomerID,CustomerName' } }">
	<!-- items -->
</List>
```

- Include the key properties. The V4 model derives the whole list on its own (8.2).
- Expand only what is visible at once. Bind the items of a closed tab when the user opens it.
- Do not create hidden controls in advance. An invisible table is [still created and still bound](https://ui5.sap.com/#/topic/966d67c8cc5046419d1b35556cd9e447). Load a fragment when it is needed (5.6).

What an expansion costs in the backend is described in [GWGuide Rule 11.4](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#114-keep-the-cost-of-expand-in-view-a-navigation-is-read-once-per-parent-entity).

### 16.4 Filter, sort and count on the server

The browser holds only the entries loaded so far. A filter or a total in JavaScript is therefore wrong as soon as the list has a second page, and loading everything first is slow.

```js
// ✅
onSearchOrders(oEvent) {
	const sQuery = oEvent.getParameter("query");
	const aFilters = sQuery ? [new Filter("CustomerName", FilterOperator.Contains, sQuery)] : [];

	this.byId("Orders").getBinding("items").filter(aFilters, FilterType.Application);
}

// ❌ Sees only the loaded rows
onSearchOrders(oEvent) {
	const sQuery = oEvent.getParameter("query");
	const aItems = this.byId("Orders").getItems();

	aItems.forEach(oItem => oItem.setVisible(oItem.getTitle().includes(sQuery)));
}
```

- Read the total from the binding with `getLength()`, not from the number of items.
- The V2 model sends [a separate `$count` request](https://ui5.sap.com/#/api/sap.ui.model.odata.CountMode) by default. `"defaultCountMode": "Inline"` saves this round trip.
- Let the service compute sums over many rows. SAP names [aggregation on the client](https://ui5.sap.com/#/topic/966d67c8cc5046419d1b35556cd9e447) as something to avoid.

The service must support this: [GWGuide Rule 11.1](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#111-push-filter-orderby-top-and-skip-into-the-database-read-use-iwbepcl_mgw_data_util-only-for-small-bounded-sets) and [GWGuide Rule 11.3](https://github.com/serhatmercan/GWGuide/blob/master/docs/Gateway-Development-Rules.md#113-answer-inlinecount-and-count-with-a-count-on-the-database).

### 16.5 Ship a component preload, and load rarely used libraries on demand

Without a preload, the browser requests every controller, view and fragment one by one. The build puts them into one file, [`Component-preload.js`](https://ui5.sap.com/#/topic/408b40efed3c416681e1bd8cdd8910d4).

- Deploy the result of the build, not the source folder. The build runs with UI5 CLI or SAP Fiori tools.
- Check the Network tab after the first deployment. `Component-preload.js` must load, and single controllers must not.

A library that only one function needs is marked as [`lazy`](https://ui5.sap.com/#/topic/8521ad1955f340f9a6207d615c88d7fd) in the manifest (3.3). The app loads it before the first use:

```js
// ✅ sap/ui/core/Lib is imported as Library
async onExportOrders() {
	try {
		await Library.load({ name: "sap.ui.export" });
	} catch (oError) {
		this.showError(oError);
		return;
	}

	sap.ui.require(["sap/ui/export/Spreadsheet"], (Spreadsheet) => {
		this.exportOrders(Spreadsheet);
	}, (oError) => this.showError(oError));
}
```

[`Library.load`](https://ui5.sap.com/#/api/sap.ui.core.Lib) exists since 1.118. Older versions use `sap.ui.getCore().loadLibrary()` with `{ async: true }`.

### 16.6 Do not force a refresh or a re-rendering; let the binding update the screen

A change in the model reaches the control through its binding. UI5 collects the changes and renders once. A forced update repeats this work, and it often hides the real error, such as a change made past the model API (6.3).

```js
// ✅ Reloads the one list that has changed
this.byId("Orders").getBinding("items").refresh();

// ❌ Reloads all data of the model and renders the whole view again
this.getModel().refresh(true);
this.getView().rerender();
```

- `rerender()` is [no longer recommended since 1.70](https://ui5.sap.com/#/api/sap.ui.core.Control). Rely on the invalidation that every setter triggers.
- The V2 model [refreshes after its own changes](https://ui5.sap.com/#/api/sap.ui.model.odata.v2.ODataModel) (`refreshAfterChange`). Call `refresh` only for data that changed in another way, such as by a function import.

---

## 17 Testing

### 17.1 Write unit tests for formatters, types and modules

A formatter or a module without a view (4.3) needs no browser clicks and no service to be tested. These tests run in milliseconds and show the exact place of an error. UI5 uses [QUnit](https://ui5.sap.com/#/topic/09d145cd86ee4f8e9d08715f1b364c51) for them.

```js
// ✅ test/unit/model/OrderRules.qunit.js
sap.ui.define([
	"com/serhatmercan/model/OrderRules"
], (OrderRules) => {
	"use strict";

	QUnit.module("OrderRules");

	QUnit.test("reports an empty customer", (assert) => {
		const aMissingFields = OrderRules.getMissingFields({ CustomerID: "", Quantity: 1 });

		assert.deepEqual(aMissingFields, ["CustomerID"]);
	});

	QUnit.test("accepts a complete order", (assert) => {
		const aMissingFields = OrderRules.getMissingFields({ CustomerID: "C1", Quantity: 1 });

		assert.deepEqual(aMissingFields, []);
	});
});
```

- Test the edges: empty, `null`, zero, the largest value.
- The name of the test says what is expected, not which method runs.
- A bug gets a test first. The fix turns it green.
- Code that cannot be tested without a view usually belongs in a module.

> ⚠️ **VERSION-DEPENDENT: test starter.** Newer versions start QUnit and OPA5 tests through the [test starter](https://ui5.sap.com/#/topic/032be2cb2e1d4115af20862673bedcdb). The documentation of 1.120 does not contain it. Use a plain QUnit page there.

In TypeScript, the test starter needs four files, as in the [walkthrough in TypeScript](https://ui5.sap.com/#/topic/750c8c1e2ec1479ea58a4aaf9ee2ab82):

| File | Content |
|---|---|
| `test/testsuite.qunit.html` | Loads `sap/ui/test/starter/createSuite.js`; the page that lists the tests |
| `test/testsuite.qunit.ts` | The suite configuration (`SuiteConfiguration`): QUnit version, theme, loader paths, tests |
| `test/Test.qunit.html` | Loads `sap/ui/test/starter/runTest.js`; runs one test of the suite |
| `test/unit/unitTests.qunit.ts` | Imports the unit tests |

Import the code under test by its full namespace path, never by a relative path. [`TYPESCRIPT/webapp/test/unit/model/OrderRules.qunit.ts`](../TYPESCRIPT/webapp/test/unit/model/OrderRules.qunit.ts) tests [`TYPESCRIPT/webapp/model/OrderRules.ts`](../TYPESCRIPT/webapp/model/OrderRules.ts) with the edge cases above.

This is a team rule.

### 17.2 Cover the main user journeys with integration tests

A unit test does not notice a wrong binding or a broken route. SAP recommends [OPA5 for integration tests](https://ui5.sap.com/#/topic/7cdee404cac441888539ed7bfe076e57). It is part of UI5, works with controls instead of HTML and waits for them on its own.

```js
// ✅ The journey reads like the user story
opaTest("Should open an order from the list", (Given, When, Then) => {
	Given.iStartMyUIComponent({
		componentConfig: { name: "com.serhatmercan", manifest: true }
	});

	When.onTheOrderList.iPressTheFirstOrder();

	Then.onTheOrderPage.iShouldSeeTheOrder();
	Then.iTeardownMyApp();
});

// ✅ The page object knows the controls
Opa5.createPageObjects({
	onTheOrderPage: {
		assertions: {
			iShouldSeeTheOrder() {
				return this.waitFor({
					id: "OrderTitle",
					viewName: "com.serhatmercan.view.Order",
					success: () => Opa5.assert.ok(true, "The order is shown"),
					errorMessage: "The order is not shown"
				});
			}
		}
	}
});
```

- Test the few journeys that the business cannot do without: open, create, change, and the most important error.
- Put the access to controls into [page objects](https://ui5.sap.com/#/topic/f2f843d375384d56bbf955a80ee66ab6). A changed view then changes one file.
- Find controls by their stable ID (5.3), never by a CSS class or a generated ID.
- Run the tests against a mock service (17.3). SAP [advises against OPA5 for end-to-end tests](https://ui5.sap.com/#/topic/2696ab50faad458f9b4027ec2f9b884d) with a real backend.

In TypeScript, a page object is a class that extends `Opa5`, as in the [walkthrough in TypeScript](https://ui5.sap.com/#/topic/412f0b6fa5af4ba191241435b92b3f2d). Its methods run when the journey builds the OPA queue, before any control exists: read runtime state, such as a value an earlier step stored, inside `matchers`, `actions` or `success`, never in the method body. [`TYPESCRIPT/webapp/test/integration/OrderJourney.ts`](../TYPESCRIPT/webapp/test/integration/OrderJourney.ts) and the page objects in [`TYPESCRIPT/webapp/test/integration/pages/OrderListPage.ts`](../TYPESCRIPT/webapp/test/integration/pages/OrderListPage.ts) follow this.

To run the tests without a person at the browser, `ui5-test-runner` starts the server, runs the suite in a headless browser and stops the server again; the `test` script in [`TYPESCRIPT/package.json`](../TYPESCRIPT/package.json) uses it with an installed Edge or Chrome. [`karma-ui5`](https://github.com/SAP/karma-ui5) is deprecated; its README recommends a successor from the UI5 community.

wdi5 is the alternative. It drives a real browser from outside and also suits end-to-end tests. Choose one of the two for integration tests in a project.

OPA5 as the standard and the choice of journeys are team rules.

### 17.3 Test against a mock service with neutral data, never with business data

A test against a shared system fails when somebody changes the data there. A mock service returns the same data every time and works without a connection.

```js
// ✅ localService/mockserver.js, for an OData V2 service
init() {
	const sPath = sap.ui.require.toUrl("com/serhatmercan/localService");
	const oMockServer = new MockServer({
		rootUri: "/sap/opu/odata/sap/ZSM_ORDER_SRV/"
	});

	oMockServer.simulate(`${sPath}/metadata.xml`, {
		sMockdataBaseUrl: `${sPath}/mockdata`,
		bGenerateMissingMockData: true
	});
	oMockServer.start();
}
```

- The [`MockServer`](https://ui5.sap.com/#/topic/69d3cbd4150c4ffb884e788f7f60fd93) of UI5 supports only OData V2. For V4, the same page points to the mock functions of CAP Node.js.
- For V4 without CAP, the [fe-mockserver](https://github.com/SAP/open-ux-odata) (`@sap-ux/ui5-middleware-fe-mockserver`) serves the metadata and JSON files as UI5 server middleware. A script `<EntitySet>.js` next to the data adds what JSON cannot: generated keys, actions and backend errors. [`TYPESCRIPT/ui5.yaml`](../TYPESCRIPT/ui5.yaml) configures it; [`TYPESCRIPT/webapp/localService/data/Orders.js`](../TYPESCRIPT/webapp/localService/data/Orders.js) is such a script. The data lives in memory and is reset when the server starts.
- Write the mock data yourself: "Customer 1", "Material A". Never export it from a system, not even from a test system. It can contain real names and prices.
- Exclude `test/` and `localService/` from the deployment, as in [`DEPLOYMENT/ui5-deploy.yaml`](../DEPLOYMENT/ui5-deploy.yaml).

The same rule for ABAP is [ABAPGuide Rule 10.8](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#108-isolate-database-access-with-the-abap-sql-and-cds-test-double-frameworks-never-use-real-data).

The neutral data is a team rule.

---

## 18 Custom Controls

### 18.1 Write a custom control only when no standard control or composition fits, and use only the public API of the parent

A custom control has no maintenance by SAP. Keyboard handling, screen reader support, themes and right-to-left languages become your task.

Try these steps first:

1. A standard control with other properties.
2. Several standard controls in a fragment (5.5).
3. A standard control with an own formatter or type (6.4, 6.5).

When you extend an existing control:

- Call only methods that the API Reference lists as public or protected. A member with `_` can [disappear with any update](https://ui5.sap.com/#/topic/91f087396f4d1014b6dd926db0e91070).
- Call the method of the parent when you override a hook such as `init`, `exit` or `onAfterRendering`.
- Do not rely on the HTML that the parent renders (1.4).
- Release in `exit` what the control has created.

A control that several apps use belongs in [a library](https://ui5.sap.com/#/topic/8dcab0011d274051808f959800cabf9f).

[`CUSTOMCONTROL/Table.js`](../CUSTOMCONTROL/Table.js) extends `sap.m.Table` for pasting from a spreadsheet. It reads the private member `_$input` and therefore also shows the risk: check it again after each UI5 update.

The order of the steps is a team rule.

### 18.2 Render through the current renderer API, which escapes text

The renderer describes the HTML step by step. SAP says that [all new code should use only the new API](https://ui5.sap.com/#/topic/c9ab34570cc14ea5ab72a6d1a4a03e3f). Its method `text` escapes the value, while the old `write` puts a string into the page as it is.

```js
// ✅ control/StockLevel.js
sap.ui.define([
	"sap/ui/core/Control"
], (Control) => {
	"use strict";

	return Control.extend("com.serhatmercan.control.StockLevel", {

		metadata: {
			properties: {
				text: { type: "string", defaultValue: "" }
			}
		},

		renderer: {
			apiVersion: 2,

			render(oRm, oControl) {
				oRm.openStart("div", oControl);
				oRm.class("zsmStockLevel");
				oRm.openEnd();
				oRm.text(oControl.getText());
				oRm.close("div");
			}
		}

	});
});

// ❌ Deprecated, and a script in the text runs
render(oRm, oControl) {
	oRm.write("<div");
	oRm.writeControlData(oControl);
	oRm.write(`>${oControl.getText()}</div>`);
}
```

- Pass the control to the first `openStart`. UI5 then writes the ID and connects the element with the control.
- A control has exactly one root element.
- Set `apiVersion: 2` only when the renderer fulfils [its contract](https://ui5.sap.com/#/api/sap.ui.core.RenderManager). The setting is not inherited, so each subclass sets it again.
- Never mix the two APIs in one renderer.
- `unsafeHtml` does not escape. Use it only with sanitized HTML (13.3).

The new methods exist [since 1.67](https://ui5.sap.com/#/api/sap.ui.core.RenderManager), and `write` is deprecated since 1.92.

---

## 19 Quality Gates, Deployment and AI Assistance

### 19.1 Release nothing that fails the syntax check, the linters or the tests

A tool finds in seconds what a reviewer overlooks. The reviewer then has time for the questions that no tool answers.

| Gate | Finds |
|---|---|
| Syntax check of JavaScript, XML and JSON | Files that cannot load at all |
| ESLint with the rules of the team | Unused variables, missing `const`, unreachable code |
| [UI5 linter](https://ui5.sap.com/#/topic/b72ccb50eda94ac9b9be454a03ca4213) | Deprecated APIs and global names (1.2, 3.1) |
| Unit and integration tests (section 17) | Broken logic and broken journeys |
| [Support Assistant](https://ui5.sap.com/#/topic/57ccd7d7103640e3a187ed55e1d2c163) | Problems at runtime, such as missing labels (12.1) |

- Run the first four automatically on every change. The Support Assistant needs the running app; use it before each release.
- Fix a finding or suppress it in one place with a reason. Do not switch a rule off for the whole project to get rid of one line.

The same gate for ABAP is [ABAPGuide Rule 13.1](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#131-release-nothing-that-fails-the-syntax-check-abap-unit-or-atc-with-the-team-check-variant).

This is a team rule.

### 19.2 Claim a check only after it ran, and record it without system data

"Tested" without a version and a scope is worth nothing to the next reader. A wrong claim is worse than none, because nobody looks again.

- ✅ "Opened in SAPUI5 1.148, Chrome, with mock data. Create and delete work."
- ✅ "Syntax check passed. Not run in an app."
- ❌ "Should work." "Tested on the development system."

Write down the UI5 version, the kind of check and the result. Leave out system IDs, hosts, users and screenshots with data (13.7).

In UIGuide, the record is the "Review status" section of the [`README.md`](../README.md#review-status). Reading a file is not the same as running it, and the section keeps the two apart.

The same rule for ABAP is [ABAPGuide Rule 13.5](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#135-claim-a-check-in-the-guides-only-after-it-ran-and-record-it).

This is a team rule.

### 19.3 Keep credentials out of the deployment configuration; read them from the environment

The deployment file is committed and everybody with access to the repository reads it. A password in it is known from that moment on, and it stays in the history (13.7).

```yaml
# ✅ ui5-deploy.yaml
configuration:
  target:
    destination: EXAMPLE_DESTINATION
  credentials:
    username: env:UI5_USERNAME
    password: env:UI5_PASSWORD
```

- The values come from the environment of the user or from the secret store of the pipeline.
- A local `.env` file is listed in `.gitignore`. Commit only an example file without values.
- Prefer a destination to a URL. The host then stays out of the file as well.
- Use a technical user with the fewest rights for a pipeline, never the account of a person.

The full file is [`DEPLOYMENT/ui5-deploy.yaml`](../DEPLOYMENT/ui5-deploy.yaml).

This is a team rule.

### 19.4 Treat `neo-app.json` as history; choose routing for the target BTP runtime

> **Lifecycle:** `LEGACY / HISTORICAL REFERENCE`. `neo-app.json` belongs to the Neo environment of SAP BTP and to SAP Web IDE. Its counterpart in the Cloud Foundry environment is [`xs-app.json`](https://help.sap.com/docs/btp/sap-business-technology-platform/routing-configuration-file).

SAP ends the Neo environment [on December 31, 2028](https://help.sap.com/docs/btp/migrating-from-neo-environment-to-multi-cloud-foundation-cloud-foundry-and-kyma/migrating-from-neo-environment-to-multi-cloud-foundation-cloud-foundry-and-kyma), subject to the terms of the contract. Its scenarios move to Cloud Foundry or Kyma.

| Where the app runs | Who routes the requests |
|---|---|
| SAP BTP, Cloud Foundry | The application router, with `xs-app.json` and destinations |
| ABAP system | The system itself; the app needs no routing file |
| Local development | The proxy settings in `ui5.yaml`, never deployed |

- Create no new `neo-app.json`.
- The two files differ in their structure. Write the routes again instead of renaming the file.
- Keep the service path in the manifest relative (3.3), so that only the routing file changes between the platforms.

[`APPLICATION/neo-app.json`](../APPLICATION/neo-app.json) is kept to make old projects readable.

### 19.5 Review generated UI code against a checklist of these rules

Generated UI5 code looks right and often mixes versions: a deprecated call next to a new one, a property that does not exist, a V2 parameter on a V4 model. The person who accepts the code is responsible for it.

| Check | Rule |
|---|---|
| Every control, property, event and method exists in the API Reference of your version | 1.1, 1.3 |
| No deprecated API, no private member | 1.2, 1.4 |
| Calls fit the OData version of the service | 1.5 |
| No global `sap.*` name, no synchronous loading | 3.1, 3.2 |
| Every `xmlns` prefix is declared, and the attributes are in order | 5.2, 5.4 |
| Bindings instead of getters and setters | 6.1 |
| Every request handles its error | 9.1 |
| Every visible text is in i18n, and every input has a label | 10.1, 12.1 |
| No HTML from strings, no host, no credentials | 13.2, 13.7 |

The rules for working with an assistant are in the ABAPGuide and hold here too:

- Accept nothing without a checklist: [ABAPGuide Rule 15.2](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#152-review-generated-abap-against-this-checklist-before-accepting-it).
- Cite the rules by number in `CLAUDE.md` and similar files: [ABAPGuide Rule 15.1](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#151-cite-these-rules-by-number-in-claudemd-and-similar-instruction-files).
- Name the target version in the prompt, here the UI5 version and the OData version: [ABAPGuide Rule 15.3](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#153-state-the-target-language-version-in-every-prompt-that-asks-for-code).
- Ask what was not verified: [ABAPGuide Rule 15.4](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#154-ask-the-assistant-to-list-what-it-did-not-verify).
- Paste no customer data: [ABAPGuide Rule 15.5](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#155-never-paste-customer-data-into-a-prompt).
- Read the result back instead of trusting a success message: [ABAPGuide Rule 15.7](https://github.com/serhatmercan/ABAPGuide/blob/master/docs/ABAP-Development-Rules.md#157-treat-a-tools-success-message-as-a-claim-read-back-the-result).

This is a team rule.

---

## 20 Example Project Profile

The rules leave some decisions to the project. Copy this table into the project's README and fill in the second column. The third column shows the example project in [`APPLICATION/`](../APPLICATION/).

| Decision | Your project | Example: `APPLICATION/` |
|---|---|---|
| Minimum UI5 version (1.1) | `<version>` | 1.118.0, set by `sap/ui/core/Messaging` |
| Theme | `<theme>`; for new apps `sap_horizon` | Not set in the project; the runtime decides |
| OData version (1.5) | `<V2 or V4>` | V2 |
| Namespace (2.5) | `<namespace>` | `xxx`, a placeholder |
| Path of the BaseController (4.1) | `<namespace>/controller/BaseController` | `xxx/controller/BaseController` |
| Fixed files | `<files>` | `App.view.xml`; `App.controller.js` with message model and global busy logic; `Main.view.xml` |
| BaseController helpers | `<methods by purpose>` | Models and navigation: `getModel`, `setModel`, `getRouter`, `onNavBack`. Texts: `getText`. Dialogs: `createDialog`. Collections: `setModelCollection`, `addModelCollectionItem`, `removeModelCollectionItem`, `getCollectionIndexFromEvent`, `onClearModel`. Messages: `getErrorMessage`, `showError`, `onShowMessages`, `onFireToShowMessages`. Service calls: `onRead` and its variants, `onCreate`, `onUpdate`, `onDelete`, `onCallFunction`, `onSubmitChanges` |
| Languages (10.3) | `<languages>`, default English | English |
| Dialogs (5.7) | `<policy>` | `createDialog` for reused dialogs; the item dialog in `Object.controller.js` is created for each entry and destroyed |
| Busy state (9.6) | `<control or global>` | Global indicator for all requests, a project decision |

A deviation is allowed when it is written down with its reason:

| Rule | Deviation | Reason |
|---|---|---|
| 2.3 | `onRead`, `onCreate`, `onCallFunction` and the other service helpers start with `on` | Existing apps call them by these names (4.7) |
| 4.6 | `onFireToShowMessages` waits with `setTimeout` | Existing helper; new code opens the popover as in 9.3 |
| `<number>` | `<what differs>` | `<why>` |

The TypeScript app in [`TYPESCRIPT/`](../TYPESCRIPT/README.md) has a profile of its own:

| Decision | Example: `TYPESCRIPT/` |
|---|---|
| Minimum UI5 version (1.1) | 1.148.0, the long-term line of OpenUI5. The app needs at least 1.123 for `ODataContextBinding#invoke` (8.4); the test starter (17.1) also needs a newer version than 1.120. |
| Theme | `sap_horizon`, in `index.html` |
| OData version (1.5) | V4, served by the fe-mockserver (17.3) |
| Namespace (2.5) | `com.serhatmercan.orders` |
| Path of the BaseController (4.1) | `com/serhatmercan/orders/controller/BaseController`, a V4 BaseController of its own, not a copy of `APPLICATION/BaseController.js` |
| Fixed files | `App.view.xml`; `App.controller.ts` with the content density; `Component.ts` with message model and router |
| BaseController helpers | Models and navigation: `getModel`, `setModel`, `getRouter`, `onNavBack`. Texts: `getText`. Messages: `showError`, `onShowMessages`, and the protected `getValidationMessages` and `showMissingFields`. Service calls: `submitChanges` |
| Languages (10.3) | English |
| Dialogs (5.7) | `ApproveOrder` is created once and reused with a new operation binding; `CreateOrder` is bound to a new entry and destroyed on close |
| Busy state (9.6) | None set by the app; the tables show their own busy indicator while they load (`enableBusyIndicator`, on by default) |
| Tests (17) | QUnit and OPA5 through the test starter, run headless by `ui5-test-runner` (`npm test`) |

| Rule | Deviation | Reason |
|---|---|---|
| 2.1 | No type prefixes | TypeScript declares the types; the reason of 2.1 is JavaScript's missing types (section 21) |
| 6.6 | Group IDs and defaults are constants of the controller module that uses them, and the group IDs appear again in the view bindings | Each constant belongs to one controller and its view; no other module uses them |

---

## 21 TypeScript

These rules apply to apps written in TypeScript. They add to the other sections and replace none of them. The example is [`TYPESCRIPT/`](../TYPESCRIPT/README.md), an OData V4 app on OpenUI5 1.148; each rule links to the file that applies it.

SAP's [TypeScript Support](https://ui5.sap.com/#/topic/a7ee9617bc794b6fad21e4df38e31128) page and the [TypeScript FAQ](https://ui5.sap.com/#/topic/8439949bbdc34141bd2b9194f91d42c2) are the sources. The TypeScript examples in this section use names without type prefixes, because the types are declared (2.1 states its reason for JavaScript).

> ⚠️ **VERSION-DEPENDENT: type definitions.** The FAQ calls the UI5 type definitions ready for productive use since 1.116.

### 21.1 Write UI5 modules as ES modules; let the build create `sap.ui.define`

Write `import` and `export default`, as in the [walkthrough in TypeScript](https://ui5.sap.com/#/topic/e5c58fe81fed4d31988be6899c1188e7). The `ui5-tooling-transpile` extension converts each module into a `sap.ui.define` call: its middleware does it for `ui5 serve`, its task for `ui5 build`. The import list becomes the dependency list of 3.1, so a global name has no place in the code.

```ts
// ✅ webapp/controller/App.controller.ts
import BaseController from "com/serhatmercan/orders/controller/BaseController";
import type Component from "com/serhatmercan/orders/Component";

/**
 * @name com.serhatmercan.orders.controller.App
 */
export default class App extends BaseController {
	public onInit(): void {
		const component = this.getOwnerComponent() as Component;

		this.getView()?.addStyleClass(component.getContentDensityClass());
	}
}
```

- Import UI5 modules by their module path (`sap/m/MessageToast`) and your own app modules by the full namespace path, never by a relative path. Test modules import other modules of the same test suite relatively, as in SAP's [walkthrough in TypeScript](https://ui5.sap.com/#/topic/750c8c1e2ec1479ea58a4aaf9ee2ab82) (steps 27 and 28).
- Use `import type` for a module that only gives a type. The import then disappears from the build, and no module is loaded for it.
- The type definitions come in two flavours. The FAQ recommends `types`, which expects ES module imports; the legacy `ts-types` allow global names such as `sap.m.Button` and are not recommended.

[`TYPESCRIPT/ui5.yaml`](../TYPESCRIPT/ui5.yaml) registers the middleware and the task; [`TYPESCRIPT/webapp/controller/App.controller.ts`](../TYPESCRIPT/webapp/controller/App.controller.ts) is the example above.

### 21.2 Use the type definitions of your runtime line, and pin them

The UI5 team publishes `@openui5/types` and `@sapui5/types`; `@types/openui5` is maintained in DefinitelyTyped. [UI5 and TypeScript](https://ui5.github.io/typescript/) collects the documentation of the types. SAP's support page explains why the types are a separate package: an app can keep older types while it upgrades the runtime. Incompatible changes of the types break the compilation, not the running app, and SAP lists them in the [release notes](https://ui5.github.io/typescript/releasenotes.html).

```json
"devDependencies": {
	"@openui5/types": "1.148.11",
	"typescript": "~6.0.3"
}
```

- Pin the exact version of the line that `minUI5Version` names (1.1). A types version newer than the runtime offers APIs the runtime does not have.
- Update the types on purpose, in a change of its own, and read the release notes.
- `@openui5/types` depends on a fixed `@types/qunit` version. Pin the same version for the tests (17.1), so that only one QUnit typing is installed.
- Choose the TypeScript version that typescript-eslint accepts; its peer dependency names the range.

[`TYPESCRIPT/package.json`](../TYPESCRIPT/package.json) pins `@openui5/types` 1.148.11 and `@types/qunit` 2.5.4.

This is a team rule.

### 21.3 Switch on `strict`, and resolve the namespace with `moduleResolution: "bundler"` and `paths`

The [walkthrough in TypeScript](https://ui5.sap.com/#/topic/32b14d88bd484cd7b941aae37180f732) switches on `strict` and maps the app namespace to `webapp/` with `baseUrl` and `paths`, under `moduleResolution: "node"`. With TypeScript 6.0.3, that configuration stops `tsc`:

```
error TS5107: Option 'moduleResolution=node10' is deprecated and will stop functioning in TypeScript 7.0.
error TS5101: Option 'baseUrl' is deprecated and will stop functioning in TypeScript 7.0.
```

`moduleResolution: "bundler"` with `paths` relative to the `tsconfig.json` needs neither option:

```json
{
	"compilerOptions": {
		"target": "es2023",
		"module": "es2022",
		"moduleResolution": "bundler",
		"skipLibCheck": true,
		"allowJs": true,
		"strict": true,
		"strictPropertyInitialization": false,
		"rootDir": "webapp",
		"paths": {
			"com/serhatmercan/orders/*": ["./webapp/*"]
		},
		"types": ["@openui5/types", "qunit"]
	},
	"include": ["webapp/**/*"],
	"exclude": ["webapp/localService/**"]
}
```

- Use no `any`. A caught error is `unknown`; narrow it before you read it.
- `strictPropertyInitialization: false` follows the walkthrough: fields such as a dialog promise are set later than the constructor.

```ts
// ✅ Narrow the error before reading it
} catch (error) {
	if ((error as { status?: number }).status === 404) {
		this.showNotFound();
	} else {
		this.showError(error);
	}
}
```

> ⚠️ **VERSION-DEPENDENT: TypeScript 6.0.** The two errors above appeared with TypeScript 6.0.3 in December 2026. Check the walkthrough's configuration against the TypeScript version you install.

[`TYPESCRIPT/tsconfig.json`](../TYPESCRIPT/tsconfig.json) is the configuration above; [`TYPESCRIPT/webapp/controller/Order.controller.ts`](../TYPESCRIPT/webapp/controller/Order.controller.ts) narrows the error in `onPatternMatched`.

### 21.4 Give models, controls and the component their type where you fetch them

UI5 returns general types: `byId` returns an `Element`, `getModel` a `Model`. A cast with `as` tells the compiler the real type. The compiler cannot check it, so cast once, at the place where the ID or the model name is known, and pass the typed value on.

```ts
// ✅ BaseController: the default model is the V4 model
public getModel<T extends Model = ODataModel>(name?: string): T {
	return this.getView()?.getModel(name) as T;
}

// ✅ Controller: the view defines the ID Items as a Table
const binding = (this.byId("Items") as Table).getBinding("items") as ODataListBinding;

// ❌ Cast to any: the compiler checks nothing after it
(this.byId("Items") as any).getBinding("items").create({});
```

- A generic method in the BaseController types the model once for all controllers (4.1).
- Import the class of a cast with `import type`; the cast does not load the module.

[`TYPESCRIPT/webapp/controller/BaseController.ts`](../TYPESCRIPT/webapp/controller/BaseController.ts) types `getModel`; [`TYPESCRIPT/webapp/controller/Order.controller.ts`](../TYPESCRIPT/webapp/controller/Order.controller.ts) casts in `onAddItem`.

This is a team rule.

### 21.5 Type event handlers with the generated event types

The type definitions contain one type per event, named `<Class>$<Event>Event`, for example `Button$PressEvent` in `sap/m/Button`. With it, `getSource()` and `getParameter()` return the right types.

```ts
// ✅
public onPressOrder(event: ListItemBase$PressEvent): void {
	const context = event.getSource().getBindingContext() as Context;
	const orderId = context.getProperty("OrderID") as string;

	this.getRouter().navTo("Order", { orderId: encodeURIComponent(orderId) });
}

// ✅ An async handler for an event: the arrow function shows that its promise is not awaited
this.getRouter().getRoute("Order")?.attachPatternMatched((event) => void this.onPatternMatched(event));
```

- Import the event types with `import type { ListItemBase$PressEvent } from "sap/m/ListItemBase"`.
- Passing an `async` method as an event handler is flagged by typescript-eslint (`no-misused-promises`), because the event source ignores the promise. Wrap it in an arrow function with `void`, and handle errors inside the method (9.1).

[`TYPESCRIPT/webapp/controller/OrderList.controller.ts`](../TYPESCRIPT/webapp/controller/OrderList.controller.ts) types `onPressOrder` and `onUpdateFinishedOrders`; [`TYPESCRIPT/webapp/controller/Order.controller.ts`](../TYPESCRIPT/webapp/controller/Order.controller.ts) attaches `onPatternMatched`.

### 21.6 Name each class with `@name` for the transformer

The walkthrough writes the full class name in a JSDoc `@name` tag above each controller. The build uses it as the class name: the class above becomes `BaseController.extend("com.serhatmercan.orders.controller.App", …)`.

```ts
// ✅ The name equals controllerName in App.view.xml
/**
 * @name com.serhatmercan.orders.controller.App
 */
export default class App extends BaseController {
```

- The name is the namespace of the app, the folder and the file name without `.controller.ts`. It must match `controllerName` in the view.
- Write the tag for the component and for every other class, too.

Every class in [`TYPESCRIPT/webapp/`](../TYPESCRIPT/webapp/) carries the tag, for example [`TYPESCRIPT/webapp/Component.ts`](../TYPESCRIPT/webapp/Component.ts).

### 21.7 Check types and lint as steps of their own; the build only removes the types

`ui5-tooling-transpile` transpiles with Babel, which removes the types without checking them. A type error therefore does not stop `ui5 build`. The checks of 19.1 run as scripts of their own:

```json
"scripts": {
	"build": "ui5 build --clean-dest",
	"typecheck": "tsc --noEmit",
	"lint": "eslint .",
	"ui5lint": "ui5lint",
	"test": "ui5-test-runner --url http://localhost:8081/test/testsuite.qunit.html --start \"node node_modules/@ui5/cli/bin/ui5.cjs serve --port 8081\" --start-timeout 60000 --ci --no-npm-install"
}
```

- `tsc --noEmit` checks the types, including those of the tests.
- typescript-eslint with its type-checked configuration finds what the compiler allows, such as unhandled promises and unsafe `any`.
- The [UI5 linter](https://github.com/SAP/ui5-linter) finds deprecated APIs and global names in JavaScript, TypeScript, XML and JSON files (1.2).
- Keep the mock service and the tests out of the build with `builder.resources.excludes` (17.3).

[`TYPESCRIPT/package.json`](../TYPESCRIPT/package.json) holds the scripts; [`TYPESCRIPT/eslint.config.mjs`](../TYPESCRIPT/eslint.config.mjs) the lint configuration; [`TYPESCRIPT/ui5.yaml`](../TYPESCRIPT/ui5.yaml) the excludes.

This is a team rule.

### 21.8 Generate the interfaces of custom controls in TypeScript

A control declares its properties, aggregations and events in its metadata, and UI5 generates the accessors at runtime. TypeScript does not see these methods. SAP's [TypeScript Guidelines](https://ui5.sap.com/#/topic/192397d3cb954d4e986bcdc525c5205c) point to the interface generator `@ui5/ts-interface-generator` and to the [custom-controls branch of the Hello World sample](https://github.com/SAP-samples/ui5-typescript-helloworld/tree/custom-controls), which writes the declarations for the accessors.

- Follow section 18 first: a custom control is the last choice.
- [`TYPESCRIPT/`](../TYPESCRIPT/README.md) has no custom control, so this rule has no example in the repository.
