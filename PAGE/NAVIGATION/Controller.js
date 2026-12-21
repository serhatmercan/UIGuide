sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/library"
], (BaseController, library) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			this.getRouter().getRoute("main").attachPatternMatched(this.patternMatched, this);
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onGoToExternalApplication() {
			// Legacy Pattern: getService("CrossApplicationNavigation") (deprecated since 1.120) — use getServiceAsync("Navigation"), see UI Rule 14.4
			const oService = sap.ushell.Container.getService("CrossApplicationNavigation");
			const oParams = {
				ID: ["X"],
				Value: ["ABC"]
			};

			// Parameter Contains / Character
			oParams.Value = oParams.Value.map(sValue => sValue.replace("/", "%%"));

			const oTarget = {
				action: "manage",
				semanticObject: "ZApplication"
			};

			const oProperties = {
				params: oParams,
				target: oTarget
			};

			oTarget.action = `manage&/ZApplication/ABC/9999999999`;

			oService.toExternal(oProperties);
		},

		onGoToExternalApplicationInNewTab() {
			// Legacy Pattern: getService("CrossApplicationNavigation") (deprecated since 1.120) — use getServiceAsync("Navigation"), see UI Rule 14.4
			const oService = sap.ushell.Container.getService("CrossApplicationNavigation");
			const oHrefForExternal = oService.hrefForExternal({
				target: {
					action: "display",
					semanticObject: "ZSM_APP"
				},
				params: {}
			});
			const oURLHelper = library.URLHelper;
			const sBaseUrl = window.location.href.split("#")[0];

			oURLHelper.redirect(`${sBaseUrl}${oHrefForExternal}`, true);
			oURLHelper.redirect(`#ZSM_APP-manage&/Candidate/C0001/A8`, true);
		},

		onTrigger() {
			const oURLHelper = library.URLHelper;

			oURLHelper.triggerEmail("abc@example.com");
			oURLHelper.triggerTel("1234567890");
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		getMyComponent() {
			// Legacy Pattern: sap.ui.component() (deprecated since 1.56) — use Component.get() or Component.create(), see UI Rule 3.2
			return sap.ui.component(sap.ui.core.Component.getOwnerIdFor(this.getView()));
		},

		getStartupParameters() {
			const { ID, Value } = this.getMyComponent().getComponentData().startupParameters;
			const sID = ID.toString();
		},

		patternMatched(oEvent) {
			const { ID: sID } = oEvent.getParameter("arguments");

			this.getStartupParameters();
		}

	});
});