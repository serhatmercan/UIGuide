sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"sap/ui/core/message/Message",
	"sap/ui/core/Messaging",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/FilterType",
	"sap/ui/model/Sorter",
	"sap/ui/model/json/JSONModel"
], (BaseController, MessageBox, MessageToast, Message, Messaging, Filter, FilterOperator, FilterType, Sorter, JSONModel) => {
	"use strict";

	// Portable snippet — intentionally uses the author's personal com.serhatmercan
	// namespace rather than this app's "xxx" namespace; not wired into manifest.json routing.
	return BaseController.extend("com.serhatmercan.Controller", {

		onInit() {
			// Clear Metadata — deep clone techniques (reference only, replace oData/aData with actual bound data)
			// jQuery.extend(true, {}, oData);
			// jQuery.extend(true, [], aData);

			// Clear Metadata (ES6 alternative)
			// JSON.parse(JSON.stringify(oData.Items));
		},

		// Legacy Pattern: sap.ui.getCore().getMessageManager() — this file already imports the modern
		// sap/ui/core/Messaging module (see onCreateExample below) which is the recommended equivalent.
		onGetSetMessages() {
			const oViewModel = this.getModel("model");

			oViewModel.setProperty("/Messages", sap.ui.getCore().getMessageManager().getMessageModel().getData());

			oViewModel.getProperty("/Messages").forEach(({ message, type }) => {
				sap.ui.getCore().getMessageManager().addMessages(
					new Message({
						message,
						type,
						persistent: true
					})
				);
			});

			this.onFireToShowMessages();
			oViewModel.setProperty("/Messages", []);
		},

		async onAsyncFunction() {
			const oViewModel = this.getModel("model");
			const sMethod = "GET";
			const oURLParameters = {
				ID: "X"
			};

			try {
				const oData = await this.onCallFunction("/...Set", sMethod, this.getModel(), oURLParameters);
				const sID = oData.GetData.ID;
			} catch (oError) {
				this.showError(oError);
			}
			finally {
				this.onFireToShowMessages();
			}
		},

		async onCallFunctionExample() {
			const oViewModel = this.getModel("model");
			const sMethod = "GET";
			const oURLParameters = {
				ID: "X"
			};

			try {
				const oData = await this.onCallFunction("/...", sMethod, this.getModel(), oURLParameters);
				const sID = oData.GetData.ID;
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		// NOTE: payload shape below (flat header + nested "Items") is illustrative only —
		// adapt it to your target OData entity / deep-entity structure before reuse.
		async onCreateExample(oEvent) {
			const oMBAction = MessageBox.Action;
			const oModel = this.getModel();

			// Active example: resolve an expanded "Items" nav-property list-binding (array of
			// binding paths) into plain entity objects to build a deep-insert payload.
			const aItemPaths = this.getView().getBindingContext().getProperty("Items");
			const oData = {
				ID: "X",
				Items: aItemPaths.map(sPath => oModel.getProperty("/" + sPath))
			};

			// Clear Metadata
			delete oData.__metadata;

			// Clear Items Metadata
			oData.Items.forEach(oItem => {
				delete oItem.__metadata;
			});

			// Convert Integer Value to String
			Object.keys(oData).forEach(sFieldName => {
				if (typeof oData[sFieldName] === "number") {
					oData[sFieldName] = oData[sFieldName].toString();
				}
			});

			/*
			Alternative (do not combine with the active example above): build "Items" by copying
			rows out of a plain JSON model array bound at "/model>/Data" instead of resolving
			OData binding paths.

			const oViewModel = this.getModel("model");
			const aData = oViewModel.getProperty("/Data");
			const oData = { ID: "X", Items: [] };
			aData.forEach(oRow => oData.Items.push(oRow));
			*/

			/*
			Alternative (do not combine with the active example above): deep-clone an already
			OData-shaped entity whose "Items" nav property is already expanded, instead of
			manually assembling one from binding paths.

			const oBoundEntity = this.getView().getBindingContext().getObject();
			const oData = JSON.parse(JSON.stringify(oBoundEntity));
			delete oData.__metadata;
			oData.Items.forEach(oItem => delete oItem.__metadata);
			*/

			const onConfirm = async (sAction) => {
				if (sAction === oMBAction.OK) {
					try {
						const oResponse = await this.onCreate("/...Set", oData, this.getModel());
						const aMessages = Messaging.getMessageModel().getData();

						aMessages.forEach(oMessage => oMessage.setPersistent(true));

						if (aMessages.some(oMessage => oMessage.type === "Error")) {
							MessageToast.show(this.getText("errorOccurred"));
							return;
						}

						oResponse.results.forEach(oResult => {
							Messaging.addMessages(
								new Message({
									message: oResult.Message,
									type: oResult.Type,
									persistent: false
								})
							);
						});
					} catch (oError) {
						this.showError(oError);
					} finally {
						this.onFireToShowMessages();
					}
				}
			};

			MessageBox.confirm(this.getText("Info"), {
				actions: [oMBAction.OK, oMBAction.CANCEL],
				emphasizedAction: oMBAction.OK,
				styleClass: this.getOwnerComponent().getContentDensityClass(),
				onClose: onConfirm
			});
		},

		async onCreateDialog() {
			if (!this.oDialog) {
				await this.createDialog("DialogName").then(oDialog => {
					this.oDialog = oDialog;
					this.oDialog.open();
				});
			} else {
				this.oDialog.open();
			}
		},

		async onDeleteExample() {
			const oModel = this.getModel();
			const oViewModel = this.getModel("model");
			const oKey = oModel.createKey("/...Set", {
				ID: "X"
			});

			try {
				await this.onDelete(oKey, oModel);
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onReadExample() {
			const oModel = this.getModel();
			const oKey = oModel.createKey("/...Set", {
				ID: "X"
			});

			try {
				await this.onRead(oKey, oModel);
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onReadAssociationExample() {
			const oModel = this.getModel();
			const sPath = oModel.createKey("/...Set", {
				ID: "X"
			});
			const oExpand = {
				"$expand": "Items,Values"
			};

			try {
				const oData = await this.onReadAssociation(sPath, oExpand, oModel);
				const aItems = oData.Items.results;
				const aValues = oData.Values.results;
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onReadExpandedExample() {
			const oViewModel = this.getModel("model");
			const aFilters = [
				new Filter("ID", FilterOperator.EQ, "X")
			];
			const oExpand = {
				"$expand": "Items,Values"
			};

			try {
				await this.onReadExpanded("/...Set", aFilters, oExpand, this.getModel());
				// oData.results[0];
				// oData.results[0].Items.results
				// oData.results[0].Values.results,
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onReadQueryExample() {
			const oViewModel = this.getModel("model");
			const aFilters = [
				new Filter("ID", FilterOperator.EQ, "X")
			];
			const aXFilters = new Filter({
				filters: [
					new Filter("ID", FilterOperator.Contains, "X"),
					new Filter("Value", FilterOperator.Contains, "ABC")
				],
				and: false
			});

			try {
				const oData = await this.onReadQuery("/...Set", aFilters, this.getModel());
				// oData.results[0];
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}

			try {
				const oData = await this.onReadQuery("/...Set/$count", [], this.getModel());
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onReadQueryAsyncSortersExample() {
			const oViewModel = this.getModel("model");
			const aFilters = [
				new Filter("ID", FilterOperator.EQ, "X")
			];
			const aSorters = [
				new Sorter("Key", false)
			];
			const bAsync = true;

			try {
				const oData = await this.onReadQueryAsyncSorters("/...Set", aFilters, bAsync, aSorters, this.getModel())
				// oData.results[0];
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onReadQueryParametersExample() {
			const aFilters = [
				new Filter("ID", FilterOperator.EQ, "X")
			];
			const aResults = [];
			const iBatchSize = 5000;
			let bFetchMore = true;
			let iSkip = 10;

			try {
				while (bFetchMore) {
					const oURLParameters = {
						"$skip": iSkip,
						"$top": iBatchSize
					};
					const oData = await this.onReadQueryParameters("/...Set", aFilters, this.getModel(), oURLParameters);
					const aBatchResults = oData?.results?.map(oResult => ({ ...oResult })) || [];

					aResults.push(...aBatchResults);
					iSkip += iBatchSize;
					bFetchMore = aBatchResults?.length >= iBatchSize;
				}
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onRunMultiPromise() {
			const oModel = this.getModel();
			const oViewModel = this.getModel("model");
			const aFilters = [
				new Filter("ID", FilterOperator.EQ, "X")
			];
			const oExpand = {
				"$expand": "Items,Values"
			};

			try {
				await Promise.all([
					this.onReadExpanded("/...Set", aFilters, oExpand, oModel),
					this.onReadQuery("/...Set", aFilters, oModel)
				]);
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}

			try {
				await this.onReadExpanded("/...Set", aFilters, oExpand, oModel);
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		},

		async onSubmitChangesExample() {
			const oModel = this.getModel();
			const oMBAction = MessageBox.Action;

			if (oModel.hasPendingChanges()) {
				// A normal save needs no question (see "9.5 Ask for confirmation before an action
				// that destroys data or cannot be undone"); it stays here to show the MessageBox flow.
				MessageBox.confirm(this.getText("Info"), {
					actions: [oMBAction.OK, oMBAction.CANCEL],
					emphasizedAction: oMBAction.OK,
					styleClass: this.getOwnerComponent().getContentDensityClass(),
					onClose: async (sAction) => {
						if (sAction === oMBAction.OK) {
							try {
								await this.onSubmitChanges(oModel);
								oModel.resetChanges();
							} catch (oError) {
								this.showError(oError);
							} finally {
								this.onFireToShowMessages();
							}
						}
					}
				});
			}
		},

		async onUpdateExample() {
			const oData = {};
			const oModel = this.getModel();
			const oKey = oModel.createKey("/...Set", {
				ID: "X"
			});

			try {
				await this.onUpdate(oKey, oData, oModel);
			} catch (oError) {
				this.showError(oError);
			} finally {
				this.onFireToShowMessages();
			}
		}

	});

});
