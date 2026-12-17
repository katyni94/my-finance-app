export function parseDividends(data){const b=data?.dividends??Object.entries(data??{}).find(([k])=>k.toLowerCase()==="dividends")?.[1];if(!Array.isArray(b?.columns)||!Array.isArray(b?.data))throw Error("Некорректный ответ ИСС.");const cols=b.columns.map(c=>c.toLowerCase());for(const k of ["registryclosedate","value","currencyid"])if(!cols.includes(k))throw Error("Нет нужных полей ИСС.");return b.data.map(row=>Object.fromEntries(cols.map((c,i)=>[c,row[i]]))).filter(r=>typeof r.registryclosedate==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(r.registryclosedate)&&r.value!==null&&r.value!==""&&Number.isFinite(Number(r.value))&&Number(r.value)>=0).map(r=>({date:r.registryclosedate,value:Number(r.value),currency:String(r.currencyid||"").toUpperCase()})).sort((a,b)=>b.date.localeCompare(a.date));}
export function dividendSummary(rows,today,price){const start=new Date(today+"T00:00:00Z");start.setUTCFullYear(start.getUTCFullYear()-1);const cutoff=start.toISOString().slice(0,10),past=rows.filter(r=>r.date<=today),recent=past.filter(r=>r.date>cutoff),rub=r=>["RUB","SUR","RUR"].includes(r.currency),total=recent.length&&recent.every(rub)?recent.reduce((s,r)=>s+r.value,0):null;return {past,upcoming:rows.filter(r=>r.date>today),count:recent.length,total,yield:total!==null&&Number.isFinite(price)&&price>0?total/price*100:null};}
export function estimate(budget,price,lot,total,tax){if(![budget,price,lot,total,tax].every(Number.isFinite)||budget<0||price<=0||!Number.isInteger(lot)||lot<1||total<0||tax<0||tax>100)throw Error("Проверьте параметры расчёта.");const shares=Math.floor(budget/(price*lot)+1e-10)*lot,cost=shares*price,gross=shares*total;return {shares,cost,gross,net:gross*(1-tax/100),left:Math.max(0,budget-cost)};}
export function dividendUrl(ticker){if(!/^[A-Z0-9._-]{1,24}$/.test(ticker))throw Error("Некорректный тикер.");return "https://iss.moex.com/iss/securities/"+encodeURIComponent(ticker)+"/dividends.json?iss.meta=off";}
export function parseDividendResponse(payload,ticker,{imported=false}={}){
 const b=payload?.dividends??Object.entries(payload??{}).find(([k])=>k.toLowerCase()==="dividends")?.[1];
 if(!Array.isArray(b?.columns)||!Array.isArray(b?.data))throw Error("В ответе нет таблицы dividends (поля: "+Object.keys(payload??{}).slice(0,8).join(", ")+").");
 const idx=b.columns.findIndex(c=>String(c).toLowerCase()==="secid");
 if(b.data.length&&(imported&&idx<0||idx>=0&&b.data.some(row=>String(row[idx]).toUpperCase()!==ticker)))throw Error("Тикер в данных не совпадает с выбранной бумагой или не указан.");
 const rows=parseDividends(payload);
 if(b.data.length&&!rows.length)throw Error("Таблица получена, но нет корректных записей.");
 return rows;
}
export async function fetchDividends(ticker,signal){
 const url=dividendUrl(ticker);let errors=[];
 for(const suffix of ["&iss.only=dividends",""]){
  try{const r=await fetch(url+suffix,{signal,credentials:"omit",cache:"no-store"});
   if(!r.ok)throw Error("HTTP "+r.status);
   const raw=await r.text();let data;try{data=JSON.parse(raw);}catch{throw Error("Сервер вернул не JSON ("+(r.headers.get("content-type")||"тип неизвестен")+")");}
   return parseDividendResponse(data,ticker);
  }catch(e){if(signal?.aborted)throw e;errors.push(e.message);}
 }
 throw Error("ИСС: "+[...new Set(errors)].join(" / "));
}
const cacheKey=ticker=>"mio-dividends-v1:"+ticker;
export function saveDividendCache(storage,ticker,rows,source="ИСС",at=new Date().toISOString()){
 if(!rows.length)return false;
 try{storage.setItem(cacheKey(ticker),JSON.stringify({ticker,at,source,rows}));return true;}catch{return false;}
}
export function readDividendCache(storage,ticker){
 try{const c=JSON.parse(storage.getItem(cacheKey(ticker))||"null");
 if(c?.ticker!==ticker||!Number.isFinite(Date.parse(c.at))||!Array.isArray(c.rows)||!c.rows.length||!c.rows.every(r=>typeof r.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(r.value)&&r.value>=0&&typeof r.currency==="string"))return null;
 return c;}catch{return null;}
}
export function residentDividendTax(gross,other=0){if(![gross,other].every(x=>Number.isFinite(x)&&x>=0))throw Error("Проверьте сумму дивидендов.");const tax=x=>Math.min(x,2400000)*.13+Math.max(0,x-2400000)*.15;return tax(other+gross)-tax(other);}
