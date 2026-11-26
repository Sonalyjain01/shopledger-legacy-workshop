'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');
var reports = require('../lib/reports');

function makeOrder(overrides) {
  return Object.assign({
    id: 42,
    date: '26/11/2026',
    customer: 'In-memory customer',
    paymentMode: 'cash',
    status: 'completed',
    items: [{ id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 100, qty: 1 }],
    coupon: '',
    subtotal: 100,
    discount: 0,
    tax: 5,
    total: 105
  }, overrides || {});
}

test('invoice uses the same HSN GST slab as order pricing', function () {
  var order = makeOrder();
  var billed = pricing.computeTotals(order.items, order.coupon);
  var printed = invoice.computeInvoiceFigures(order);

  assert.equal(billed.tax, 5);
  assert.equal(billed.cgst, 2.5);
  assert.equal(billed.sgst, 2.5);
  assert.equal(billed.total, 105);
  assert.equal(printed.rows[0].gstPercent, 5);
  assert.equal(printed.tax, 5);
  assert.equal(printed.cgst, 2.5);
  assert.equal(printed.sgst, 2.5);
  assert.equal(printed.total, 105);
});

test('CURRENT BEHAVIOUR: invoice percentage coupon discounts subtotal plus invoice tax without the configured cap', function () {
  var order = makeOrder({
    items: [{ id: 2, name: 'Tea', hsn: '0902', price: 2000, qty: 1 }],
    coupon: 'SAVE10',
    subtotal: 2000,
    discount: 150,
    tax: 333,
    total: 2183
  });
  var billed = pricing.computeTotals(order.items, order.coupon);
  var printed = invoice.computeInvoiceFigures(order);

  assert.equal(billed.discount, 150);
  assert.equal(billed.tax, 333);
  assert.equal(billed.total, 2183);
  assert.equal(printed.discount, 236);
  assert.equal(printed.tax, 360);
  assert.equal(printed.total, 2124);
});

test('reconciliation reports no mismatch when invoice GST and ledger GST agree', function () {
  var order = makeOrder();
  var result = reports.getGstReconciliation({
    orders: [order],
    products: [],
    customers: [],
    settlements: []
  });

  assert.equal(result.totalChecked, 1);
  assert.equal(result.mismatchCount, 0);
  assert.equal(result.rows[0].ledgerTax, 5);
  assert.equal(result.rows[0].invoiceTax, 5);
  assert.equal(result.rows[0].delta, 0);
  assert.equal(result.rows[0].matched, true);
});

test('invoice omits reconciliation warning when invoice figures match billed total', function () {
  var html = invoice.render(makeOrder());

  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});
