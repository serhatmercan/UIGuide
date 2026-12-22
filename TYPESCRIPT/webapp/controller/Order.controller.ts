import type { Button$PressEvent } from "sap/m/Button";
import type Dialog from "sap/m/Dialog";
import MessageBox from "sap/m/MessageBox";
import MessageToast from "sap/m/MessageToast";
import type Table from "sap/m/Table";
import Messaging from "sap/ui/core/Messaging";
import type { Route$PatternMatchedEvent } from "sap/ui/core/routing/Route";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataContextBinding from "sap/ui/model/odata/v4/ODataContextBinding";
import type ODataListBinding from "sap/ui/model/odata/v4/ODataListBinding";
import ODataUtils from "sap/ui/model/odata/v4/ODataUtils";
import BaseController from "com/serhatmercan/orders/controller/BaseController";
import OrderRules, { type OrderData } from "com/serhatmercan/orders/model/OrderRules";
import type Component from "com/serhatmercan/orders/Component";

const UpdateGroup = "orderChanges";
const DefaultUnit = "PC";

/**
 * @name com.serhatmercan.orders.controller.Order
 */
export default class Order extends BaseController {
	private approveDialog?: Promise<Dialog>;
	private approveOperation?: ODataContextBinding;

	public onInit(): void {
		this.setModel(new JSONModel({ IsEditable: false }), "view");
		this.getRouter().getRoute("Order")?.attachPatternMatched((event) => void this.onPatternMatched(event));
	}

	public onEdit(): void {
		this.setEditable(true);
	}

	public async onSave(): Promise<void> {
		const context = this.getView()?.getBindingContext() as Context;
		const missingFields = OrderRules.getMissingFields(context.getObject() as OrderData);

		if (missingFields.length) {
			this.showMissingFields(context, missingFields);
			return;
		}
		if (await this.submitChanges(UpdateGroup)) {
			this.setEditable(false);
			MessageToast.show(this.getText("orderSaved"));
		}
	}

	public onCancel(): void {
		this.discardChanges();
	}

	public override onNavBack(): void {
		if (!this.getModel().hasPendingChanges(UpdateGroup)) {
			super.onNavBack();
			return;
		}

		const discard = this.getText("discard");

		MessageBox.warning(this.getText("confirmDiscardChanges"), {
			actions: [discard, MessageBox.Action.CANCEL],
			emphasizedAction: discard,
			styleClass: (this.getOwnerComponent() as Component).getContentDensityClass(),
			onClose: (action: unknown) => {
				if (action === discard) {
					this.discardChanges();
					super.onNavBack();
				}
			}
		});
	}

	public async onApprove(): Promise<void> {
		const context = this.getView()?.getBindingContext() as Context;

		this.approveOperation?.destroy();
		this.approveOperation = this.getModel().bindContext("com.serhatmercan.orders.Approve(...)", context);
		this.approveDialog ??= this.loadFragment({
			name: "com.serhatmercan.orders.fragments.dialog.ApproveOrder"
		}) as Promise<Dialog>;

		const dialog = await this.approveDialog;

		dialog.setBindingContext(this.approveOperation.getParameterContext());
		dialog.open();
	}

	public async onConfirmApprove(): Promise<void> {
		const context = this.getView()?.getBindingContext() as Context;

		if (!this.approveOperation || this.getValidationMessages().length > 0) {
			return;
		}
		(await this.approveDialog)?.close();
		Messaging.removeAllMessages();
		try {
			// VERSION-DEPENDENT: ODataContextBinding#invoke since 1.123; earlier versions call execute.
			await this.approveOperation.invoke();
			MessageToast.show(this.getText("orderApproved"));
		} catch (error) {
			this.showError(error);
		}
		await context.requestRefresh();
	}

	public async onCancelApprove(): Promise<void> {
		(await this.approveDialog)?.close();
	}

	public onAddItem(): void {
		const binding = (this.byId("Items") as Table).getBinding("items") as ODataListBinding;

		binding.create({ Quantity: "1", Unit: DefaultUnit });
	}

	public onDeleteItem(event: Button$PressEvent): void {
		const context = event.getSource().getBindingContext() as Context;
		const product = context.getProperty("Product") as string;
		const remove = this.getText("delete");

		MessageBox.warning(product ? this.getText("confirmDeleteItem", [product]) : this.getText("confirmDeleteNewItem"), {
			actions: [remove, MessageBox.Action.CANCEL],
			emphasizedAction: remove,
			styleClass: (this.getOwnerComponent() as Component).getContentDensityClass(),
			onClose: (action: unknown) => {
				if (action === remove) {
					this.deleteItem(context);
				}
			}
		});
	}

	private async onPatternMatched(event: Route$PatternMatchedEvent): Promise<void> {
		const { orderId } = event.getParameter("arguments") as { orderId: string };
		const key = ODataUtils.formatLiteral(decodeURIComponent(orderId), "Edm.String");
		const view = this.getView();

		this.discardChanges();
		view?.bindElement({
			path: `/Orders(${key})`,
			parameters: { $$updateGroupId: UpdateGroup }
		});
		try {
			const order: unknown = await (view?.getBindingContext() as Context).requestObject();

			if (!order) {
				this.showNotFound();
			}
		} catch (error) {
			if ((error as { status?: number }).status === 404) {
				Messaging.removeAllMessages();
				this.showNotFound();
			} else {
				this.showError(error);
			}
		}
	}

	// A deletion waits for the update group; Cancel restores the row
	private deleteItem(context: Context): void {
		context.delete().catch((error: unknown) => {
			if (!(error as { canceled?: boolean }).canceled) {
				this.showError(error);
			}
		});
	}

	// Dropping the changes also drops their validation and backend messages
	private discardChanges(): void {
		this.getModel().resetChanges(UpdateGroup);
		Messaging.removeAllMessages();
		this.setEditable(false);
	}

	private setEditable(editable: boolean): void {
		this.getModel<JSONModel>("view").setProperty("/IsEditable", editable);
	}

	private showNotFound(): void {
		void this.getRouter().getTargets()?.display("NotFound");
	}
}
