sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/SuggestionItem",
	"sap/suite/ui/commons/networkgraph/ActionButton",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/json/JSONModel"
], (BaseController, SuggestionItem, ActionButton, Filter, FilterOperator, JSONModel) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			const oViewModel = new JSONModel({
				Items: [],
				Organization: {
					"Lines": [
						{ "From": "ORG", "To": "RMILLER" },
						{ "From": "ORG", "To": "MBROWN" },
						{ "From": "RMILLER", "To": "MJOHNSON" },
						{ "From": "RMILLER", "To": "LDAVIS" },
						{ "From": "MBROWN", "To": "JWILSON" },
						{ "From": "MJOHNSON", "To": "JTAYLOR" },
						{ "From": "LDAVIS", "To": "AMOORE" }
					],
					// Placeholder images, not shipped with this guide: put your own files under assets/
					"Nodes": [
						{
							"ID": "ORG", "Title": "Example Corp", "Attributes": [{ "Label": 7, "Value": "Company" }],
							"Level": "Organization", "Location": "Headquarters", "Position": "Organization Chart", "Src": "", "Team": 7
						},
						{
							"ID": "RMILLER", "Title": "Robert Miller", "Attributes": [{ "Label": 4, "Value": "CEO" }],
							"Level": "Executive Board", "Location": "Head Office", "Position": "CEO", "Src": "../assets/RobertMiller.jpeg",
							"Supervisor": "ORG", "Team": 4
						},
						{
							"ID": "MBROWN", "Title": "Mary Brown", "Attributes": [{ "Label": 1, "Value": "CFO" }],
							"Level": "Finance", "Location": "Head Office", "Position": "CFO", "Src": "../assets/MaryBrown.jpeg",
							"Supervisor": "ORG", "Team": 1
						},
						{
							"ID": "MJOHNSON", "Title": "Michael Johnson", "Attributes": [{ "Label": 1, "Value": "Sales Manager" }],
							"Level": "Sales", "Location": "Head Office", "Position": "Sales Manager", "Src": "",
							"Supervisor": "RMILLER", "Team": 1
						},
						{
							"ID": "LDAVIS", "Title": "Linda Davis", "Attributes": [{ "Label": 1, "Value": "Engineering Manager" }],
							"Level": "Engineering", "Location": "Branch Office", "Position": "Engineering Manager", "Src": "",
							"Supervisor": "RMILLER", "Team": 1
						},
						{
							"ID": "JWILSON", "Title": "James Wilson", "Attributes": [{ "Label": 0, "Value": "Controller" }],
							"Level": "Controlling", "Location": "Head Office", "Position": "Controller", "Src": "../assets/JamesWilson.jpg",
							"Supervisor": "MBROWN"
						},
						{
							"ID": "JTAYLOR", "Title": "Jennifer Taylor", "Attributes": [{ "Label": 0, "Value": "Account Executive" }],
							"Level": "Sales", "Location": "Branch Office", "Position": "Account Executive", "Src": "../assets/JenniferTaylor.jpeg",
							"Supervisor": "MJOHNSON"
						},
						{
							"ID": "AMOORE", "Title": "Andrew Moore", "Attributes": [{ "Label": 0, "Value": "Developer" }],
							"Level": "Engineering", "Location": "Remote", "Position": "Developer", "Src": "../assets/AndrewMoore.jpeg",
							"Supervisor": "LDAVIS"
						}
					]
				},
				Value: ""
			});

			this.setModel(oViewModel, "model");
			this.getRouter().getRoute("main").attachPatternMatched(this.patternMatched, this);
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onPressLine(oEvent) {
			oEvent.setCollapsed(false);
			this.loadMore(oEvent.getKey());
		},

		onSearch(oEvent) {
			const sKey = oEvent.getParameter("key");

			if (sKey) {
				this.mExplored = [sKey];
				this.sTopSupervisor = sKey;
				this.setFilterOrganization();

				oEvent.bPreventDefault = true;
			}
		},

		onSearchSuggest(oEvent) {
			const sTerm = oEvent.getParameter("term") || "";
			const aSuggestionItems = [];
			const aItems = this.oViewModel.getProperty("/Organization/Nodes");
			const aFilteredItems = aItems.filter(oItem => oItem.Title.toLowerCase().includes(sTerm.toLowerCase()));

			aFilteredItems.sort((oItem1, oItem2) =>
				oItem1?.Title?.localeCompare(oItem2.Title)).forEach(oItem => {
					aSuggestionItems.push(new SuggestionItem({ key: oItem.ID, text: oItem.Title }));
				});

			this.oNetworkGraph.setSearchSuggestionItems(aSuggestionItems);
			oEvent.bPreventDefault = true;
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		getCustomDataValue(oNode, sName) {
			return oNode.getCustomData()?.find(oData => oData.getKey() === sName)?.getValue();
		},

		loadMore(sName) {
			this.oNetworkGraph.deselect();
			this.mExplored.push(sName);
			this.setFilterOrganization();
		},

		openLeader(oNode, bCollapseDefault) {
			const bCollapsed = bCollapseDefault ?? !oNode.getCollapsed();
			oNode.setCollapsed(bCollapsed);

			this.loadMore(oNode.getKey());
			oNode.setShowExpandButton(true);
		},

		async patternMatched() {
			this.oViewModel = this.getModel("model");
			this.setOrganization();
		},

		setFilterOrganization() {
			const aNodesCondition = [];
			const aLinesCondition = [];
			const fnAddBossCondition = sBoss => {
				aNodesCondition.push(new Filter({ path: "ID", operator: FilterOperator.EQ, value1: sBoss }));
				aNodesCondition.push(new Filter({ path: "Supervisor", operator: FilterOperator.EQ, value1: sBoss }));
			};
			const fnAddLineCondition = sLine => {
				aLinesCondition.push(new Filter({ path: "From", operator: FilterOperator.EQ, value1: sLine }));
			};

			this.mExplored.forEach(oItem => {
				fnAddBossCondition(oItem);
				fnAddLineCondition(oItem);
			});

			this.oNetworkGraph.getBinding("nodes").filter(new Filter({ filters: aNodesCondition, and: false }));
			this.oNetworkGraph.getBinding("lines").filter(new Filter({ filters: aLinesCondition, and: false }));
		},

		async setOrganization() {
			this.sTopSupervisor = "ORG";
			this.mExplored = [this.sTopSupervisor];
			this.oNetworkGraph = this.byId("NetworkGraph");
			this.setFilterOrganization();

			await this.oNetworkGraph.attachEvent("beforeLayouting", () => {
				this.oNetworkGraph.preventInvalidation(true);
				this.oNetworkGraph.getNodes().forEach(oNode => {
					let oExpandButton, oUpOneLevelButton, sSupervisor;

					oNode.removeAllActionButtons();

					if (!this.mExplored.includes(oNode.getKey())) {
						oNode.setShowExpandButton(false);
						oNode.setCollapsed(true);

						oExpandButton = new ActionButton({
							title: "Expand",
							icon: "sap-icon://sys-add",
							press: () => {
								oNode.setCollapsed(false);
								this.loadMore(oNode.getKey());
							}
						});
						oNode.addActionButton(oExpandButton);
					} else {
						oNode.setShowExpandButton(true);
					}

					if (oNode.getKey() === this.sTopSupervisor) {
						sSupervisor = this.getCustomDataValue(oNode, "Supervisor");

						if (sSupervisor) {
							oUpOneLevelButton = new ActionButton({
								title: "Up One level",
								icon: "sap-icon://arrow-top",
								press: () => {
									const sSupervisor = this.getCustomDataValue(oNode, "Supervisor");

									this.loadMore(sSupervisor);
									this.sTopSupervisor = sSupervisor;
								}
							});
							oNode.addActionButton(oUpOneLevelButton);
						}
					}
				});
				this.oNetworkGraph.preventInvalidation(false);
			});

			await Promise.all(this.oNetworkGraph?.getNodes()?.map(oNode => this.openLeader(oNode, false)));
			await Promise.all(this.oNetworkGraph?.getNodes()?.map(oNode => this.openLeader(oNode, false)));
		}

	});
});