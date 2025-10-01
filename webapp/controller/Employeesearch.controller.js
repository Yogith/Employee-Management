sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, Filter, FilterOperator) => {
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
        }

    });
});