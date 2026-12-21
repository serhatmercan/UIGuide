sap.ui.define([
	"./BaseController",
	"xxx/model/formatter"
], (BaseController, formatter) => {
	"use strict";

	return BaseController.extend("xxx.controller.Main", {

		formatter,

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			this.getRouter().getRoute("Main").attachPatternMatched(this.patternMatched, this);
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onCreateObject() {
			this.getRouter().navTo("ObjectCreate");
		},

		onOpenObject(oEvent) {
			const sID = oEvent.getSource().getBindingContext().getProperty("ID");

			this.getRouter().navTo("Object", { ID: encodeURIComponent(sID) });
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		patternMatched() {
			this.onClearModel();
		}

	});

});