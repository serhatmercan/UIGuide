import type Dialog from "sap/m/Dialog";
import type { ListBase$UpdateFinishedEvent } from "sap/m/ListBase";
import type { ListItemBase$PressEvent } from "sap/m/ListItemBase";
import type Table from "sap/m/Table";
import type Title from "sap/m/Title";
import UI5Date from "sap/ui/core/date/UI5Date";
import DateFormat from "sap/ui/core/format/DateFormat";
import type Message from "sap/ui/core/message/Message";
import Messaging from "sap/ui/core/Messaging";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataListBinding from "sap/ui/model/odata/v4/ODataListBinding";
import BaseController from "com/serhatmercan/orders/controller/BaseController";
import OrderRules, { type OrderData } from "com/serhatmercan/orders/model/OrderRules";

const CreateGroup = "orderCreate";
const DefaultCurrency = "EUR";
const StatusNew = "N";

/**
 * @name com.serhatmercan.orders.controller.OrderList
 */
export default class OrderList extends BaseController {
	private createDialog?: Promise<Dialog>;
	private newOrder?: Context;

	public onUpdateFinishedOrders(event: ListBase$UpdateFinishedEvent): void {
		const total = event.getParameter("total") ?? 0;

		(this.byId("OrdersTitle") as Title).setText(this.getText("ordersCount", [total]));
	}

	public onPressOrder(event: ListItemBase$PressEvent): void {
		const context = event.getSource().getBindingContext() as Context;
		const orderId = context.getProperty("OrderID") as string;

		this.getRouter().navTo("Order", { orderId: encodeURIComponent(orderId) });
	}

	public async onCreateOrder(): Promise<void> {
		this.createDialog ??= this.loadFragment({
			name: "com.serhatmercan.orders.fragments.dialog.CreateOrder"
		}) as Promise<Dialog>;

		const dialog = await this.createDialog;

		if (dialog.isOpen()) {
			return;
		}

		const binding = (this.byId("Orders") as Table).getBinding("items") as ODataListBinding;

		this.newOrder = binding.create({
			OrderDate: DateFormat.getDateInstance({ pattern: "yyyy-MM-dd" }).format(UI5Date.getInstance()),
			Currency: DefaultCurrency,
			Status: StatusNew
		});
		// Cancel resets the group, which rejects created() with canceled
		this.newOrder.created()?.catch((error: unknown) => {
			if (!(error as { canceled?: boolean }).canceled) {
				this.showError(error);
			}
		});
		dialog.setBindingContext(this.newOrder);
		dialog.attachEventOnce("afterClose", () => this.destroyCreateDialog(dialog));
		dialog.open();
	}

	public async onSaveCreateOrder(): Promise<void> {
		if (!this.newOrder) {
			return;
		}

		const missingFields = OrderRules.getMissingFields(this.newOrder.getObject() as OrderData);

		if (missingFields.length) {
			this.showMissingFields(this.newOrder, missingFields);
			return;
		}
		if (!(await this.submitChanges(CreateGroup))) {
			return;
		}

		const orderId = this.newOrder.getProperty("OrderID") as string;

		(await this.createDialog)?.close();
		this.getRouter().navTo("Order", { orderId: encodeURIComponent(orderId) });
	}

	public async onCancelCreateOrder(): Promise<void> {
		(await this.createDialog)?.close();
	}

	// The dialog belongs to one new entry: an unsaved entry goes with it, also after Escape.
	// afterClose can come after the next page added its messages, so only the dialog's messages go:
	// those of the new entry and the validation messages of its fields (target <control ID>/<property>)
	private destroyCreateDialog(dialog: Dialog): void {
		const path = this.newOrder?.getPath();
		const controlIds = new Set(dialog.findAggregatedObjects(true).map((control) => control.getId()));
		const messages = Messaging.getMessageModel().getData() as Message[];

		if (this.getModel().hasPendingChanges(CreateGroup)) {
			this.getModel().resetChanges(CreateGroup);
		}
		Messaging.removeMessages(messages.filter((message) => message.getTargets().some((target) =>
			(path !== undefined && target.startsWith(`${path}/`)) || controlIds.has(target.split("/")[0]))));
		dialog.destroy();
		this.createDialog = undefined;
		this.newOrder = undefined;
	}
}
