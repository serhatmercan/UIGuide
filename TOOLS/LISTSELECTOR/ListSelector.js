sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/base/Log"
], (BaseController, Log) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		// Reference snippet only, not runnable as-is: oElementBinding (below) and sBindingPath
		// (further down) are placeholders for values that come from elsewhere (e.g. an event
		// parameter or the view's element binding), not values defined in this onInit body.
		onInit() {
			const sPath = oElementBinding.getPath();
			const oListSelector = this.getOwnerComponent().oListSelector;
			const oList = oListSelector._oList;
			const aItems = oList?.getItems() ?? [];
			const oSelectedItem = oList?.getSelectedItem();
			const oSelectedItemx = aItems.find(oItem => oItem.getSelected() === true);
			const iSelectedIndex = aItems.findIndex(oItem => oItem.getSelected() === true);

			if (oSelectedItem) {
				oSelectedItem.getTouchedX();
			}

			const iFocusedIndex = oList?._oItemNavigation?.getFocusedIndex();

			if (oList) {
				oList.scrollToIndex(iSelectedIndex);
				oList.scrollToIndex(iFocusedIndex);
				oList.setSelectedItem(oSelectedItemx);
			}

			oListSelector.selectAListItem(sPath);

			aItems.some(oItem => {
				if (oItem.getBindingContext()?.getPath() === sBindingPath) {
					oList.setSelectedItem(oItem);
					return true;
				}
				return false;
			});

			setTimeout(() => {
				// scrollToIndex rejects outside a scrollable container; scrolling is cosmetic, so log only
				oList?.scrollToIndex(23)
					.then(() => { })
					.catch(oError => Log.error("List could not be scrolled to the selected item", oError.message));
			}, 200);
		}

		/* ============== */
		/* Event Handlers */
		/* ============== */

		/* ================ */
		/* Internal Methods */
		/* ================ */

	});

});