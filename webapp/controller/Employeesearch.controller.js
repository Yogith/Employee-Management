sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/f/library",
    "sap/ui/export/Spreadsheet",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], (Controller, Filter, FilterOperator, fioriLibrary, Spreadsheet, MessageToast, JSONModel) => {
    "use strict";

    return Controller.extend("employeesearch.controller.Employeesearch", {
        onInit() {
        },
        onSearch(oEvent) {
            let sValue = oEvent.getParameter("newValue");
            let aFliter = [];
            if (sValue) {
                aFliter.push(
                    new Filter({
                        filters: [
                            new Filter("name", FilterOperator.Contains, sValue)
                        ],
                        and: false
                    })
                );
            }
            const oList = this.byId("employyedatas");
            const oBinding = oList.getBinding("items");
            oBinding.filter(aFliter);
        },
        onSearchs() {
            let aFilters = [];
            let oDept = this.byId("onDepart");
            let aDeptKeys = oDept.getSelectedKeys();
            if (aDeptKeys.length > 0) {
                let aDeptFilters = aDeptKeys.map(sDept =>
                    new Filter("department", FilterOperator.EQ, sDept));
                aFilters.push(new Filter({ filters: aDeptFilters, and: false }))
            }


            let oLoc = this.byId("onLocation");
            let aLocKeys = oLoc.getSelectedKeys();
            if (aLocKeys.length > 0) {
                let aLocFilters = aLocKeys.map(sLoc =>
                    new Filter("location", FilterOperator.EQ, sLoc)
                );
                aFilters.push(new Filter({ filters: aLocFilters, and: false }));
            }



            let oRating = this.byId("ratingrange");
            if (oRating) {
                let aRatingKeys = oRating.getSelectedKeys();
                if (aRatingKeys.length > 0) {
                    let aRatingFilters = [];
                    aRatingKeys.forEach((sKey) => {
                        if (sKey === "1-2") {
                            aRatingFilters.push(new Filter("monthlyRating", FilterOperator.BT, 1, 2));
                        } else if (sKey === "3") {
                            aRatingFilters.push(new Filter("monthlyRating", FilterOperator.EQ, 3));
                        } else if (sKey === "4-5") {
                            aRatingFilters.push(new Filter("monthlyRating", FilterOperator.BT, 4, 5));
                        }
                    });
                    aFilters.push(new Filter({ filters: aRatingFilters, and: false }));
                }
            }

            let oTopCheck = this.byId("topPerformerCheck");
            if (oTopCheck && oTopCheck.getSelected()) {
                let oTopFilter = new Filter({
                    filters: [
                        new Filter("attendance", FilterOperator.GT, 80),
                        new Filter("monthlyRating", FilterOperator.GE, 4)
                    ],
                    and: true
                });
                aFilters.push(oTopFilter);
            }
            let oFinalFilter = null;
            if (aFilters.length > 0) {
                oFinalFilter = new Filter({
                    filters: aFilters,
                    and: false
                });
            }



            const oList = this.byId("employyedatas");
            const oBinding = oList.getBinding("items");
            oBinding.filter(oFinalFilter ? [oFinalFilter] : []);

            oBinding.attachEventOnce("change", () => {
                let iFiltered = oBinding.getCurrentContexts().length;
                let iAll = oBinding.getModel().getProperty("/employyedata").length;
                this.byId("resultCount").setText(`Showing ${iFiltered} of ${iAll} employees`);
            });

        },
        onClearPress() {
            this.byId("onDepart").setSelectedKeys([]);
            this.byId("onLocation").setSelectedKeys([]);
            this.byId("ratingrange").setSelectedKeys([]);
            this.byId("search").setValue("");
            let oTopPerf = this.byId("topPerformerCheck");
            if (oTopPerf) {
                oTopPerf.setSelected(false);
            }
            const oList = this.byId("employyedatas");
            const oBinding = oList.getBinding("items");
            oBinding.filter([]);
        },
        onSelectEmployee: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("listItem");
            var oContext = oSelectedItem.getBindingContext("dataModel");
            var oEmployee = oContext.getObject();
            var oModel = this.getView().getModel("dataModel");
            oModel.setProperty("/SelectedEmployee", oEmployee);
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("EmployeeDetail");


            var oFCL = this.oView.getParent().getParent();
            oFCL.setLayout(fioriLibrary.LayoutType.TwoColumnsMidExpanded);


        },
        onSelectionChange: function () {
            const oTable = this.byId("employyedatas");
            const aSelectedItems = oTable.getSelectedItems();
            const oCompareBtn = this.byId("compareBtn");
            oCompareBtn.setEnabled(aSelectedItems.length >= 2 && aSelectedItems.length <= 3);

        },
        onComparePress: function () {



            const oTable = this.byId("employyedatas");
            const aSelectedItems = oTable.getSelectedItems();

            if (aSelectedItems.length < 2 || aSelectedItems.length > 3) {
                MessageToast.show("Please select 2 or 3 employees to compare.");
                return;
            }


            let aCompareData = [];
            aSelectedItems.forEach((item) => {
                let oData = item.getBindingContext("dataModel").getObject();


                aCompareData.push(
                    { employee: oData.name, metric: "Projects Completed", value: oData.projectsCompleted },
                    { employee: oData.name, metric: "Tasks Completed", value: oData.tasksCompleted },
                    { employee: oData.name, metric: "Attendance (%)", value: oData.attendance }
                );
            });
            const groupedData = {};
            aCompareData.forEach(item => {
                if (!groupedData[item.metric]) {
                    groupedData[item.metric] = {
                        metric: item.metric,
                        employees: []
                    };
                }
                groupedData[item.metric].employees.push({
                    name: item.employee,
                    value: item.value
                });
            });

            const metrics = Object.values(groupedData);
            const oCompareModel = new sap.ui.model.json.JSONModel({ metrics });
            this.getOwnerComponent().setModel(oCompareModel, "compareModel");

           
            if (!this.compareEmployee) {
                this.compareEmployee = this.loadFragment({
                    name: "employeesearch.view.EmployeeCompare"
                });
            }

            this.compareEmployee.then(function (oDialog) {
                oDialog.setModel(oCompareModel, "compareModel");
                this.oDialog = oDialog;
                this.oDialog.open();


            }.bind(this));

        },


        onCloseCompare: function () {
            this.oDialog.close();
        },


        onExportPress: function () {
            const oTable = this.byId("employyedatas");
            const aSelectedItems = oTable.getSelectedItems();

            if (aSelectedItems.length === 0) {
                sap.m.MessageToast.show("Please select at least one employee to export.");
                return;
            }


            const aData = aSelectedItems.map(item =>
                item.getBindingContext("dataModel").getObject()
            );


            const aCols = [
                { label: "Name", property: "name" },
                { label: "Department", property: "department" },
                { label: "Position", property: "position" },
                { label: "Experience (Years)", property: "experience" },
                { label: "Location", property: "location" },
                { label: "Status", property: "status" },
                { label: "Monthly Rating", property: "monthlyRating" },
                { label: "Projects Completed", property: "projectsCompleted" },
                { label: "Tasks Completed", property: "tasksCompleted" },
                { label: "Attendance (%)", property: "attendance" }
            ];


            const oSettings = {
                workbook: { columns: aCols },
                dataSource: aData,
                fileName: "Selected_Employees.xlsx"
            };

            const oSheet = new Spreadsheet(oSettings);
            oSheet.build()
                .then(() => {
                    sap.m.MessageToast.show("Export completed!");
                })
                .finally(() => {
                    oSheet.destroy();
                });
        }


    });
});