sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/ui/model/json/JSONModel"
], function (BaseController, JSONModel) {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		/* ================= */
		/* Lifecycle Methods */
		/* ================= */

		onInit: function () {
			const oModel = new JSONModel({
				Busy: false,
				GanttData: []
			});

			this.setModel(oModel, "model");
		},

		/* ============== */
		/* Event Handlers */
		/* ============== */

		onGCShapePress: function (oEvent) {
			const sPath = oEvent.getParameter("shape").getBindingContext("model").getPath();
		},

		onGCShapeDrop: function (oEvent) {
			const oDraggedShapeDates = oEvent.getParameter("draggedShapeDates");
			const oViewModel = this.getModel("model");
			const sShapeId = oEvent.getParameter("lastDraggedShapeUid");
			const oShapeInfo = Utility.parseUid(sShapeId);
			const sPath = oShapeInfo.shapeDataName;
			const oNewDateTime = oEvent.getParameter("newDateTime");
			const oOldTimes = oDraggedShapeDates[sShapeId];
			const iTimeDiff = oNewDateTime.getTime() - oOldTimes.time.getTime();

			oViewModel.setProperty(sPath + "/StartTime", new Date(oOldTimes.time.getTime() + iTimeDiff));
			oViewModel.setProperty(sPath + "/EndTime", new Date(oOldTimes.endTime.getTime() + iTimeDiff));
		},

		onGCShapeResize: function (oEvent) {
			const oShape = oEvent.getParameter("shape");
			const aNewTimes = oEvent.getParameter("newTime");

			oShape.setTime(aNewTimes[0]);
			oShape.setEndTime(aNewTimes[1]);
		},

		onShowDetailGC: function () {
			const sUID = this.byId("GCTable").getSelectedShapeUid();

			if (sUID.length === 0) {
				MessageToast.show(this.getResourceBundle().getText("checkColumn"));
				return;
			}

			const sPath = Utility.parseUid(sUID).shapeDataName;

			this.openDialog("DialogChartDetail", "serhatmercan.ChartDetail").then((oDialog) => {
				oDialog.bindElement({
					path: "model>" + sPath
				});
			});
		},

		/* ================ */
		/* Internal Methods */
		/* ================ */

		setGanttChartData: function () {
			const oViewModel = this.getModel("model");
			const aHeader = oData.to_Top.results;
			const aDetail = oData.to_Detail.results;
			const oGanttData = {
				Children: []
			};

			const aGanttHeader = aHeader.map(item => {
				return {
					Manufacturer: item.Manufacturer,
					ManufacturerDesc: item.ManufacturerDesc,
					BandNo: item.BandNo,
					Msgty: item.Msgty
				};
			}).filter((v, i, a) => a.findIndex(t => (t.Manufacturer === v.Manufacturer && t.BandNo === v.BandNo)) === i);

			aGanttHeader.forEach(oHeader => {
				let aFilteredData = aHeader.filter(oItem => oItem.Manufacturer === oHeader.Manufacturer && oItem.BandNo === oHeader.BandNo);
				let aDuplicateTime = aFilteredData.map(item => {
					return {
						StartTime: item.StartTime,
						EndTime: item.EndTime
					};
				}).filter((v, i, a) => a.findIndex(t => (t.StartTime === v.StartTime && t.EndTime === v.EndTime)) === i);
				let oProduction = {
					Manufacturer: oHeader.Manufacturer,
					ManufacturerDesc: oHeader.ManufacturerDesc,
					BandNo: oHeader.BandNo,
					Msgty: aFilteredData.some(oItem => oItem.Msgty === "E") ? "E" : "",
					Children: [],
					SubTask: []
				};

				if (aFilteredData.length === aDuplicateTime.length) {
					aFilteredData.forEach(oFilteredData => {
						oProduction.SubTask.push({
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
							Detail: aDetail.filter(oDetail => oDetail.BandNo === oFilteredData.BandNo && oDetail.Manufacturer === oFilteredData.Manufacturer &&
								oDetail.PlanNo === oFilteredData.PlanNo)
						});
					});
					oGanttData.Children.push(oProduction);
				} else {
					aFilteredData.forEach(oFilteredData => {
						oProduction.Children.push({
							PlanNo: oFilteredData.PlanNo,
							Msgty: oFilteredData.Msgty,
							SubTask: [{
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
								Detail: aDetail.filter(oDetail => oDetail.BandNo === oFilteredData.BandNo && oDetail.Manufacturer === oFilteredData.Manufacturer &&
									oDetail.PlanNo === oFilteredData.PlanNo)
							}]
						});
					});
					oGanttData.Children.push(oProduction);
				}
			});

			oViewModel.setProperty("/GanttData", oGanttData);

			this.byId("GCTable").setWidth("auto");
		}

	});

});