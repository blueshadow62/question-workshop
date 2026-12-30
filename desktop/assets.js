// Loads files from app/ either from the repository filesystem (dev) or from Node.js SEA embedded assets (.exe).
'use strict';

const fs = require('node:fs');
const path = require('node:path');

let sea = null;
try {
  sea = require('node:sea');
} catch (_) {
  sea = null;
}

const APP_ASSET_NAMES = [
  'Logic.gs',
  'Api.gs',
  'Seed.gs',
  'index.html',
  'style.css.html',
  'i18n.js.html',
  'app.js.html',
  'stages.js.html',
  'teacher.js.html',
  'practice.js.html'
];

function isSeaRuntime() {
  return Boolean(sea && typeof sea.isSea === 'function' && sea.isSea());
}

function readAppAsset(name) {
  if (isSeaRuntime()) {
    const key = 'app/' + name;
    const text = sea.getAsset(key, 'utf8');
    if (typeof text !== 'string') throw new Error('Missing SEA asset: ' + key);
    return text;
  }
  const filePath = path.join(__dirname, '..', 'app', name);
  return fs.readFileSync(filePath, 'utf8');
}

module.exports = {
  APP_ASSET_NAMES,
  isSeaRuntime,
  readAppAsset
};
