sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/base/security/encodeXML",
	"sap/ui/core/EventBus",
	"sap/ui/core/Fragment",
	"sap/base/Log"
], (BaseController, JSONModel, MessageToast, encodeXML, EventBus, Fragment, Log) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			const oViewModel = new JSONModel({
				Busy: false,
				Items: [],
				Value: ""
			});

			this.setModel(oViewModel, "model");

			EventBus.getInstance().subscribe("com.serhatmercan", "PDFLoaded", this.pdfLoaded, this);

			this.setDefaultZoomLevel();
		},

		onExit() {
			EventBus.getInstance().unsubscribe("com.serhatmercan", "PDFLoaded", this.pdfLoaded, this);

			if (this.oPDFViewer) {
				this.oPDFViewer.destroy();
				this.oPDFViewer = null;
			}
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		async onShowIFrame() {
			const oModel = this.getModel();

			if (!this.oPDFViewer) {
				this.oPDFViewer = await this.loadFragment({
					name: "com.serhatmercan.Dialog.Html",
					controller: this
				});
				this.oPDFViewer.setModel(this.getModel("i18n"), "i18n");
				this.oPDFViewer.setModel(oModel);
			}

			const sPath = oModel.createKey("/IDSet", {
				ID: "X"
			});
			const sURL = `${oModel.sServiceUrl}${sPath}`;
			const oFrameHtml = Fragment.byId("Dialog", "idIFrame");

			// UI Rules 13.2, 13.4: auto-print needs a same-origin <iframe>, which sap.m.PDFViewer does not offer;
			// every value is encoded, and the load handler is attached in code instead of an inline onLoad
			oFrameHtml.attachEventOnce("afterRendering", () => {
				oFrameHtml.getDomRef()?.addEventListener("load", () => {
					EventBus.getInstance().publish("com.serhatmercan", "PDFLoaded");
				}, { once: true });
			});
			oFrameHtml.setContent(`<iframe name="PDF" src="${encodeXML(sURL + "/$value")}" width="100%" height="99%"></iframe>`);

			this.oPDFViewer.open();
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		pdfLoaded() {
			const oFrame = window.frames.PDF;

			try {
				oFrame.focus();
				oFrame.print();
				this.oPDFViewer.close();
			} catch (oError) {
				MessageToast.show(this.getText("autoPrintNotSupported"));
			}
		},

		setDefaultZoomLevel() {
			const iCurrentBrowserZoomLevel = Math.round(window.devicePixelRatio * 100);

			try {
				if (window.screen.width < 1920 && iCurrentBrowserZoomLevel > 95) {
					document.body.style.zoom = "75%";
				}
			} catch (oError) {
				// The zoom is cosmetic: log the failure instead of interrupting the user
				Log.error("Browser zoom could not be set", oError.message);
			}
		}

	});

});