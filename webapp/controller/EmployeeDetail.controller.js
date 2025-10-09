sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/f/library",
], function (Controller,fioriLibrary) {
    "use strict";

    return Controller.extend("employeesearch.controller.EmployeeDetail", {

        onInit: function () { },
        onExitPress: function () {
            var oFCL = this.oView.getParent().getParent();
            oFCL.setLayout(fioriLibrary.LayoutType.OneColumnExpanded);
        },
        onOpenDialog: function () {
            var oHCL = this.oView.getParent().getParent();
            oHCL.setLayout(fioriLibrary.LayoutType.MidColumnFullScreen);
        },
        formatChartColor: function (rating) {
    if (rating > 3) {
        return "Good"; 
    } else if (rating === 3) {
        return "Critical"; 
    } else {
        return "Error"; 
    }
}
    });
});