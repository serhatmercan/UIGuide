sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/ui/core/routing/History",
	"sap/ui/model/json/JSONModel"
], (BaseController, History, JSONModel) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		onInit() {
			// Legacy Pattern: jQuery.sap.getModulePath() (deprecated since 1.58) — use sap.ui.require.toUrl(), see UI Rule 3.5
			const sPath = jQuery.sap.getModulePath("com.serhatmercan.model", "/Menu.json");
			const oViewModel = new JSONModel(sPath);

			this.setModel(oViewModel, "viewModel");
		},

		onSelectionChange(oEvent) {
			const oItem = oEvent.getParameter("listItem").getBindingContext().getObject();

			if (oItem) {
				this.goCurrentView(oItem);
			}

			oEvent.getSource().removeSelections();
		},

		goCurrentView(oItem) {
			this.getRouter().navTo(oItem.view, {}, false);
		},

		onNavBack() {
			const sPreviousHash = History.getInstance().getPreviousHash();
			// Legacy Pattern: getService("CrossApplicationNavigation") (deprecated since 1.120) — use getServiceAsync("Navigation") and { target: { shellHash: "#" } } instead of "#Shell-home", see UI Rule 14.4
			const oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");

			if (sPreviousHash !== undefined || !oCrossAppNavigator.isInitialNavigation()) {
				history.go(-1);
			} else {
				oCrossAppNavigator.toExternal({
					target: {
						shellHash: "#Shell-home"
					}
				});
			}
		}

	});
});