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
				Value: ""
			});

			this.setModel(oViewModel, "model");
		},

		onPress(oEvent) {
			const { ID: sID } = oEvent.getSource().getBindingContext().getObject();
			const sPath = this.getView().getBindingContext()?.getPath();
			const sURL = this.getModel().getProperty(`${sPath}/Url`);

			// UI Rule 13.6: the URL comes from data; the allow list (URLListValidator.add) belongs in Component.js
			if (!sURL || !URLListValidator.validate(sURL)) {
				MessageToast.show(this.getText("checkURL"));
				return;
			}

			openWindow(sURL, "_blank");
		}

	});

});