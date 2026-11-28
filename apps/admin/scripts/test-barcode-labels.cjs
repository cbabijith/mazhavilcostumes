/** Offline regression checks for the Admin barcode print entry points. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../lib/barcode.ts');
const compiled = new Module(filename, module);
compiled.paths = module.paths;
compiled._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText, filename);
const { bulkPrintBarcodes, bulkPrintBarcodesSingleSheet } = compiled.exports;

function mockPrintDocument() {
  const labels = [];
  const frames = [];
  global.document = {
    body: { appendChild: frame => frames.push(frame) },
    createElement(tag) {
      if (tag === 'iframe') {
        return { style: {}, contentDocument: { open() {}, write() {}, close() {} } };
      }
      const canvas = { toDataURL: () => 'data:image/png;base64,' };
      const context = {
        save() {}, clearRect() {}, translate() {}, fillRect() {}, restore() {}, fillText() {},
        measureText: text => ({ width: text.length * 7 }),
        drawImage(source, x, y, width, height) {
          labels.push({ canvas, source, x, y, width, height });
        },
      };
      canvas.getContext = () => context;
      return canvas;
    },
  };
  return { labels, frames };
}

const product = { barcode: 'COSTUME-ABCDEFGH', name: 'Costume' };
const printThermal = products =>
  bulkPrintBarcodesSingleSheet(products, { labelWidth_mm: 32, labelHeight_mm: 20 });
const printA4 = products => bulkPrintBarcodes(products, 'costume-label');

test('32 × 20 mm thermal and A4 labels preserve both Code 128 quiet zones', async () => {
  for (const print of [printThermal, printA4]) {
    const { labels, frames } = mockPrintDocument();
    await print([product]);
    assert.equal(frames.length, 1);
    assert.equal(labels.length, 1);
    const { canvas, source, x, y, width, height } = labels[0];
    const moduleWidth = width / source.width;
    assert.equal(moduleWidth, 3); // One 203-DPI printer dot at 3× supersampling.
    assert.ok(x >= 10 * moduleWidth);
    assert.ok(canvas.width - x - width >= 10 * moduleWidth);
    assert.ok(y + height < canvas.height);
  }
});

test('a label that cannot fit stops the whole batch before the print dialog', async () => {
  for (const print of [printThermal, printA4]) {
    const { frames } = mockPrintDocument();
    await assert.rejects(print([product, {
      barcode: 'A'.repeat(50),
      name: 'Oversized costume',
    }]), /Oversized costume.*too wide/);
    assert.equal(frames.length, 0);
  }
});
