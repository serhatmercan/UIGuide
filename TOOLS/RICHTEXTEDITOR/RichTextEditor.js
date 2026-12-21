sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/richtexteditor/library",
	"sap/ui/richtexteditor/RichTextEditor"
], (BaseController, JSONModel, library, RichTextEditor) => {
	"use strict";

	// Legacy Pattern: sap.ui.getCore().byId() (deprecated since 1.119) — use this.byId() or Element.getElementById(), see UI Rule 1.2
	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			this.setModel(
				new JSONModel({
					Edit: true,
					Items: [],
					Value: ""
				}), "model"
			);

			this.getRouter().getRoute("main").attachPatternMatched(this.patternMatched, this);
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		/* ================ */
		/* Internal Methods */
		/* ================ */

		addRTEToSmartForm(sSmartFormID) {
			if (!this.byId("MessageRTE")) {
				this.byId(sSmartFormID)?.getGroups()[0]?.getGroupElements()[0]?.addElement(
					new RichTextEditor("MessageRTE", {
						// VERSION-DEPENDENT: EditorType.TinyMCE6 (deprecated since 1.136.13) — the API Reference recommends EditorType.TinyMCE; kept as written.
						editorType: library.EditorType.TinyMCE6,
						height: "10rem",
						width: "100%",
						customToolbar: true,
						required: true,
						showGroupFont: true,
						showGroupLink: true,
						showGroupInsert: true
					})
				);
			}
		},

		getValue() {
			const sMessageX = sap.ui.getCore().byId("MessageRTE")?.getValue();
			const sMessageY = this.byId("MessageRTE")?.getValue();
		},

		patternMatched() {
			this.getOwnerComponent().getModel().metadataLoaded().then(() => {
				const oMessageRTE = sap.ui.getCore().byId("MessageRTE");

				if (oMessageRTE) {
					oMessageRTE.setVisible(false);
				} else {
					this.addRTEToSmartForm("RTESF");
				}
			});
		},

		setValue() {
			sap.ui.getCore().byId("MessageRTE")?.setValue("");
			this.byId("MessageRTE")?.setValue("");
		}
	});
});