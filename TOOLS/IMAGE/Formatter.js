sap.ui.define([], () => {
	"use strict";

	return {
		// Legacy Pattern: jQuery.sap.getModulePath() (deprecated since 1.58) — use sap.ui.require.toUrl(), see UI Rule 3.5
		getImage: () => `${jQuery.sap.getModulePath("com.file")}/image.png`
	};

});