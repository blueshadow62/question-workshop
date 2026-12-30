// Loads app/Logic.gs, app/Api.gs, and app/Seed.gs unmodified inside a VM context,
// sharing a single source of truth with the Google Apps Script codebase.
'use strict';

const vm = require('node:vm');
const { readAppAsset } = require('./assets');

function loadCoreContext() {
  const ctx = vm.createContext({
    Math,
    Date,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error
  });
  for (const file of ['Logic.gs', 'Api.gs', 'Seed.gs']) {
    const code = readAppAsset(file);
    vm.runInContext(code, ctx, { filename: 'app/' + file });
  }
  return ctx;
}

function createEngine(store, customCtx) {
  const ctx = customCtx || loadCoreContext();
  if (store && typeof store.seedPractice === 'function') {
    store.seedPractice(ctx.SEED_);
  }

  function safeRun(fn) {
    try {
      return fn();
    } catch (err) {
      // Never log student content, join codes, or teacher keys.
      console.error('[engine] internal error:', err && err.name ? err.name : 'Error');
      return { error: 'err.server' };
    }
  }

  return {
    seed: ctx.SEED_,
    safeCell(v) {
      return ctx.safeCell_(v);
    },
    getTeacherKey() {
      return store.prop('TEACHER_KEY') || '';
    },
    createSession(key, params) {
      return safeRun(() => ctx.apiCreateSession_(store, key, params, Date.now(), Math.random));
    },
    setStage(key, stage, extra) {
      return safeRun(() => ctx.apiSetStage_(store, key, stage, extra, Date.now()));
    },
    joinGroup(code, name) {
      return safeRun(() => ctx.apiJoinGroup_(store, code, name, Date.now()));
    },
    getState(code, name, key) {
      return safeRun(() => ctx.apiGetState_(store, code, name, key, Date.now()));
    },
    addQuestion(code, name, text, fromNo) {
      return safeRun(() => ctx.apiAddQuestion_(store, code, name, text, fromNo, Date.now()));
    },
    saveGroupWork(code, name, patch) {
      return safeRun(() => ctx.apiSaveGroupWork_(store, code, name, patch));
    },
    getPracticeSet(lang, game) {
      return safeRun(() => ctx.apiGetPracticeSet_(store, lang, game, Math.random));
    },
    savePracticeResult(result) {
      return safeRun(() => ctx.apiSavePracticeResult_(store, result, Date.now()));
    }
  };
}

module.exports = {
  loadCoreContext,
  createEngine
};
