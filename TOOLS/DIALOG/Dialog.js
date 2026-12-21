sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/Button",
	"sap/m/ButtonType",
	"sap/m/Dialog",
	"sap/m/TextArea",
	"sap/ui/core/Fragment",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/json/JSONModel"
], (BaseController, Button, ButtonType, Dialog, TextArea, Fragment, Filter, FilterOperator, JSONModel) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			this.setModel(new JSONModel({
				Values: {
					Value: {}
				}
			}), "model");
		},

		onExit() {
			this.destroyDialog(this.oConfirmDialog);
			this.destroyDialog(this.oDialog);
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onACConfirmDialog() {
			this.oConfirmDialog.close();
		},

		onACDialog() {
			this.oDialog.close();
		},

		onEHDialog(oEvent) {
			oEvent.reject();
		},

		// Legacy Pattern: Fragment.byId(...) static lookup — prefer keeping a reference to the
		// loaded fragment (as onShowDialog/onShowDialogII do with this.oDialog) instead.
		onFilterDialogTable() {
			this.createDialogII("Dialog", "com.serhatmercan.fragment.Dialog").then(oDialog => {
				const aFilters = [
					new Filter("Key", FilterOperator.EQ, "A"),
					new Filter("Value", FilterOperator.EQ, "X")
				];

				Fragment.byId(this.getView().getId(), "Table").getBinding("items").filter(aFilters);
			});
		},

		onGetToolWithID() {
			return Fragment.byId("Dialog", "Table");
		},

		onPressContinue(oEvent) {
			const sPath = this.byId("Dialog").getBindingContext("model").getPath();
			const oData = this.getModel("model").getProperty(sPath);

			oEvent.getSource().getParent().setValue(oData.Title);
		},

		onSaveConfirmDialog() {
			const sExplanation = this.getModel("model").getProperty("/Explanation");

			this.onACConfirmDialog();
		},

		onShowConfirmDialog() {
			this.showDialog("ConfirmDialog", "com.serhatmercan.fragment.ConfirmDialog");
		},

		async onShowDialog() {
			if (!this.oDialog) {
				await this.createDialog("DialogName").then(oDialog => {
					this.oDialog = oDialog;
					this.oDialog.open();
				});
			} else {
				this.oDialog.open();
			}
		},

		async onShowDialogII() {
			if (!this.oDialog) {
				await this.loadFragment({
					name: "com.sm.application.fragments.dialog.Dialog",
					controller: this
				}).then(oDialog => {
					this.getView().addDependent(oDialog);
					this.oDialog = oDialog;
					this.oDialog.open();
				});
			} else {
				this.oDialog.open();
			}
		},

		onShowDialogIII() {
			this.showDialog("Dialog", "com.serhatmercan.fragment.Dialog");
		},

		onShowSFDialog(sType, oEvent) {
			const oModel = this.getModel();
			const oViewModel = this.getModel("model");
			const sPath = oModel.createEntry("/...Set").getPath();

			this.createDialogII("Dialog", "com.sm.application.fragments.dialog.Dialog").then(oDialog => {
				oDialog.bindElement(sPath);

				if (sType === "U") {
					const sBindingPath = oEvent.getSource().getBindingContext("model").getPath();
					const oData = oViewModel.getProperty(sBindingPath);

					oModel.setProperty(`${sPath}/Value`, oData.Value);
				}

				oDialog.open();
			});
		},

		onShowDialogDetail(oEvent) {
			const oControl = oEvent.getSource();
			const sDialogPath = this.getModel().createEntry("/...Set").getPath();
			const oKey = this.getModel().createKey("/...Set", { ID: "X" });

			this.createDialogII("Dialog", "com.serhatmercan.fragment.Dialog").then(oDialog => {
				oDialog._header.addContentRight(new Button({
					icon: "sap-icon://add",
					tooltip: this.getText("save"),
					type: "Emphasized",
					press: this.onSaveButton.bind(this)
				}));

				oDialog._oSubHeader.setVisible(false);

				oDialog.setModel(this.getModel("model"), "model");

				oControl.addDependent(oDialog);

				oDialog.attachBeforeOpen(() => { });
				oDialog.setEscapeHandler(oEvent => oEvent.reject());
				oDialog.bindElement(sDialogPath);
				oDialog.bindElement({ path: "model>/Values" });

				const sPath = oEvent.getSource().getParent().getBindingContext("model").getPath();

				oDialog.bindElement({ model: "model", path: `model>${sPath}` });
				oDialog.bindElement({ path: oKey });
				oDialog.setContentHeight("250px");

				oControl.addDependent(oDialog);

				oDialog.open();
			});
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		addTextAreaInDialog() {
			const oTextAreaDialog = new Dialog({
				title: this.getText("title"),
				type: "Message",
				content: [
					new TextArea("TextArea", {
						liveChange: oEvent => {
							oEvent.getSource().getParent().getBeginButton().setEnabled(oEvent.getParameter("value").length > 0);
						},
						placeholder: this.getText("placeholder"),
						width: "100%"
					})
				],
				beginButton: new Button({
					text: "OK",
					type: ButtonType.Emphasized,
					enabled: false,
					press: () => {
						// Legacy Pattern: sap.ui.getCore().byId() (deprecated since 1.119) — use this.byId() or Element.getElementById(), see UI Rule 1.2
						const oTextArea = sap.ui.getCore().byId("TextArea");

						this.addNote(oTextArea.getValue());

						oTextArea.setValue("");
						oTextAreaDialog.close();
					}
				}),
				endButton: new Button({
					text: "Cancel",
					press: () => {
						// Legacy Pattern: sap.ui.getCore().byId() (deprecated since 1.119) — use this.byId() or Element.getElementById(), see UI Rule 1.2
						sap.ui.getCore().byId("TextArea").setValue("");
						oTextAreaDialog.close();
					}
				}),
				afterClose: () => {
					oTextAreaDialog.destroy();
				}
			});

			this.getView().addDependent(oTextAreaDialog);
			oTextAreaDialog.open();
		},

		createDialog(sFragmentName) {
			return new Promise((fnResolve) => {
				Fragment.load({
					name: `xxx.fragments.dialog.${sFragmentName}`,
					controller: this
				}).then(oFragment => {
					this.getView().addDependent(oFragment);
					fnResolve(oFragment);
				});
			});
		},

		createDialogII(sDialogID, sFragmentName) {
			return new Promise((fnResolve) => {
				const oView = this.getView();
				const oDialog = this.byId(sDialogID);
				const sContentDensityClass = this.getOwnerComponent().getContentDensityClass();

				if (!oDialog) {
					Fragment.load({
						id: oView.getId(),
						name: sFragmentName,
						controller: this
					}).then(oFragment => {
						// Legacy Pattern: jQuery.sap.syncStyleClass() (deprecated since 1.58) — use sap/ui/core/syncStyleClass, see UI Rule 3.5
						jQuery.sap.syncStyleClass(sContentDensityClass, oView, oFragment);
						oView.addDependent(oFragment);
						fnResolve(oFragment);
					});
				} else {
					fnResolve(oDialog);
				}
			});
		},

		destroyDialog(oDialog) {
			if (oDialog) {
				oDialog.destroy();
				oDialog = null;
			}
		},

		showDialog(sDialogID, sFragmentName) {
			this.createDialogII(sDialogID, sFragmentName).then(oDialog => oDialog.open());
		}

	});
});