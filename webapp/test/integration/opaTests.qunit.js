/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["employeesearch/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
