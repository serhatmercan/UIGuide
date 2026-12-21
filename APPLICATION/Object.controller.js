sap.ui.define([
    "./BaseController",
    "xxx/model/formatter",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/Messaging"
], (BaseController, formatter, MessageBox, MessageToast, Messaging) => {
    "use strict";

    return BaseController.extend("xxx.controller.Object", {

        formatter,

        /* ================= */
        /* Lifecycle Methods */
        /* ================= */

        onInit() {
            const oRouter = this.getRouter();

            oRouter.getRoute("Object").attachPatternMatched(this.patternMatched, this);
            oRouter.getRoute("ObjectCreate").attachPatternMatched(this.patternMatched, this);
        },

        /* ============== */
        /* Event Handlers */
        /* ============== */

        onACInformationItemDialog() {
            this.oInformationItemDialog.destroy();
            this.oInformationItemDialog = null;
        },

        onAddInformationItem() {
            const oInformationItemSF = this.byId("InformationItemSF");
            const oInformationItem = oInformationItemSF.getBindingContext().getProperty();
            const oViewModel = this.getModel("model");
            const aInformationItems = oViewModel.getProperty("/InformationItems");

            if (oInformationItemSF.check().length) {
                MessageToast.show(this.getText("checkMandatoryFields"));
                return;
            }

            aInformationItems.push(oInformationItem);
            oViewModel.setProperty("/InformationItems", aInformationItems);
        },

        onCloseInformationItemDialog() {
            this.oInformationItemDialog.close();
        },

        onDeleteInformationItem(oEvent) {
            const sPath = oEvent.getSource().getBindingContext("model").getPath();
            const iIndex = parseInt(sPath.split("/").pop(), 10);
            const oViewModel = this.getModel("model");
            const aInformationItems = oViewModel.getProperty("/InformationItems");
            const oMBAction = MessageBox.Action;

            MessageBox.confirm(this.getText("checkInformationItem"), {
                actions: [oMBAction.OK, oMBAction.CANCEL],
                emphasizedAction: oMBAction.OK,
                styleClass: this.getOwnerComponent().getContentDensityClass(),
                onClose: sAction => {
                    if (sAction === oMBAction.OK) {
                        aInformationItems.splice(iIndex, 1);
                        oViewModel.setProperty("/InformationItems", aInformationItems);
                    }
                }
            });
        },

        // Incomplete: persistence call (onCreate/onUpdate/onSubmitChanges) intentionally not wired in this reference.
        onProcess(sType, oEvent) {
            const oData = this.getModel().getProperty(this.getView().getBindingContext().getPath());

            if (this.byId("InformationSF").check().length) {
                MessageToast.show(this.getText("checkMandatoryFields"));
                return;
            }

            delete oData.__metadata;
            delete oData.Items;
        },

        async onShowInformationItem(sType, oEvent) {
            const oModel = this.getModel();
            const oViewModel = this.getModel("model");
            const sPath = oModel.createEntry("/InformationItemSet").getPath();
            let oInformationItemData = {};
            let sBindingPath = "";

            this.oInformationItemDialog = await this.loadFragment({
                name: "xxx.fragments.dialog.InformationItem",
                controller: this
            });
            this.oInformationItemDialog.setModel(this.getModel("i18n"), "i18n");
            this.oInformationItemDialog.setModel(oViewModel, "model");

            this.getView().addDependent(this.oInformationItemDialog);

            this.oInformationItemDialog.bindElement(sPath);

            if (sType === "U") {
                sBindingPath = oEvent.getSource().getBindingContext("model").getPath();
                oInformationItemData = oViewModel.getProperty(sBindingPath);

                oModel.setProperty(`${sPath}/Value`, oInformationItemData.Value);
            }

            this.oInformationItemDialog.open();
        },

        /* ================ */
        /* Internal Methods */
        /* ================ */

        async patternMatched(oEvent) {
            const oModel = this.getModel();
            const oViewModel = this.getModel("model");
            const sEncodedID = oEvent.getParameter("arguments").ID;
            const sMode = sEncodedID ? "U" : "C";

            this.refreshView();

            try {
                await oModel.metadataLoaded(true);
            } catch (oError) {
                this.showError(oError);
                return;
            }

            let sPath = "";
            let oExpand = {};

            if (sMode === "C") {
                sPath = oModel.createEntry("/...Set").getPath();
                this.getView().bindElement(sPath);
                oModel.setProperty(`${sPath}/Value`, "0");
            } else if (sMode === "U") {
                sPath = oModel.createKey("/...Set", {
                    ID: decodeURIComponent(sEncodedID)
                });
                oExpand = {
                    "$expand": "Documents,InformationItems"
                };

                try {
                    const oData = await this.onReadAssociation(sPath, oExpand, oModel);
                    this.setViewData(sPath, oData, oViewModel);
                } catch (oError) {
                    this.showError(oError);
                } finally {
                    this.onFireToShowMessages();
                }
            }
        },

        refreshView() {
            const oView = this.getView();
            const oBindingContext = oView.getBindingContext();
            const oModel = this.getModel();

            if (oBindingContext) {
                oView.unbindElement();
                oModel.resetChanges([oBindingContext.getPath()], undefined, true);
                oModel.resetChanges();
                oModel.refresh(true, true);
            }

            Messaging.removeAllMessages();
        },

        setViewData(sPath, oData, oViewModel) {
            this.getView().bindElement({
                path: sPath
            });
            oViewModel.setProperty("/Documents", oData.Documents.results);
            oViewModel.setProperty("/InformationItems", oData.InformationItems.results);
        }

    });
});
