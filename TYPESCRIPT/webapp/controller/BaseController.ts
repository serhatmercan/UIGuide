import Log from "sap/base/Log";
import type ResourceBundle from "sap/base/i18n/ResourceBundle";
import type { Button$PressEvent } from "sap/m/Button";
import MessageBox from "sap/m/MessageBox";
import type MessagePopover from "sap/m/MessagePopover";
import type Message from "sap/ui/core/message/Message";
import MessageType from "sap/ui/core/message/MessageType";
import Messaging from "sap/ui/core/Messaging";
import Controller from "sap/ui/core/mvc/Controller";
import History from "sap/ui/core/routing/History";
import type Router from "sap/ui/core/routing/Router";
import UIComponent from "sap/ui/core/UIComponent";
import type Model from "sap/ui/model/Model";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import type ResourceModel from "sap/ui/model/resource/ResourceModel";
import type Component from "com/serhatmercan/orders/Component";

/**
 * @name com.serhatmercan.orders.controller.BaseController
 */
export default abstract class BaseController extends Controller {
	private messagePopover?: Promise<MessagePopover>;

	public getRouter(): Router {
		return UIComponent.getRouterFor(this);
	}

	public getModel<T extends Model = ODataModel>(name?: string): T {
		return this.getView()?.getModel(name) as T;
	}

	public setModel(model: Model, name?: string): void {
		this.getView()?.setModel(model, name);
	}

	public getText(key: string, args?: unknown[]): string {
		const model = this.getOwnerComponent()?.getModel("i18n") as ResourceModel;
		const bundle = model.getResourceBundle() as ResourceBundle;

		return bundle.getText(key, args) ?? key;
	}

	public showError(error?: unknown): void {
		const messages = Messaging.getMessageModel().getData() as Message[];
		const lastError = messages.filter((message) => message.getType() === MessageType.Error).pop();
		const status = (error as { status?: number } | undefined)?.status;
		const component = this.getOwnerComponent() as Component;

		Log.error("Request failed", String(status ?? ""));
		MessageBox.error(lastError?.getMessage() || this.getText("errorOccurred"), {
			styleClass: component.getContentDensityClass()
		});
	}

	public async submitChanges(groupId: string): Promise<boolean> {
		const model = this.getModel();

		Messaging.removeAllMessages();
		try {
			await model.submitBatch(groupId);
		} catch (error) {
			this.showError(error);
			return false;
		}
		if (model.hasPendingChanges(groupId)) {
			this.showError();
			return false;
		}
		return true;
	}

	public async onShowMessages(event: Button$PressEvent): Promise<void> {
		const button = event.getSource();

		this.messagePopover ??= this.loadFragment({
			name: "com.serhatmercan.orders.fragments.message.MessagePopover"
		}) as Promise<MessagePopover>;
		(await this.messagePopover).toggle(button);
	}

	public onNavBack(): void {
		if (History.getInstance().getPreviousHash() !== undefined) {
			window.history.go(-1);
		} else {
			this.getRouter().navTo("OrderList", {}, true);
		}
	}
}
