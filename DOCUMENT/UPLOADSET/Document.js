sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/MessageToast",
	"sap/m/ObjectStatus",
	"sap/m/PDFViewer",
	"sap/ui/core/BusyIndicator",
	"sap/ui/core/Item",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/type/Date"
], (BaseController, MessageToast, ObjectStatus, PDFViewer, BusyIndicator, Item, Filter, FilterOperator, JSONModel, DateFormat) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			this.setModel(
				new JSONModel({
					DeletedDocuments: [],
					DocumentUrl: "",
					Documents: []
				}), "model"
			);

			this.getRouter().getRoute("Document").attachPatternMatched(this.viewMatched, this);
		},

		onExit() {
			if (this.oDocument) {
				this.oDocument.destroy();
				this.oDocument = null;
			}
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onAIADocument(oEvent) {
			const oAddedItem = oEvent.getParameter("item");
			const oViewModel = this.getModel("model");
			const oDocumentInfo = oViewModel.getProperty("/DocumentInfo");

			if (!oDocumentInfo) return;

			oAddedItem?.insertStatus(
				new ObjectStatus({
					"title": this.getText("date"),
					"text": new DateFormat({
						pattern: "dd.MM.yyyy",
						UTC: true
					}).formatValue(oDocumentInfo.Date, "string"),
					"state": "Information",
					"active": false
				})
			);

			oAddedItem?.insertStatus(
				new ObjectStatus({
					"title": this.getText("documentNo"),
					"text": oDocumentInfo.DocumentNo,
					"state": "Information",
					"active": false
				})
			);
		},

		async onAIRDocument(oEvent) {
			const oViewModel = this.getModel("model")
			const sPath = oEvent.getParameter("item")?.getBindingContext("model")?.getPath();
			const oDocument = oViewModel.getProperty(sPath);
			const oModel = this.getModel();
			const oDocumentKey = oModel.createKey("/DocumentSet", {
				DocObjType: oDocument.DocObjType,
				DocObjKey: oDocument.DocObjKey,
				DocNo: oDocument.DocNo
			});

			BusyIndicator.show();

			try {
				await this.onDelete(oDocumentKey, oModel);

				BusyIndicator.hide();
				MessageToast.show(this.getText("successDeleteDocument")); // Doküman başarıyla silindi
			} catch (oError) {
				BusyIndicator.hide();
			} finally {
				// Legacy Pattern: sap.ui.getCore().getMessageManager() (deprecated since 1.118) — use sap/ui/core/Messaging, see UI Rule 9.3
				sap.ui.getCore().getMessageManager().removeAllMessages();
			}
		},

		onBUSDocument(oEvent) {
			const oItem = oEvent.getParameter("item");

			oItem.removeAllHeaderFields();

			// UI Rule 13.5: uploadDocument awaits the token before upload(); this event handler runs synchronously
			oItem.addHeaderField(new Item({
				key: "x-csrf-token",
				text: this.sSecurityToken
			}));

			oItem.addHeaderField(new Item({
				key: "slug",
				text: "Key" + "&&" + encodeURIComponent(oItem.getFileName())
			}));
		},

		onCloseDocument() {
			this.oDocument.close();
		},

		onFNEDocument() {
			MessageToast.show(this.getText("errorMaximumFileNameLength")); // Dosya adı 50 karakterden uzun olamaz !
			return;
		},

		onPrintout() {
			const aContexts = this.byId("Table").getTable().getSelectedContexts();

			if (aContexts.length === 0) {
				MessageToast.show(this.getText("infoChooseRow"));
				return;
			}

			const sID = aContexts.map(oContext => this.getModel().getProperty(`${oContext.getPath()}/ID`)).join("-");

			this.openPdfViewer(sID);
		},

		async onSendDocuments() {
			const oDocumentUS = sap.ui.core.Fragment.byId(this.getView().getId(), "DocumentUS");
			const oViewModel = this.getModel("model");
			const aDeletedDocuments = oViewModel.getProperty("/DeletedDocuments");

			if (oDocumentUS) {
				this.addDeletedDocuments();
			}

			const oData = { Documents: aDeletedDocuments.length ? aDeletedDocuments : [] };

			await this.uploadDocument();

			if (oDocumentUS) {
				this.oDocument.destroy();
				this.oDocument = null;
				oViewModel.setProperty("/Documents", []);
			}
		},

		async onShowDocument() {
			if (!this.oDocument) {
				this.oDocument = await this.loadFragment({
					name: "com.sm.application.fragments.dialog.Document",
					controller: this
				});
				this.oDocument.setModel(this.getModel("i18n"), "i18n");
				this.oDocument.setModel(this.getModel("model"), "model");
			}

			this.oDocument.open();
		},

		async onUCDocument(oEvent) {
			const oDocument = oEvent.getParameter("item");

			BusyIndicator.hide();

			if (oDocument?.getUploadState() === "Complete") {
				this.byId("DocumentUS").removeItem(oDocument);
				await this.getDocuments();
				MessageToast.show(this.getText("successCreateDocument")); // 
			}
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		addDeletedDocuments() {
			const oDocumentUS = this.byId("DocumentUS");
			const oViewModel = this.getModel("model");
			const aDeletedDocuments = oViewModel.getProperty("/DeletedDocuments");
			const aOriginDocuments = oDocumentUS.getBinding("items").getCurrentContexts();
			const aNewDocuments = oDocumentUS.getItems();
			const sID = oViewModel.getProperty("/ID");
			const aOriginDocumentIDs = aOriginDocuments.map(oOriginDocument => ({
				DocumentID: oOriginDocument.getObject("DocumentID")
			}));
			const aNewDocumentIDs = aNewDocuments.map(oNewDocument => ({
				DocumentID: oViewModel.getProperty(`${oNewDocument.getBindingContext("model").getPath()}/DocumentID`)
			}));
			aOriginDocumentIDs.forEach(({ DocumentID }) => {
				if (!aNewDocumentIDs.some(oNewDocumentID => oNewDocumentID.DocumentID === DocumentID)) {
					aDeletedDocuments.push({ ID: sID, DocumentID });
				}
			});

			oViewModel.setProperty("/DeletedDocuments", aDeletedDocuments);
		},

		async getDocuments() {
			const oViewModel = this.getModel("model");
			const aFilters = [new Filter("ID", FilterOperator.EQ, oViewModel.getProperty("/ID"))];

			try {
				const oData = await this.onReadQuery("/DocumentSet", aFilters, this.getModel());
				oViewModel.setProperty("/Documents", oData.results);
			} catch (oError) {
				this.showError(oError);
			} finally {
				// Handle Finally
			}
		},

		getUploadUrl() {
			const oModel = this.getModel();
			const sID = this.getModel("model").getProperty("/ID");
			const sPath = oModel.createKey("/...Set", { ID: sID });
			const sServiceURL = oModel.sServiceUrl;

			return `${sServiceURL}${sPath}/Documents`;
		},

		openPdfViewer(sID) {
			const oModel = this.getModel();
			const oPDFViewer = new PDFViewer();
			const sServiceURL = oModel.sServiceUrl;
			const sPath = oModel.createKey("/...Set", { ID: sID });
			const sDocumentPath = `${sServiceURL}${sPath}/$value`;
			const sLocalDocumentPath = sap.ui.require.toUrl("com/serhatmercan/assets/Document.pdf");

			oPDFViewer.attachEventOnce("sourceValidationFailed", oEvent => { oEvent.preventDefault() });
			oPDFViewer._objectsRegister?.getPopupDownloadButtonControl()?.setText(this.getText("download"));
			oPDFViewer.setShowDownloadButton(false);
			oPDFViewer.setSource(sDocumentPath);
			oPDFViewer.setSource(sLocalDocumentPath);
			oPDFViewer.setTitle(this.getText("preview"));
			oPDFViewer.open();
		},

		async uploadDocument() {
			const oDocumentUS = this.byId("DocumentUS");

			if (!oDocumentUS) {
				return;
			}

			const iDocumentItemsCount = oDocumentUS.getIncompleteItems().length;
			const sServiceUrl = this.getUploadUrl();

			oDocumentUS.getIncompleteItems().forEach(oItem => {
				oItem.setUploadUrl(sServiceUrl);
			});

			if (iDocumentItemsCount) {
				this.sSecurityToken = await this.getModel().securityTokenAvailable();
				await oDocumentUS.upload();
			}
		},

		async viewMatched() {
			try {
				await this.getOwnerComponent().getModel().metadataLoaded();
				await this.getDocuments();
			} catch (oError) {
				this.showError(oError);
			} finally {
				// Handle Finally
			}
		}

	});
});
