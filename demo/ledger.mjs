// All amounts are integer kopecks, quantities are whole shares.
export const kinds=["BUY","SELL","DIVIDEND","DEPOSIT","WITHDRAWAL"];
export function kopecks(s){const v=String(s).trim();if(!/^\d{1,9}(\.\d{1,2})?$/.test(v))throw Error("Введите сумму с точностью до копеек.");const [a,b=""]=v.split(".");return Number(a)*100+Number(b.padEnd(2,"0"));}
export function calculate(operations,quotes={}){
 let cash=0,dividends=0,contributions=0,realized=0,fees=0;const holdings=new Map();
 for(const op of [...operations].sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id)){
 const {kind,ticker,quantity,amount,fee}=op;
 if(!kinds.includes(kind)||!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(fee)||fee<0)throw Error("Некорректная операция.");
 if(["BUY","SELL","DIVIDEND"].includes(kind)&&!ticker)throw Error("Укажите тикер.");
 if(["BUY","SELL"].includes(kind)&&(!Number.isSafeInteger(quantity)||quantity<=0))throw Error("Укажите целое количество бумаг.");
 fees+=fee;
 if(kind==="DEPOSIT"){cash+=amount-fee;contributions+=amount;}
 if(kind==="WITHDRAWAL"){cash-=amount+fee;contributions-=amount;}
 if(kind==="DIVIDEND"){cash+=amount-fee;dividends+=amount-fee;}
 if(kind==="BUY"||kind==="SELL"){const h=holdings.get(ticker)||{quantity:0,cost:0};if(kind==="BUY"){h.quantity+=quantity;h.cost+=amount+fee;cash-=amount+fee;}else{if(quantity>h.quantity)throw Error("Недостаточно бумаг для продажи.");const cost=quantity===h.quantity?h.cost:Number((BigInt(h.cost)*BigInt(quantity)+BigInt(Math.floor(h.quantity/2)))/BigInt(h.quantity));h.cost-=cost;h.quantity-=quantity;cash+=amount-fee;realized+=amount-fee-cost;}holdings.set(ticker,h);}
 if(cash<0)throw Error("Недостаточно средств на дату операции.");
 }
 let market=0,complete=true;const positions=[];
 for(const [ticker,h] of holdings){if(!h.quantity)continue;const quote=Object.hasOwn(quotes,ticker)?quotes[ticker]:null;const value=Number.isSafeInteger(quote)&&quote>=0?quote*h.quantity:null;if(value===null)complete=false;else market+=value;positions.push({ticker,quantity:h.quantity,quote,value,cost:h.cost,average:h.cost/h.quantity,unrealized:value===null?null:value-h.cost});}
 const total=complete?cash+market:null;
 return {cash,dividends,contributions,positions,total,realized,fees,result:total===null?null:total-contributions};
}
export function sample(){return {operations:[{id:1,date:"2026-01-01",kind:"DEPOSIT",ticker:"",quantity:0,amount:150000,fee:0},{id:2,date:"2026-01-02",kind:"BUY",ticker:"DEMO-A",quantity:2,amount:60000,fee:100},{id:3,date:"2026-01-02",kind:"BUY",ticker:"DEMO-B",quantity:3,amount:30000,fee:100}],quotes:{"DEMO-A":31000,"DEMO-B":9800}};}

export function validateBackup(data){
 if(!data||!Array.isArray(data.operations)||data.operations.length>10000||!data.quotes||typeof data.quotes!=="object"||Array.isArray(data.quotes))throw Error("Неверный формат резервной копии.");
 const ids=new Set(),tickerOK=t=>typeof t==="string"&&/^[A-Z0-9._-]{1,24}$/.test(t);
 const operations=data.operations.map(o=>{
 if(!o||!Number.isSafeInteger(o.id)||o.id<1||ids.has(o.id)||typeof o.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||!Number.isFinite(Date.parse(o.date))||new Date(o.date).toISOString().slice(0,10)!==o.date||!kinds.includes(o.kind))throw Error("Некорректная запись в копии.");
 ids.add(o.id);
 const trade=["BUY","SELL"].includes(o.kind),asset=trade||o.kind==="DIVIDEND";
 if((asset&&!tickerOK(o.ticker))||(!asset&&o.ticker!=="")||(trade?(!Number.isSafeInteger(o.quantity)||o.quantity<1||o.quantity>100000000):o.quantity!==0)||!Number.isSafeInteger(o.amount)||o.amount<1||o.amount>99999999999||!Number.isSafeInteger(o.fee)||o.fee<0||o.fee>99999999999)throw Error("Некорректные данные операции.");
 return {id:o.id,date:o.date,kind:o.kind,ticker:o.ticker,quantity:o.quantity,amount:o.amount,fee:o.fee};
 });
 const quotes=Object.fromEntries(Object.entries(data.quotes).map(([k,v])=>{if(!tickerOK(k)||!Number.isSafeInteger(v)||v<0||v>99999999999)throw Error("Некорректная цена.");return [k,v];}));
 calculate(operations,quotes);return {operations,quotes};
}
