sap.ui.define([
	"com/serhatmercan/controller/BaseController",
	"sap/ui/model/json/JSONModel"
], function (BaseController, JSONModel) {
	"use strict";

	return BaseController.extend("com.serhatmercan.Controller", {

		onInit: function () {
			this.setModel(
				new JSONModel({
					Nodes: [{
						ID: "0",
						Lane: "0",
						Children: [1],
						Company: "Demo Software",
						Date: "July 2013 - August 2013",
						Photo: jQuery.sap.getModulePath("com.sm.CV.assets") + "/CompanyB.png",
						Position: "Intern",
						Role: "SAP ABAP Developer"
					}, {
						ID: "1",
						Lane: "1",
						Children: [2],
						Company: "Demo Software",
						Date: "September 2014 - February 2017",
						Photo: jQuery.sap.getModulePath("com.sm.CV.assets") + "/CompanyB.png",
						Position: "SAP Developer",
						Role: "SAP Full-Stack Developer"
					}],
					Lanes: [{
						ID: "0",
						Position: 0,
						Icon: "sap-icon://employee",
						Date: "July '13 - Aug '13"
					}, {
						ID: "1",
						Position: 1,
						Icon: "sap-icon://employee",
						Date: "Sept '14 - Febr '17"
					}]
				}), "model"
			);
		}

	});

});