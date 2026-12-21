sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/GenericTile",
	"sap/m/ImageContent",
	"sap/m/MessageToast",
	"sap/m/TileContent",
	"sap/ui/model/json/JSONModel",
	"sap/base/security/URLListValidator",
	"sap/ui/util/openWindow"
], (BaseController, GenericTile, ImageContent, MessageToast, TileContent, JSONModel, URLListValidator, openWindow) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		onInit() {
			const oModel = new JSONModel({
				Busy: false,
				Items: [],
				Value: ""
			});
			this.setModel(oModel, "model");
			this.onGenerateSlideTile();
		},

		onGenerateSlideTile() {
			const oSlideTile = this.byId("SlideTile");
			const aItems = this.getModel("model").getProperty("/Items");

			aItems.forEach(oItem => {
				const oTileContent = new TileContent({
					content: new ImageContent({
						src: oItem.Logo
					})
				});

				const oGenericTile = new GenericTile({
					header: oItem.Title,
					subheader: oItem.Description,
					press: () => {
						// UI Rule 13.6: the URL comes from data; the allow list (URLListValidator.add) belongs in Component.js
						if (!URLListValidator.validate(oItem.URL)) {
							MessageToast.show(this.getText("urlNotAllowed"));
							return;
						}

						openWindow(oItem.URL, "_blank");
					}
				});

				oGenericTile.addTileContent(oTileContent);
				oSlideTile.addTile(oGenericTile);
			});
		}

	});
});