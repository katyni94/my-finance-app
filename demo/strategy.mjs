export function payment(debt,rate,months){const r=rate/1200;return r===0?debt/months:debt*r/(-Math.expm1(-months*Math.log1p(r)));}
export function compare(x){
 const {debt,rate,months,capital,horizon,deposit,stock,prepay,save,mode}=x;
 const valid=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 if(!valid(debt,1,1e9)||!valid(rate,0,100)||!Number.isInteger(months)||!valid(months,1,600)||!valid(capital,0,1e9)||!Number.isInteger(horizon)||!valid(horizon,1,600)||!valid(deposit,0,100)||!valid(stock,-99,100)||!valid(prepay,0,100)||!valid(save,0,100)||prepay+save>100||!["term","payment"].includes(mode))throw Error("Проверьте параметры: доли ипотеки и вклада в сумме не больше 100%.");
 const base=payment(debt,rate,months), dr=Math.pow(1+deposit/100,1/12),sr=Math.pow(1+stock/100,1/12);
 function simulate(name,p,d){const early=Math.min(debt,capital*p), extra=capital*p-early;let balance=debt-early,bank=capital*d+extra,shares=capital*(1-p-d),interest=0,paid=0,closed=balance<=1e-7?0:null;
 const pay=mode==="payment"?payment(balance,rate,months):base;
 for(let m=1;m<=Math.max(horizon,months);m++){const i=balance*rate/1200, actual=Math.min(balance+i,pay);balance=Math.max(0,balance+i-actual);if(balance<1e-6)balance=0;if(closed===null&&balance===0)closed=m;
 if(m<=horizon){interest+=i;paid+=actual;bank=bank*dr+Math.max(0,base-actual);shares*=sr;}
 if(m===horizon){var result={name,early,payment:pay,interest,paid,bank,shares,balance,net:bank+shares-balance};}}
 return {...result,closed};}
 const scenarios=[simulate("Досрочное погашение",1,0),simulate("Вклад",0,1),simulate("Акции",0,0),simulate("Комбинация",prepay/100,save/100)];
 return {base,scenarios};
}