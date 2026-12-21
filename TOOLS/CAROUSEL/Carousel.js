sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/Image",
	"sap/ui/model/json/JSONModel"
], (BaseController, Image, JSONModel) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			const oViewModel = new JSONModel({
				// Placeholder images, not shipped with this guide: put your own files under assets/
				Items: ["../assets/Photo.png"],
				Value: ""
			});
			this.setModel(oViewModel, "model");
			this.getRouter().getRoute("Main").attachPatternMatched(this.patternMatched, this);
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onGenerateCarousel() {
			const oCarousel = this.byId("Carousel");
			const aItems = this.getModel("model").getProperty("/Items");

			aItems.forEach((sItem) => {
				oCarousel.addPage(new Image({ src: sItem }));
			});
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		patternMatched() {
			this.onGenerateCarousel();

			setInterval(() => this.byId("Carousel").next(), 5000);
		}

	});

});
