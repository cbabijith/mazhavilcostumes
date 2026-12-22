/**
 * Offline layout checks for rendered A4 invoice pages.
 * @module scripts/test-invoice-pagination
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const { test } = require('node:test');
const React = require('react');
const { pdf } = require('@react-pdf/renderer');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../components/admin/orders/TallyInvoicePDF.tsx');
const compiled = new Module(filename, module);
compiled.paths = module.paths;
compiled._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true,
  },
}).outputText, filename);
const { TallyInvoicePDF } = compiled.exports;

/**
 * @param {object} node React PDF layout node
 * @returns {string} Visible text in document order
 * @throws When a stacked row overflows its container or overlaps another row
 */
function inspectLayout(node) {
  if (node.lines) return node.lines.map(line => line.string).join(' ');
  const children = node.children || [];
  if (node.style?.flexDirection !== 'row') {
    let bottom = 0;
    for (const { box } of children) {
      // Allow fractional point rounding during page splits.
      assert.ok(box.top >= bottom - 1, 'Overlapping invoice rows');
      bottom = box.top + box.height;
      assert.ok(bottom <= node.box.height + 1, 'Invoice row exceeds its container');
    }
  }
  return children.map(inspectLayout).join(' ');
}

for (const [count, fees, payments, terms] of [
  [1, 0, 0, 0], [21, 5, 0, 0], [24, 5, 0, 0], [125, 95, 80, 220],
]) {
  test(`Invoice with ${count} items, ${fees} fees and ${payments} payments`, async () => {
    const doc = TallyInvoicePDF({
      companyName: 'Mazhavil Dance Costumes', invoiceType: 'final',
      items: Array.from({ length: count }, (_, i) => ({
        sno: i + 1, name: `Costume-${i}`, quantity: 1, rate: 10,
        amount: 10, discountPerSet: 0, discountedRate: 10,
      })),
      itemTotals: { quantity: count, gross: count * 10, discount: 0, net: count * 10 },
      damageChargesBreakdown: Array.from({ length: fees }, (_, i) => ({
        productName: `Accessory-${i}`, charges: 100,
      })),
      paymentsList: Array.from({ length: payments }, (_, i) => ({
        id: String(i), payment_type: 'FINAL', payment_mode: 'Cash',
        amount: 1, created_at: '2026-01-01',
      })),
      totalAmount: 198825, totalPaid: payments, balanceDue: 198825 - payments,
      termsAndConditions: 'Custom condition.\n'.repeat(terms),
    });
    let pages;
    await pdf(React.cloneElement(doc, {
      onRender: result => { pages = result._INTERNAL__LAYOUT__DATA_.children; },
    })).toBlob();
    const text = pages.map(inspectLayout);
    assert.equal(pages.length === 1, count === 1);
    assert.ok(text.every(page => page.trim()), 'Blank invoice page');
    const all = text.join(' ');
    assert.equal(all.match(/Costume-\d+/g)?.length, count);
    assert.equal(all.match(/Damage Fee:/g)?.length || 0, fees);
    assert.equal(all.match(/Payment Collected/g)?.length || 0, payments);
    assert.equal(all.match(/Custom condition/g)?.length || 0, terms);
    assert.match(all, /Balance Due.*Indian Rupees.*Authorized Signatory/s);
    assert.equal(text.filter(page => page.includes('Indian Rupees') &&
      page.includes('Authorized Signatory')).length, 1);
  });
}
