/*global QUnit*/

sap.ui.define([
	"employeesearch/controller/Employeesearch.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Employeesearch Controller");

	QUnit.test("I should test the Employeesearch controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
