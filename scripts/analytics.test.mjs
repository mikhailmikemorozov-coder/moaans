import test from "node:test";
import assert from "node:assert/strict";

test("analytics require opt-in, survive reloads and do not start twice", async t => {
  const scripts = [];
  const items = new Map();
  globalThis.window = {localStorage:{
    getItem: key => items.get(key) ?? null,
    setItem: (key,value) => items.set(key,value),
  }};
  globalThis.document = {createElement: () => ({}),head:{appendChild: script => scripts.push(script)}};
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  const first = await import("../src/lib/analytics.js?first");
  assert.equal(first.readChoice(),null);
  first.startAnalytics();
  first.chooseAnalytics(false);
  const again = await import("../src/lib/analytics.js?again");
  assert.equal(again.readChoice(),false);
  again.startAnalytics();
  assert.equal(scripts.length,0);
  again.chooseAnalytics(true);
  again.startAnalytics();
  assert.equal(scripts.length,1);
  assert.equal(window.ym.a[0][1],"init");
  delete window.ym;
  const accepted = await import("../src/lib/analytics.js?accepted");
  accepted.startAnalytics();
  assert.equal(scripts.length,2);
  window.localStorage = {getItem(){throw Error()},setItem(){throw Error()}};
  assert.equal(accepted.readChoice(),null);
  accepted.chooseAnalytics(false);
  assert.equal(accepted.readChoice(),false);
});
