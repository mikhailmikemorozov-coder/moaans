import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compareTrip, sampleTrip, tripBookingHref, readTripBooking, vnukovo } from "../src/lib/vnukovo.js";
import { leadData } from "../src/lib/booking.js";
import { sizes } from "../src/lib/prices.js";

test("Vnukovo compares parking to all four wheels on the car, including tyre fitting", () => {
  const { quote, comparison } = compareTrip(sampleTrip);
  assert.equal(quote.base, 14000);
  assert.equal(quote.tyre.price, 3500);
  assert.equal(quote.total, 17500);
  assert.deepEqual(comparison, { parking: 22400, trip: 17500, difference: -4900 });
  assert.equal(compareTrip({ ...sampleTrip, days: "10" }).comparison.difference, 1500);
  assert.equal(compareTrip({ ...sampleTrip, rate: "1250" }).comparison.difference, 0);
  assert.equal(compareTrip({ ...sampleTrip, rate: "0", travel: "0" }).comparison.difference, 17500);
});

test("a round trip changes the comparison only, never the price charged by BI Color", () => {
  const values = { ...sampleTrip, size: "R18", travel: "1200" };
  const { quote, comparison } = compareTrip(values);
  assert.equal(quote.total, 18800);
  assert.deepEqual(comparison, { parking: 22400, trip: 20000, difference: -2400 });
  const url = new URL(tripBookingHref(values.size, values.days), vnukovo.canonical);
  assert.equal(url.hash, "#contact");
  assert.equal(url.search, "?service=paint&offer=vnukovo&size=R18&days=14");
  const { promo, size } = readTripBooking(url.searchParams);
  assert.equal(size, values.size);
  const lead = leadData({ name: "Тест", phone: "", comment: "" }, { quote, promo, page: vnukovo.path });
  assert.match(lead.service, /18 800 ₽ · Акция «Стоянка во Внуково · 14 сут.»/);
  assert.ok(lead.service.endsWith(vnukovo.path));
  assert.doesNotMatch(lead.service, /1 200|20 000|22 400|2 400/);
  assert.ok(lead.service.length <= 200);
});

test("incomplete, negative or fractional costs and invalid durations never produce misleading savings", () => {
  for (const patch of [{days:""},{days:"0"},{days:"1.5"},{days:"-5"},{days:"1000"},{rate:""},{rate:"-1"},{rate:"1e8"},{travel:"-2"},{travel:"1.5"}]) {
    const { quote, comparison } = compareTrip({ ...sampleTrip, ...patch });
    assert.equal(comparison, null);
    assert.equal(quote.total, 17500);
  }
});

test("only allowlisted parameters can populate a parking request", () => {
  for (const size of sizes) {
    const url = new URL(tripBookingHref(size, "7"), vnukovo.canonical);
    assert.deepEqual(readTripBooking(url.searchParams), { size, promo: "Стоянка во Внуково · 7 сут." });
  }
  const generic = {size:null, promo:"Стоянка во Внуково"};
  assert.deepEqual(readTripBooking(new URL(tripBookingHref(), vnukovo.canonical).searchParams), generic);
  assert.deepEqual(readTripBooking(new URLSearchParams("service=paint&offer=vnukovo&size=R99&days=free")), generic);
  for (const url of ["service=paint","service=tyre&offer=vnukovo","offer=vnukovo","service=paint&offer=other"]) {
    assert.equal(readTripBooking(new URLSearchParams(url)), null);
  }
  assert.ok(readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8").includes("<loc>" + vnukovo.canonical + "</loc>"));
});
