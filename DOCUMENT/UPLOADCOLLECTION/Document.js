sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/ui/core/HTML",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/json/JSONModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/MessageToast",
	"sap/m/UploadCollectionParameter",
	"sap/m/PDFViewer",
	"sap/base/security/encodeXML",
	"sap/ui/util/openWindow"
], (BaseController, HTML, Filter, FilterOperator, JSONModel, Button, Dialog, MessageToast, UploadCollectionParameter, PDFViewer, encodeXML, openWindow) => {
	"use strict";

	// Legacy Pattern: sap.m.UploadCollectionParameter (deprecated since 1.88, "the concept has been discarded") — the API Reference names no replacement, see UI Rule 1.2
	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			this.setModel(new JSONModel({
				DeletedDocuments: [],
				DocumentUrl: "",
				Documents: [],
				Value: ""
			}), "model");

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

		onACFrame() {
			if (this.oFrame) {
				this.oFrame.close();
				this.oFrame.destroy();
				this.oFrame = null;
			}
		},

		onBUSDocument(oEvent) {
			const { addHeaderParameter: oAddHeaderParameter, fileName: sFileName } = oEvent.getParameters();

			oAddHeaderParameter(new UploadCollectionParameter({
				name: "slug",
				value: `${encodeURIComponent(sFileName)}&&X`
			}));

			oAddHeaderParameter(new UploadCollectionParameter({
				name: "X-Requested-With",
				value: "XMLHttpRequest"
			}));
		},

		onCloseDocument() {
			this.oDocument.close();
		},

		onCUDocument(oEvent) {
			const oViewModel = this.getModel("model");

			if (oViewModel.getProperty("/Value") !== "") {
				sap.ui.core.Fragment.byId(this.getView().getId(), "DocumentUC").fireFileDeleted(oEvent);
				this.uploadDocument();
			}

			this.onCloseDocument();
		},

		onDownloadItem() {
			const oViewModel = this.getModel();

			// UI Rule 13.6: every URL in this file is built from the app's own service or a blob, so openWindow needs no allow list
			this.byId("DocumentUC").getSelectedItems().forEach(oItem => {
				const sDocumentID = oItem.getBindingContext().getObject("DocumentID");
				openWindow(`${oViewModel.sServiceUrl}${oViewModel.createKey("/DocumentSet", { DocumentID: sDocumentID })}/$value`, "_blank");
			});
		},

		onFDDocument(oEvent) {
			const oDocumentUC = sap.ui.core.Fragment.byId(this.getView().getId(), "DocumentUC");
			const aOriginDocuments = oDocumentUC.getBinding("items").getCurrentContexts();
			const aNewDocuments = oDocumentUC.getItems();
			const aOriginDocumentIDs = aOriginDocuments.map(oOriginDocument => ({ DocumentID: oOriginDocument.getObject("DocumentID") }));
			const aNewDocumentIDs = aNewDocuments.map(oNewDocument => ({
				DocumentID: oNewDocument.getBindingContext().getProperty("DocumentID"),
				DocumentId: oNewDocument.getDocumentId()
			}));
			const aDeletedDocumentIDs = aOriginDocumentIDs.filter(({ DocumentID }) =>
				!aNewDocumentIDs.some(oNewDoc => oNewDoc.DocumentID === DocumentID)
			).map(oDeletedDocumentID => oDeletedDocumentID.DocumentID);

			this.deleteDocuments(aDeletedDocumentIDs);
			this.getModel("model").setProperty("/DeletedDocuments", aDeletedDocumentIDs);
		},

		onFDSingleDocument() {
			const oModel = this.getModel();
			const sDocumentKey = oModel.createKey("/DocumentSet", { DocumentID: "X" });

			this.onDelete(sDocumentKey, oModel)
				.then(() => {
					this.getModel("model").setProperty("/Documents", []);
				})
				.catch(oError => this.showError(oError))
				.finally(() => { });
		},

		onPressUCI(oEvent) {
			const oModel = this.getModel();
			const sServiceURL = oModel.sServiceUrl;
			const sBindingPath = oEvent.getSource().getBindingContext().getPath();
			const sDocumentID = oModel.getProperty(`${sBindingPath}/DocumentID`);
			const sDocumentPath = `${sServiceURL}${oModel.createKey("/DocumentSet", { DocumentID: sDocumentID })}/$value`;

			openWindow(sDocumentPath, "_blank");
		},

		onSCDocument() {
			const aSelectedItems = this.byId("DocumentUC").getSelectedItems();
			this.byId("DownloadButton").setEnabled(aSelectedItems.length > 0);
		},

		async onSendDocuments() {
			const oUploadCollection = sap.ui.core.Fragment.byId(this.getView().getId(), "DocumentUC");
			const oViewModel = this.getModel("model");
			const aDeletedDocuments = oViewModel.getProperty("/DeletedDocuments");

			if (oUploadCollection) {
				await oUploadCollection.fireFileDeleted();
			}

			const aData = { Documents: aDeletedDocuments.length ? aDeletedDocuments : [] };

			await this.uploadDocument();

			if (oUploadCollection) {
				this.oDocument.destroy();
				this.oDocument = null;
				oViewModel.setProperty("/Documents", []);
			}
		},

		onShowIFrame(oEvent) {
			const oModel = this.getModel();
			const sServiceURL = oModel.sServiceUrl;
			const sBindingPath = oEvent.getSource().getBindingContext().getPath();
			const sFileName = oModel.getProperty(`${sBindingPath}/Filename`);
			const sDocumentID = oModel.getProperty(`${sBindingPath}/DocumentID`);
			const sDocumentPath = `${sServiceURL}${oModel.createKey("/DocumentSet", { DocumentID: sDocumentID })}/$value`;
			// UI Rules 13.2, 13.4: the file can be of any type, so an <iframe> stays (openPdfViewer shows a PDF);
			// the value is encoded, and the inline onLoad is gone because nothing subscribes to its event
			const sSource = `<iframe name="PDF" src="${encodeXML(sDocumentPath)}" height="100%" width="100%"></iframe>`;

			this.oFrame = new Dialog({
				title: sFileName,
				afterClose: this.onACFrame.bind(this),
				content: [new HTML({ content: sSource })],
				contentHeight: "250rem",
				contentWidth: "250rem",
				horizontalScrolling: false,
				stretch: true,
				verticalScrolling: false,
				endButton: new Button({
					text: this.getText("close"),
					press: this.onACFrame.bind(this)
				})
			});

			this.oFrame.open();
		},

		onShowDocumentInNewTab(oEvent) {
			const oModel = this.getModel();
			const oViewModel = this.getModel("model");
			const sBindingPath = oEvent.getSource().getBindingContext("model").getPath();
			const sServiceURL = oModel.sServiceUrl;
			const sViewPath = this.getView().getBindingContext().getPath();
			const sPath = oModel.createKey("/...Set", {
				Doknr: oViewModel.getProperty(sBindingPath + "/Doknr"),
				Matnr: oModel.getProperty(sViewPath + "/Matnr")
			});
			const sDocumentPath = `${sServiceURL}${sPath}/$value`;

			openWindow(sDocumentPath, "_blank");
		},

		onShowDocumentWithHeader() {
			const oModel = this.getModel();
			const sServiceURL = oModel.sServiceUrl;
			const sPath = oModel.createKey("/...Set", {
				Doknr: "123"
			});
			const sURL = `${sServiceURL}${sPath}/$value`;

			fetch(sURL, {
				method: "GET",
				headers: {
					"dest": "EXAMPLE_DESTINATION"
				}
			})
				.then(oResponse => oResponse.blob())
				.then(oBlob => {
					const sURLx = URL.createObjectURL(oBlob);
					openWindow(sURLx, "_blank");
				})
				.catch(oError => console.error("Error:", oError));
		},

		async onShowDocument() {
			if (!this.oDocument) {
				this.oDocument = await this.loadFragment({
					name: "com.serhatmercan.Document",
					controller: this
				});
				await this.getFiles();
			}

			this.oDocument.attachBeforeOpen(() => {
				this.byId("DocumentUC").getBinding("items").filter([new Filter("X", FilterOperator.EQ, "X")]);
			});

			this.byId("DocumentUC").setUploadButtonInvisible(false);
			this.oDocument.open();
		},

		onUCDocument(oEvent) {
			const oUploadCollection = oEvent.getSource();
			const oModel = this.getModel();

			oModel.refreshSecurityToken();

			this.addParameter(oUploadCollection, "x-csrf-token", oModel.getHeaders()["x-csrf-token"]);
			this.addParameter(oUploadCollection, "ID", "X");
		},

		onUpdCmpDocument() {
			this.getDocument();
		},

		onPrintout() {
			const aSelectedContexts = this.byId("Table").getTable().getSelectedContexts();
			const oModel = this.getModel();

			if (!aSelectedContexts.length) {
				MessageToast.show(this.getText("infoChooseRow"));
				return;
			}

			const sID = aSelectedContexts.map(oContext => oModel.getProperty(`${oContext.getPath()}/ID`)).join("-");

			this.openPdfViewer(sID);
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		addParameter(oCollection, sName, sValue) {
			oCollection.addHeaderParameter(new UploadCollectionParameter({
				name: sName,
				value: sValue
			}));
		},

		deleteDocuments(aDocumentIDs) {
			const oDocument = {
				ID: "Documents",
				Documents: aDocumentIDs.map(DocumentID => ({ DocumentID }))
			};

			this.onCreate("/DeepIDSet", oDocument, this.getModel())
				.then(() => this.uploadDocument())
				.catch(oError => this.showError(oError))
				.finally(() => { });
		},

		getDocument() {
			const oModel = this.getModel();
			const sID = oModel.getProperty(`${this.getView().getBindingContext().getPath()}/ID`);
			const oKey = oModel.createKey("/DocumentSet", { ID: "X" });

			this._getSingleData(oKey, oModel)
				.then((oData) => {
					this.getModel("model").setProperty("/Documents", oData.DocNumber !== "" ? [oData] : []);
				})
				.catch(oError => this.showError(oError))
				.finally(() => { });
		},

		getFiles() {
			const aFilters = [];
			const aItems = sap.ui.core.Fragment.byId(this.getView().getId(), "DocumentUC").getBinding("items");
			const sValue = this.getModel("model").getProperty("/Value");

			aFilters.push(new Filter("X", FilterOperator.EQ, sValue));

			aItems.filter(aFilters);
		},

		getUploadUrl() {
			const oModel = this.getModel();
			const sValue = this.getModel("model").getProperty("/Value");
			const sPath = oModel.createKey("/MainEntitySet", { ID: sValue });

			return `${oModel.sServiceUrl}${sPath}/Documents`;
		},

		openPdfViewer(sID) {
			const oModel = this.getModel();
			const oPDFViewer = new PDFViewer();
			const sServiceURL = oModel.sServiceUrl;
			const sDocumentPath = `${sServiceURL}${oModel.createKey("/...Set", { ID: sID })}/$value`;

			oPDFViewer.setSource(sDocumentPath);
			oPDFViewer.setTitle(this.getText("preview"));
			oPDFViewer.open();
		},

		uploadDocument() {
			const oUploadCollection = sap.ui.core.Fragment.byId(this.getView().getId(), "DocumentUC");

			if (oUploadCollection && oUploadCollection._aFileUploadersForPendingUpload.length) {
				this.updateUploadUrl();
				oUploadCollection.upload();
			}
		},

		updateUploadUrl() {
			const oUploadCollection = sap.ui.core.Fragment.byId(this.getView().getId(), "DocumentUC");
			const sServiceUrl = this.getUploadUrl();

			oUploadCollection._aFileUploadersForPendingUpload.forEach(oPendingUploads => {
				oPendingUploads.setUploadUrl(sServiceUrl);
			});
		},

		viewMatched() {
			if (this.oDocument) {
				this.oDocument.destroy();
				this.oDocument = null;
			}
		}

	});
});