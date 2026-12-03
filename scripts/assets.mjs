import {readdir} from 'node:fs/promises';

const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png'
};

export const assets = Object.assign(Object.create(null), {'/': {file: 'index.html', type: types.html}});
for (const path of ['', 'assets/']) {
  const directory = new URL('../dist/' + path, import.meta.url);
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const type = types[entry.name.split('.').at(-1)];
    if (entry.isFile() && type) assets['/' + path + entry.name] = {file: path + entry.name, type};
  }
}
