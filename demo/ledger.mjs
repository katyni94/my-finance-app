// All amounts are integer kopecks, quantities are whole shares.
export const kinds=["BUY","SELL","DIVIDEND","DEPOSIT","WITHDRAWAL"];
export function kopecks(s){const v=String(s).trim();if(!/^\d{1,9}(\.\d{1,2})?$/.test(v))throw Error("Введите сумму с точностью до копеек.");const [a,b=""]=v.split(".");return Number(a)*100+Number(b.padEnd(2,"0"));}
export function calculate(operations,quotes={}){
 let cash=0,dividends=0,contributions=0;const holdings=new Map();
 for(const op of [...operations].sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id)){
 const {kind,ticker,quantity,amount,fee}=op;
 if(!kinds.includes(kind)||!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(fee)||fee<0)throw Error("Некорректная операция.");
 if(["BUY","SELL","DIVIDEND"].includes(kind)&&!ticker)throw Error("Укажите тикер.");
 if(["BUY","SELL"].includes(kind)&&(!Number.isSafeInteger(quantity)||quantity<=0))throw Error("Укажите целое количество бумаг.");
 if(kind==="DEPOSIT"){cash+=amount-fee;contributions+=amount;}
 if(kind==="WITHDRAWAL"){cash-=amount+fee;contributions-=amount;}
 if(kind==="DIVIDEND"){cash+=amount-fee;dividends+=amount-fee;}
 if(kind==="BUY"||kind==="SELL"){const h=holdings.get(ticker)||{quantity:0};if(kind==="BUY"){h.quantity+=quantity;cash-=amount+fee;}else{if(quantity>h.quantity)throw Error("Недостаточно бумаг для продажи.");h.quantity-=quantity;cash+=amount-fee;}holdings.set(ticker,h);}
 if(cash<0)throw Error("Недостаточно средств на дату операции.");
 }
 let market=0,complete=true;const positions=[];
 for(const [ticker,h] of holdings){if(!h.quantity)continue;const quote=Object.hasOwn(quotes,ticker)?quotes[ticker]:null;const value=Number.isSafeInteger(quote)&&quote>=0?quote*h.quantity:null;if(value===null)complete=false;else market+=value;positions.push({ticker,quantity:h.quantity,quote,value});}
 const total=complete?cash+market:null;
 return {cash,dividends,contributions,positions,total,result:total===null?null:total-contributions};
}
export function sample(){return {operations:[{id:1,date:"2026-01-01",kind:"DEPOSIT",ticker:"",quantity:0,amount:150000,fee:0},{id:2,date:"2026-01-02",kind:"BUY",ticker:"DEMO-A",quantity:2,amount:60000,fee:100},{id:3,date:"2026-01-02",kind:"BUY",ticker:"DEMO-B",quantity:3,amount:30000,fee:100}],quotes:{"DEMO-A":31000,"DEMO-B":9800}};}
