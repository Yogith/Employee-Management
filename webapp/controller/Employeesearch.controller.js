sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/f/library"
], (Controller, Filter, FilterOperator, fioriLibrary) => {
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
            this.byId("onSearch").setValue("");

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


        }

    });
});