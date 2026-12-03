import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readdir, readFile} from 'node:fs/promises';
import {assets} from './assets.mjs';
import {scan} from '../scan.mjs';
import worker from '../dist/server/index.js';

const directories = ['dist', 'api', 'scripts'];
const files = ['server.mjs','scan.mjs'];
for (const directory of directories) {
  const entries = await readdir(new URL('../' + directory, import.meta.url), {recursive: true});
  files.push(...entries.filter(file => /\.(?:mjs|js)$/.test(file)).map(file => directory + '/' + file));
}
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], {encoding:'utf8'});
  assert.equal(result.status, 0, result.stderr);
}
for (const [route, {file, type}] of Object.entries(assets)) {
  const response = await worker.fetch(new Request('https://webworth.example' + route));
  assert.equal(response.status, 200, route);
  assert.equal(response.headers.get('content-type'), type, route);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL('../dist/' + file, import.meta.url)), route);
}
const archive = await worker.fetch(new Request('https://webworth.example/WebWorth.zip'));
assert.equal(Buffer.from(await archive.arrayBuffer()).readUInt32LE(0), 0x04034b50);
const cancelled = new AbortController();
cancelled.abort();
await assert.rejects(() => scan('https://example.com', (_, options) => {
  options.signal.throwIfAborted();
}, cancelled.signal), {name:'AbortError'});
console.log('JavaScript syntax, standalone Worker assets, ZIP and scanner cancellation passed.');
