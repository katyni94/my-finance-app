import test from "node:test";import assert from "node:assert/strict";import {calculate,kopecks,sample} from "./ledger.mjs";
test("sample balances",()=>{const s=sample(),p=calculate(s.operations,s.quotes);assert.equal(p.cash,59800);assert.equal(p.total,151200);assert.equal(p.result,1200);});
test("no quote is not zero",()=>{const s=sample();assert.equal(calculate(s.operations,{}).total,null);});
test("reject oversell",()=>{const s=sample();assert.throws(()=>calculate([...s.operations,{id:4,date:"2026-01-03",kind:"SELL",ticker:"DEMO-A",quantity:3,amount:100,fee:0}],s.quotes));});
test("reject overspend",()=>{const s=sample();assert.throws(()=>calculate([...s.operations,{id:4,date:"2026-01-03",kind:"WITHDRAWAL",ticker:"",quantity:0,amount:60000,fee:0}],s.quotes));});
test("integer money",()=>{assert.equal(kopecks("1.01"),101);assert.throws(()=>kopecks("1.001"));});
test("dividends and sale",()=>{const s=sample();const p=calculate([...s.operations,{id:4,date:"2026-01-03",kind:"DIVIDEND",ticker:"DEMO-A",quantity:0,amount:500,fee:0},{id:5,date:"2026-01-04",kind:"SELL",ticker:"DEMO-A",quantity:1,amount:31000,fee:100}],s.quotes);assert.equal(p.dividends,500);assert.equal(p.total,151600);});
