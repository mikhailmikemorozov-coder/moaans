import test from "node:test";
import assert from "node:assert/strict";
import { diskGroups, colors, sizes, paintQuote, minimum, standardColor, fixed, tyreCalc, tyreTable, caliperRows } from "../src/lib/prices.js";
import { bookingLink, servicePages, leadData } from "../src/lib/booking.js";
import { deliverLead, requestFor, contactGoal } from "../src/lib/lead.js";

const input = { name: " Тест ", phone: "+7 000 000 00 00", comment: " Нужен звонок ", service: "Шиномонтаж" };
const receipt = "a153ca29e8d32e4";
test("BI Color: all diameters, colours, quantities, both services and express", () => {
  const rates = {
    paint: [2750,2750,2750,2750,3500,3750,4000,4250,4750,4750],
    paintLathe: [5250,5250,5250,5250,5750,5750,6250,6750,7750,7750],
  };
  assert.deepEqual(sizes, Array.from({length:10}, (_,i) => "R" + (13+i)));
  assert.deepEqual(colors, ["Стандартный RAL", "Алюмохром", "Алюмохром светлый", "Тёмный графит", "Светлый графит", "Титан"]);
  for (const [key,values] of Object.entries(rates)) {
    for (const [i,size] of sizes.entries()) {
      for (let n=1; n<=4; n++) for (const color of colors) {
        const total = (values[i] + (color === standardColor ? 0 : 500)) * n;
        assert.equal(paintQuote(size,key,n,color).total, total);
        assert.equal(paintQuote(size,key,n,color,true).total, Math.round(total * 1.5));
      }
    }
  }
  assert.throws(() => paintQuote("R12","paint",4,standardColor), RangeError);
  assert.throws(() => paintQuote("R18","paint",5,standardColor), RangeError);
  assert.throws(() => paintQuote("R18","paint",1,"Графит"), RangeError);
});

test("cards and price list agree on the first size, units and sets", () => {
  assert.deepEqual(minimum, {paint:2750,paintLathe:5250,repair:1300,tyre:700});
  assert.deepEqual(diskGroups("repair").map(g=>g.price), [1300,1400,1600,2000,2100,2400,2700,3300,3800]);
  assert.equal(diskGroups("paint")[0].label, "R13–R16");
  assert.equal(diskGroups("paintLathe")[1].label, "R17–R18");
  assert.equal(fixed.custom,4000);
  assert.equal(fixed.curb,250);
  assert.deepEqual(caliperRows.filter(([name]) => /пара|четырёх/.test(name)).map(row=>row[1]), ["5 000 ₽","5 000 ₽","10 000 ₽"]);
  for (const category of ["cat1","cat3"]) {
    const calc = tyreCalc(category, "test");
    for (const [i,row] of tyreTable(category).entries()) {
      assert.equal(row[0],calc.sizes[i]);
      assert.equal(Number(row[5].replace(/\D/g,"")),calc.prices[i]*4);
    }
  }
});

test("only the eight service pages can prefill a booking", () => {
  assert.equal(Object.keys(servicePages).length,8);
  for (const [key,page] of Object.entries(servicePages)) assert.equal(bookingLink(page),"/?service="+key+"#contact");
  assert.equal(bookingLink("/bad"),"/#contact");
  assert.equal(leadData(input,{page:"?secret=abc"}).service, "Шиномонтаж · Главная");
});

test("the service field fits CRM and preserves the quote, promotion, source and comment", () => {
  const data=leadData(input,{quote:paintQuote("R18","paint",4,"Тёмный графит"),promo:"Бесплатный вывоз и доставка",page:servicePages.paint});
  assert.equal(data.name,"Тест");
  assert.equal(data.comment,"Нужен звонок");
  assert.equal(data.service,"Порошковая покраска дисков · R18 · 4 диска · Тёмный графит · 17 000 ₽ · Акция «Бесплатный вывоз и доставка» · /pokraska-diskov-moskva");
  assert.ok(data.service.length <= 200);
  const single=leadData(input,{quote:paintQuote("R18","paintLathe",1,"Титан")});
  assert.match(single.service,/Покраска \+ проточка · R18 · 1 диск · Титан · 6 250 ₽ · Калькулятор/);
  assert.equal(leadData(input,{quote:null}).service,"Шиномонтаж · Главная");
});

test("a retry keeps the same id unless the submitted data changes", () => {
  const first=requestFor(input);
  assert.match(first.id,/^[a-f0-9]{32}$/);
  assert.equal(requestFor({...input},first).id, first.id);
  assert.notEqual(requestFor({...input, comment:"changed"},first).id,first.id);
  assert.notEqual(requestFor(input).id, first.id);
});

test("no confirmation, goal or mail on a trap, failure or missing receipt", async () => {
  let calls=0;
  const record=()=>{calls++};
  for(const reply of [null,{}, {ok:true}, {ok:"true",receipt}, {ok:true,receipt:"bad"},{ok:false,error:"rate"}, {ok:false,error:"captcha"}, {ok:false,error:"network"}]) {
    const result=await deliverLead({data:input,send:async()=>reply,copy:record,onConfirmed:record});
    assert.equal(result.ok,false);
    assert.equal(result.error,reply?.error || "server");
  }
  const trap=await deliverLead({data:input,website:"filled",send:record,copy:record,onConfirmed:record});
  assert.equal(trap.ok,false);
  assert.equal(calls,0);
});

test("lost response, then one success even if analytics and mail fail",async()=>{
  let count=0, goals=0, copies=0;
  const requestId=requestFor(input).id;
  const options={data:input,requestId,send:async data=>{
    assert.equal(data.request_id,requestId);
    return ++count===1?{ok:false,error:"network"}:{ok:true,receipt};
  },onConfirmed:()=>{ goals++;throw Error("blocked"); },copy:async()=>{ copies++;throw Error("blocked"); }};
  assert.equal((await deliverLead(options)).ok,false);
  assert.deepEqual(await deliverLead(options),{ok:true,receipt});
  assert.deepEqual([count,goals,copies],[2,1,1]);
});
test("phone and messenger clicks never count as a saved lead",()=>{
  assert.equal(contactGoal("tel:+70000000000"),"phone_click");
  assert.equal(contactGoal("https://t.me/test"),"messenger_click");
  assert.equal(contactGoal("https://max.ru/u/test"),"messenger_click");
  assert.equal(contactGoal("https://bi-color.ru/tseny"),null);
});

test("Nissan R17, fitting and bringing assembled wheels use separate CRM tariffs", () => {
  const estimate = options => paintQuote("R17","paint",4,"Алюмохром",false,options);
  assert.equal(estimate({mode:"none"}).total, 16000);
  assert.equal(estimate({mode:"wheels"}).total, 18800);
  const quote = estimate({mode:"car"});
  assert.equal(quote.tyre.price, 3500);
  assert.equal(quote.total, 19500);
  assert.equal(estimate({mode:"car", frame:true}).total, 20600);
  assert.equal(estimate({mode:"wheels", frame:true}).total, 19200);
  assert.equal(estimate({mode:"none",frame:true,lowProfile:true}).total, 16000);
  assert.throws(() => estimate({mode:"unknown"}), RangeError);
  const lead = leadData(input, {quote, page:servicePages.paint});
  assert.match(lead.service, /На машине, шиномонтаж \+3 500 ₽ · 19 500 ₽ · \/pokraska-diskov-moskva$/);
});

test("low profile rounds once for the whole set, express applies to the subtotal", () => {
  const options = { mode:"car", lowProfile:true };
  const quote = paintQuote("R20","paint",4,standardColor,true,options);
  assert.equal(quote.tyre.surcharge,850);
  assert.equal(quote.tyre.price,5850);
  assert.equal(quote.total,34275);
  assert.equal(paintQuote("R20","paint",1,standardColor,false,options).tyre.surcharge,213);
  const missing = paintQuote("R14","paint",4,standardColor,false,{mode:"car",frame:true});
  assert.equal(missing.total,11000);
  assert.equal(missing.tyre.needsEstimate,true);
  assert.match(leadData(input,{quote:missing}).service,/шиномонтаж уточнить/);
  for (const mode of ["car","wheels"]) {
    const full = paintQuote("R22","paint",4,"Алюмохром светлый",true,{mode,frame:true,lowProfile:true});
    for (const page of Object.values(servicePages)) {
      const entry = leadData(input,{quote:full,page,promo:"Срочный заказ за 24 часа (+50%)"});
      assert.ok(entry.service.length <= 200, entry.service);
      assert.equal(entry.comment,input.comment.trim());
    }
  }
});
