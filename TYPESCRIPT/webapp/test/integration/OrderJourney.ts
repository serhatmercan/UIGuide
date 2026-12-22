import Opa5 from "sap/ui/test/Opa5";
import opaTest from "sap/ui/test/opaQunit";
import NotFoundPage from "./pages/NotFoundPage";
import OrderListPage from "./pages/OrderListPage";
import OrderPage from "./pages/OrderPage";

const onTheOrderListPage = new OrderListPage();
const onTheOrderPage = new OrderPage();
const onTheNotFoundPage = new NotFoundPage();

// The journey runs against the mock service of ui5.yaml; a new order changes its data until the server stops
Opa5.extendConfig({
	autoWait: true
});

QUnit.module("Order journey");

opaTest("Should open the first order from the list", () => {
	onTheOrderListPage.iStartMyUIComponent({
		componentConfig: {
			name: "com.serhatmercan.orders",
			manifest: true
		},
		hash: ""
	});
	onTheOrderListPage.iShouldSeeTheOrders();

	onTheOrderListPage.iPressTheFirstOrder();

	onTheOrderPage.iShouldSeeThePressedOrder();
	onTheOrderPage.iTeardownMyApp();
});

opaTest("Should show the not-found page for an unknown order", () => {
	onTheOrderListPage.iStartMyUIComponent({
		componentConfig: {
			name: "com.serhatmercan.orders",
			manifest: true
		},
		hash: "orders/0000000000"
	});

	onTheNotFoundPage.iShouldSeeTheNotFoundPage();
	onTheNotFoundPage.iTeardownMyApp();
});

opaTest("Should create an order and open it", () => {
	onTheOrderListPage.iStartMyUIComponent({
		componentConfig: {
			name: "com.serhatmercan.orders",
			manifest: true
		},
		hash: ""
	});

	onTheOrderListPage.iPressCreate();
	onTheOrderListPage.iEnterTheCustomerName("Customer OPA");
	onTheOrderListPage.iPressSaveInTheDialog();

	onTheOrderPage.iShouldSeeTheNewOrder("Customer OPA");
	onTheOrderPage.iTeardownMyApp();
});
