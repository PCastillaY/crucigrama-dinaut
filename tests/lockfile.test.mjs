import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lock = JSON.parse(fs.readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const required = [
  ['lightningcss', 'lightningcss-linux-x64-gnu'],
  ['@tailwindcss/oxide', '@tailwindcss/oxide-linux-x64-gnu'],
  ['next', '@next/swc-linux-x64-gnu'],
];

for (const [parent, binary] of required) {
  test(`el lock incluye ${binary} para Vercel`, () => {
    const packageInfo = lock.packages[`node_modules/${parent}`];
    const native = lock.packages[`node_modules/${binary}`];
    assert.ok(native, `Falta ${binary}: regenerar el lock sin node_modules`);
    assert.equal(native.version, packageInfo.optionalDependencies[binary]);
    assert.ok(native.os.includes('linux'));
    assert.ok(native.cpu.includes('x64'));
    assert.ok(native.integrity);
  });
}
