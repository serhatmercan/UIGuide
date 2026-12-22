import Opa5 from "sap/ui/test/Opa5";

const viewName = "com.serhatmercan.orders.view.NotFound";

export default class NotFoundPage extends Opa5 {
	// Assertions
	iShouldSeeTheNotFoundPage() {
		return this.waitFor({
			id: "NotFoundPage",
			viewName,
			success: () => Opa5.assert.ok(true, "The not-found page is shown"),
			errorMessage: "The not-found page is not shown"
		});
	}
}
