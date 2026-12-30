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

async function pageFixture(t, key) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let now = 0;
  t.mock.method(performance, "now", () => now);
  const article = { top: 0, getBoundingClientRect() { return { top: this.top, height: 2000 }; } };
  globalThis.window = Object.assign(new EventTarget(), {
    innerHeight: 600, localStorage: { getItem: () => null, setItem() {} },
  });
  globalThis.document = Object.assign(new EventTarget(), {
    hidden: false, referrer: "https://ya.ru/", title: "Статья",
    createElement: () => ({}), head: { appendChild() {} }, querySelector: () => article,
  });
  const service = await import("../src/lib/analytics.js?" + key);
  let stop;
  t.after(() => { stop?.(); delete globalThis.window; delete globalThis.document; });
  return {
    service,
    go(route, navigation = 'PUSH') {
      stop?.();
      window.location = new URL(route, "https://bi-color.ru");
      stop = service.trackPage(navigation);
    },
    calls() { return (window.ym?.a ?? []).map(call => Array.from(call).slice(1)); },
    scroll(by) { article.top = -by; window.dispatchEvent(new Event("scroll")); },
    hide(hidden) { document.hidden = hidden; document.dispatchEvent(new Event("visibilitychange")); },
    tick(ms) { now += ms; t.mock.timers.tick(ms); },
  };
}

test("one hit on consent and each SPA route, no retroactive visit, no duplicate or hash view", async t => {
  const p = await pageFixture(t, "views");
  p.go("/blog");
  p.go("/blog/shchup-i-ego-dvoynik?utm_source=maps");
  p.tick(60_000);
  assert.deepEqual(p.calls(), []);
  p.service.chooseAnalytics(true);
  p.go("/blog/shchup-i-ego-dvoynik?utm_source=maps");
  p.go("/?service=lathe&quote=combined#prices");
  p.go("/#contact");
  const calls = p.calls();
  assert.deepEqual(calls.map(c => c[0]), ["init", "hit", "reachGoal", "hit"]);
  assert.equal(calls[0][1].defer, true);
  assert.equal(calls[1][2].referer, "https://ya.ru/");
  assert.equal(calls[3][2].referer, calls[1][1]);
  assert.deepEqual(calls[2], ["reachGoal", "blog_calc", { blog_calc: "shchup-i-ego-dvoynik" }]);
});

test("90% and 30 visible seconds in either order, one goal per view and no list or stale timers", async t => {
  const p = await pageFixture(t, "reads");
  p.service.chooseAnalytics(true);
  const goals = () => p.calls().filter(c => c[0] === "reachGoal");
  p.go("/blog/first?private=ignored");
  p.scroll(1200);
  p.tick(10_000);
  p.hide(true);
  p.tick(90_000);
  p.hide(false);
  p.tick(19_999);
  assert.deepEqual(goals(), []);
  p.tick(1);
  p.scroll(1300);
  assert.deepEqual(goals(), [["reachGoal", "blog_read", { blog_read: "first" }]]);
  p.scroll(0);
  p.go("/blog/second");
  p.tick(30_000);
  p.scroll(1199);
  assert.equal(goals().length, 1);
  p.scroll(1200);
  assert.equal(goals().length, 2);
  p.go("/blog/third");
  p.go("/blog/");
  p.tick(60_000);
  p.go("/#prices");
  assert.equal(goals().length, 2);
});

test("declined tracking, blocked counter and a jump to service never signal a calculator visit", async t => {
  const p = await pageFixture(t, "declined");
  p.service.chooseAnalytics(false);
  p.go("/blog/first");
  p.scroll(1300);
  p.tick(35_000);
  p.go("/#prices");
  assert.deepEqual(p.calls(), []);
  p.service.chooseAnalytics(true);
  p.go("/blog/second");
  p.go("/#prices", "POP");
  p.go("/blog/second");
  p.go("/pokraska-diskov-moskva");
  p.go("/#prices");
  assert.equal(p.calls().some(c => c[0] === "reachGoal"), false);
  window.ym = () => { throw Error("blocked"); };
  p.go("/blog/third");
  p.tick(30_000);
  p.go("/#prices");
});
