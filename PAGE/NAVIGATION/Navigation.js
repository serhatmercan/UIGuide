// Convert Parameters
encodeURIComponent("ID");
decodeURIComponent("ID");

// Go To Previous Page
history.go(-1);

// Go To The ... Page
this.getRouter().navTo("ViewName"); // manifest/sap.ui5/routing/targets/ViewName

// Go To The ... Page w/ Extra
this.getRouter().navTo("ViewName", {}, true);

// Go To The ... Page w/ Parameter
this.getRouter().navTo("ViewNameValue", { // manifest/sap.ui5/routing/targets/ViewNameValue
	id: oEvent.getSource().getBindingContext("model").getProperty("Id") // "manifest/sap.ui5/routing/routes/pattern/..."
});

// Go To The ... Page w/ Parameters Which Are Null Or Not
this.getRouter().navTo("manifest/sap.ui5/routing/targets/...", { // manifest/sap.ui5/routing/targets/ViewNameValueNull
	id: oEvent.getSource().getBindingContext("model").getProperty("Id"), // "manifest/sap.ui5/routing/routes/pattern/..."
	null: oEvent.getSource().getBindingContext("model").getProperty("Null"), // "manifest/sap.ui5/routing/routes/pattern/..."
	value: oEvent.getSource().getBindingContext("model").getProperty("Value") // "manifest/sap.ui5/routing/routes/pattern/..."
});

// Go To The Not Found Page
this.getRouter().getTargets().display("objectNotFound");

// Parameter Contains / Character
sValue.replace("/", "%%");

// Go To Launchpad - 1
"sap/m/MessageBox"
MessageBox
const oMBAction = MessageBox.Action;

MessageBox.error(this.getText("checkAuthorization"), {
	actions: [oMBAction.CLOSE],
	emphasizedAction: oMBAction.CLOSE,
	onClose: () => {
		// Legacy Pattern: getService("CrossApplicationNavigation") (deprecated since 1.120) — use getServiceAsync("Navigation"), see UI Rule 14.4
		sap.ushell.Container.getService("CrossApplicationNavigation").toExternal({
			target: {
				semanticObject: "#"
			}
		});
	}
});
return;

// Go To Launchpad - 2
// Legacy Pattern: getService("CrossApplicationNavigation") (deprecated since 1.120) — use getServiceAsync("Navigation"), see UI Rule 14.4
const oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");

oCrossAppNavigator.toExternal({
	target: {
		semanticObject: "#"
	}
});

// Go To Launchpad - 3
// Legacy Pattern: getService("CrossApplicationNavigation") (deprecated since 1.120) — use getServiceAsync("Navigation") and { target: { shellHash: "#" } } instead of "#Shell-home", see UI Rule 14.4
const oCrossAppNavigatorII = sap.ushell.Container.getService("CrossApplicationNavigation");

oCrossAppNavigatorII.toExternal({
	target: {
		shellHash: "#Shell-home"
	}
});