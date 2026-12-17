# UI Development Rules

> 📝 **Status:** Sections 0–6 written and verified; sections 7–20 to be written.

## 0 Purpose and Status

### 0.1 Treat this document as the team rule set for UI5 and Fiori code

These rules cover what UIGuide teaches: SAPUI5 controllers, views, fragments and data binding, Fiori elements extensions, and the use of OData services from the UI. They are numbered so that reviews can cite them instead of arguing from taste.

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
	<StandardListItem title="{OrderId}" description="{CustomerName}" />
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
		<Label text="{i18n>quantity}" labelFor="Quantity" />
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
	visible="{= ${DaysOverdue} > 0 }" />
<ObjectStatus
	state="{ path: 'Status', formatter: '.formatter.getStatusState' }" />

<!-- ❌ -->
<ObjectStatus
	state="{= ${Status} === 'A' ? 'Success' : ${Status} === 'B' ? 'Warning' : ${Status} === 'C' ? 'Error' : 'None' }" />
```

- One condition is the limit. A nested `? :` goes into a formatter.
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

(to be written)

## 8 OData V4

(to be written)

## 9 Messages, Errors and Confirmation

(to be written)

## 10 Texts and Formatting

(to be written)

## 11 Layout and Theming

(to be written)

## 12 Accessibility

(to be written)

## 13 Security

(to be written)

## 14 Routing and Launchpad

(to be written)

## 15 Fiori Elements, Annotations and Smart Controls

(to be written)

## 16 Performance

(to be written)

## 17 Testing

(to be written)

## 18 Custom Controls

(to be written)

## 19 Quality Gates, Deployment and AI Assistance

(to be written)

## 20 Example Project Profile

(to be written)
