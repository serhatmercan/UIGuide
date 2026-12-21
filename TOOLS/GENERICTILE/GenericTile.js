sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"sap/base/security/URLListValidator",
	"sap/ui/util/openWindow"
], (BaseController, MessageToast, JSONModel, URLListValidator, openWindow) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			const oViewModel = new JSONModel({
				Certifications: [
					{
						Certification: "Introduction To ABAP In The Cloud",
						Date: "September 2021",
						Logo: "sap-icon://education",
						URL: "https://example.com/certificate"
					}
				],
				Items: [],
				Value: ""
			});

			this.setModel(oViewModel, "model");
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onGoToObject(oEvent) {
			const sID = oEvent.getSource().getId();
			const oRouter = this.getRouter();

			if (sID.includes("GTI")) {
				oRouter.navTo("object", { Mode: "X" });
			}
		},

		onShowCertification(oEvent) {
			const sPath = this.getModel("cv").getProperty(`${oEvent.getSource().getBindingContext("cv").getPath()}/URL`);

			if (!sPath) return;

			// UI Rule 13.6: the URL comes from data; the allow list (URLListValidator.add) belongs in Component.js
			if (!URLListValidator.validate(sPath)) {
				MessageToast.show(this.getText("urlNotAllowed"));
				return;
			}

			openWindow(sPath, "_blank");
		}

		/* ================ */
		/* Internal Methods */
		/* ================ */

	});

});