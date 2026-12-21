sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"sap/base/security/URLListValidator",
	"sap/ui/util/openWindow"
], (BaseController, MessageToast, JSONModel, URLListValidator, openWindow) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		onInit() {
			const oViewModel = new JSONModel({
				Busy: false,
				Items: [{
					Header: "XYZ",
					SubHeader: "Abc",
					Logo: "Logo.png",
					URL: "url.com"
				}],
				Value: ""
			});
			this.setModel(oViewModel, "model");
		},

		onPressGT(oEvent) {
			const oModel = this.getModel("model");
			const sPath = oModel.getProperty(`${oEvent.getSource().getBindingContext("model").getPath()}/URL`);

			if (!sPath) return;

			// UI Rule 13.6: the URL comes from data; the allow list (URLListValidator.add) belongs in Component.js
			if (!URLListValidator.validate(sPath)) {
				MessageToast.show(this.getText("urlNotAllowed"));
				return;
			}

			openWindow(sPath, "_blank");
		}

	});

});