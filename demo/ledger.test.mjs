import test from "node:test";import assert from "node:assert/strict";import {calculate,kopecks,sample,validateBackup} from "./ledger.mjs";
test("sample balances",()=>{const s=sample(),p=calculate(s.operations,s.quotes);assert.equal(p.cash,59800);assert.equal(p.total,151200);assert.equal(p.result,1200);});
test("no quote is not zero",()=>{const s=sample();assert.equal(calculate(s.operations,{}).total,null);});
test("reject oversell",()=>{const s=sample();assert.throws(()=>calculate([...s.operations,{id:4,date:"2026-01-03",kind:"SELL",ticker:"DEMO-A",quantity:3,amount:100,fee:0}],s.quotes));});
test("reject overspend",()=>{const s=sample();assert.throws(()=>calculate([...s.operations,{id:4,date:"2026-01-03",kind:"WITHDRAWAL",ticker:"",quantity:0,amount:60000,fee:0}],s.quotes));});
test("integer money",()=>{assert.equal(kopecks("1.01"),101);assert.throws(()=>kopecks("1.001"));});
test("dividends and sale",()=>{const s=sample();const p=calculate([...s.operations,{id:4,date:"2026-01-03",kind:"DIVIDEND",ticker:"DEMO-A",quantity:0,amount:500,fee:0},{id:5,date:"2026-01-04",kind:"SELL",ticker:"DEMO-A",quantity:1,amount:31000,fee:100}],s.quotes);assert.equal(p.dividends,500);assert.equal(p.total,151600);});

test("average cost and realized result",()=>{const s=sample();const p=calculate([...s.operations,{id:4,date:"2026-01-03",kind:"SELL",ticker:"DEMO-A",quantity:1,amount:31000,fee:100}],s.quotes);assert.equal(p.realized,850);assert.equal(p.fees,300);assert.equal(p.positions.find(x=>x.ticker==="DEMO-A").cost,30050);assert.equal(p.positions.find(x=>x.ticker==="DEMO-A").unrealized,950);});
test("backup roundtrip",()=>{assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(sample()))),sample());});
test("invalid backup rejected",()=>{const s=sample();s.operations.push({...s.operations[0]});assert.throws(()=>validateBackup(s));});
test("cannot remove initial funding",()=>{const s=sample();assert.throws(()=>validateBackup({...s,operations:s.operations.slice(1)}));});

import {parseMarket} from "./market.mjs";
test("market data joins by ticker and never substitutes previous price",()=>{const r=parseMarket({securities:{columns:["SECID","BOARDID","SHORTNAME","LOTSIZE","PREVPRICE"],data:[["AAA","TQBR","Test",10,90],["BBB","TQBR","Other",1,100]]},marketdata:{columns:["SECID","LAST","SYSTIME"],data:[["BBB",110,"2026-01-01 10:00:00"],["AAA",null,null]]}});assert.equal(r[0].price,null);assert.equal(r[0].previous,90);assert.equal(r[1].price,110);});

import {parseHistory,summarize} from "./history.mjs";
test("history statistics and missing prices",()=>{const p=parseHistory({history:{columns:["TRADEDATE","CLOSE","LOW","HIGH","VOLUME"],data:[["2026-01-01",100,95,105,20],["2026-01-02",110,100,115,30],["2026-01-03",null,null,null,null]]}});assert.equal(p.length,2);const s=summarize(p);assert.ok(Math.abs(s.change-10)<1e-8);assert.equal(s.low,95);assert.equal(s.high,115);assert.equal(s.volume,50);assert.equal(s.volatility,null);});
test("no history is not zero return",()=>assert.equal(summarize([]),null));

import {compare,payment} from "./strategy.mjs";
const mortgage={debt:120000,rate:0,months:12,capital:60000,horizon:12,deposit:0,stock:0,prepay:50,save:25,mode:"term"};
test("equal cash flows at zero rates",()=>{const r=compare(mortgage);assert.equal(r.base,10000);for(const s of r.scenarios){assert.equal(s.net,60000);assert.equal(s.balance,0);}assert.equal(r.scenarios[0].closed,6);});
test("lower payment preserves cash budget",()=>{const r=compare({...mortgage,mode:"payment"});assert.equal(r.scenarios[0].payment,5000);assert.equal(r.scenarios[0].bank,60000);});
test("invalid split",()=>assert.throws(()=>compare({...mortgage,prepay:80,save:30})));
test("positive interest reduced by prepayment",()=>{const r=compare({...mortgage,rate:10});assert.ok(r.scenarios[0].interest<r.scenarios[1].interest);});

import {parseDividends,dividendSummary,estimate} from "./dividends.mjs";
test("dividend records separate future from historical",()=>{const r=parseDividends({dividends:{columns:["registryclosedate","value","currencyid"],data:[["2025-06-01",10,"RUB"],["2026-02-01",20,"RUB"],["2027-01-01",30,"RUB"]]}});const s=dividendSummary(r,"2026-12-15",200);assert.equal(s.total,20);assert.equal(s.yield,10);assert.equal(s.upcoming.length,1);});
test("lot and net hypothetical dividends",()=>{const s=estimate(1050,100,10,5,13);assert.equal(s.shares,10);assert.equal(s.left,50);assert.equal(s.net,43.5);});
test("unknown dividend data not zero yield",()=>assert.equal(dividendSummary([],"2026-12-15",200).yield,null));

import {residentDividendTax} from "./dividends.mjs";
test("resident dividend tax threshold",()=>{assert.equal(residentDividendTax(100),13);assert.equal(residentDividendTax(200000,2300000),28000);});
test("numeric string dividend",()=>{assert.equal(parseDividends({dividends:{columns:["registryclosedate","value","currencyid"],data:[["2026-01-01","12.5","RUB"]]}})[0].value,12.5);});
import {parseDividendResponse,saveDividendCache,readDividendCache,fetchDividends} from "./dividends.mjs";
const dividendResponse={dividends:{columns:["secid","registryclosedate","value","currencyid"],data:[["AAA","2026-03-01",10,"RUB"]]}};
test("import validates selected ticker",()=>{assert.equal(parseDividendResponse(dividendResponse,"AAA",{imported:true})[0].value,10);assert.throws(()=>parseDividendResponse(dividendResponse,"BBB",{imported:true}),/Тикер/);assert.throws(()=>parseDividendResponse({}, "AAA"),/таблицы/);});
test("local cache stays separated by ticker and rejects corrupt data",()=>{const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};const rows=parseDividendResponse(dividendResponse,"AAA");assert.equal(saveDividendCache(storage,"AAA",rows,"ИСС","2026-12-17T00:00:00Z"),true);assert.deepEqual(readDividendCache(storage,"AAA").rows,rows);assert.equal(readDividendCache(storage,"BBB"),null);assert.equal(saveDividendCache(storage,"AAA",[]),false);assert.equal(readDividendCache(storage,"AAA").rows.length,1);m.set("mio-dividends-v1:AAA","broken");assert.equal(readDividendCache(storage,"AAA"),null);});
test("non-JSON response reports diagnostic",async()=>{const old=globalThis.fetch;try{globalThis.fetch=async()=>new Response("<html>error</html>",{headers:{"content-type":"text/html"}});await assert.rejects(fetchDividends("AAA"),/не JSON/);}finally{globalThis.fetch=old;}});
test("fallback request and valid data",async()=>{const old=globalThis.fetch;let n=0;try{globalThis.fetch=async()=>new Response(JSON.stringify(++n===1?{}:dividendResponse));const rows=await fetchDividends("AAA");assert.equal(rows.length,1);assert.equal(n,2);}finally{globalThis.fetch=old;}});
