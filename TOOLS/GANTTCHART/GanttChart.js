sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel"
], (BaseController, MessageToast, JSONModel) => {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit() {
			const oViewModel = new JSONModel({
				Busy: false,
				GanttData: []
			});

			this.setModel(oViewModel, "model");
			this.getRouter().getRoute("main").attachPatternMatched(this.patternMatched, this);
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onGCShapePress(oEvent) {
			const sPath = oEvent.getParameter("shape").getBindingContext("model").getPath();
		},

		onGCShapeDrop(oEvent) {
			const oDraggedShapeDates = oEvent.getParameter("draggedShapeDates");
			const oViewModel = this.getModel("model");
			const sShapeID = oEvent.getParameter("lastDraggedShapeUid");
			const oShapeInfo = Utility.parseUid(sShapeID);
			const sPath = oShapeInfo.shapeDataName;
			const oNewDateTime = oEvent.getParameter("newDateTime");
			const oOldTimes = oDraggedShapeDates[sShapeID];
			const iTimeDiff = oNewDateTime.getTime() - oOldTimes.time.getTime();
			const dStartTime = new Date(oOldTimes.time.getTime() + iTimeDiff);
			const dEndTime = new Date(oOldTimes.endTime.getTime() + iTimeDiff);

			oViewModel.setProperty(`${sPath}/StartTime`, dStartTime);
			oViewModel.setProperty(`${sPath}/EndTime`, dEndTime);
		},

		onGCShapeResize(oEvent) {
			const oShape = oEvent.getParameter("shape");
			const [newStartTime, newEndTime] = oEvent.getParameter("newTime");

			oShape.setTime(newStartTime);
			oShape.setEndTime(newEndTime);
		},

		onShowDetailGC() {
			const sUID = this.byId("GCTable").getSelectedShapeUid();

			if (!sUID.length) {
				MessageToast.show(this.getText("checkColumn"));
				return;
			}

			const sPath = Utility.parseUid(sUID).shapeDataName;

			this.openDialog("DialogChartDetail", "serhatmercan.ChartDetail").then(oDialog => {
				oDialog.bindElement({
					path: `model>${sPath}`
				});
			});
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		setGanttChartData() {
			const oViewModel = this.getModel("model");
			const aHeader = oData?.to_Top?.results;
			const aDetail = oData?.to_Detail?.results;
			const aGanttHeader = [...new Set(aHeader.map(({ Manufacturer, ManufacturerDesc, BandNo, Msgty }) => ({
				Manufacturer, ManufacturerDesc, BandNo, Msgty
			})))];
			const oGanttData = {
				Children: aGanttHeader.map(oHeader => {
					const aFilteredData = aHeader.filter(oItem => oItem.Manufacturer === oHeader.Manufacturer && oItem.BandNo === oHeader.BandNo);
					const aDuplicateTimes = [...new Set(aFilteredData.map(({ StartTime, EndTime }) => ({
						StartTime, EndTime
					})))];

					const oProduction = {
						Manufacturer: oHeader.Manufacturer,
						ManufacturerDesc: oHeader.ManufacturerDesc,
						BandNo: oHeader.BandNo,
						Msgty: aFilteredData.some(oItem => oItem.Msgty === "E") ? "E" : "",
						Children: [],
						SubTask: []
					};

					aFilteredData.forEach(oFilteredData => {
						const oSubTask = {
							StartTime: oFilteredData.StartTime,
							EndTime: oFilteredData.EndTime,
							PlanNo: oFilteredData.PlanNo,
							MainOrder: oFilteredData.MainOrder,
							Model: oFilteredData.Model,
							ModelName: oFilteredData.ModelName,
							Variant: oFilteredData.Variant,
							Msgty: oFilteredData.Msgty,
							Explanation: oFilteredData.Explanation,
							ReservationNo: oFilteredData.ReservationNo,
							Display: oFilteredData.Display,
							Customer: oFilteredData.Customer,
							CustomerName: oFilteredData.CustomerName,
							Detail: aDetail.filter(oDetail => oDetail.BandNo === oFilteredData.BandNo && oDetail.Manufacturer === oFilteredData.Manufacturer && oDetail.PlanNo === oFilteredData.PlanNo)
						};

						if (aFilteredData.length === aDuplicateTimes.length) {
							oProduction.SubTask.push(oSubTask);
						} else {
							oProduction.Children.push({ ...oSubTask, SubTask: [oSubTask] });
						}
					});

					return oProduction;
				})
			};

			oViewModel.setProperty("/GanttData", oGanttData);
			this.byId("GCTable").setWidth("auto");
		}

	});

});