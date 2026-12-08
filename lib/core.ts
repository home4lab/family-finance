export type Transaction={id:string;name:string;category:string;amount:number;date:string};
export type Pocket={id:string;name:string;target:number;saved:number};
export type Ledger={transactions:Transaction[];pockets:Pocket[]};
export const empty=():Ledger=>({transactions:[],pockets:[]});
const validInt=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&Math.abs(v)<=1000000000000;
const str=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export function validate(v:unknown):Ledger {
 if(!v||typeof v!=='object') throw Error('Format data tidak valid.');
 const {transactions,pockets}=v as Ledger;
 if(!Array.isArray(transactions)||!Array.isArray(pockets))throw Error('Format data tidak valid.');
 const ids=new Set<string>();
 for(const t of transactions){if(!t||!str(t.id,100)||ids.has(t.id)||!str(t.name,100)||!str(t.category,100)||!validInt(t.amount)||t.amount===0||typeof t.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||!Number.isFinite(Date.parse(t.date))||new Date(t.date).toISOString().slice(0,10)!==t.date)throw Error('Transaksi tidak valid.');ids.add(t.id)}
 ids.clear();for(const p of pockets){if(!p||!str(p.id,100)||ids.has(p.id)||!str(p.name,100)||!validInt(p.target)||p.target<=0||!validInt(p.saved)||p.saved<0||p.saved>p.target)throw Error('Kantong tidak valid.');ids.add(p.id)}
 return {transactions:transactions.map(({id,name,category,amount,date})=>({id,name,category,amount,date})),pockets:pockets.map(({id,name,target,saved})=>({id,name,target,saved}))}
}
export function totals(t:Transaction[]){const income=t.reduce((a,x)=>a+Math.max(0,x.amount),0),expense=t.reduce((a,x)=>a+Math.max(0,-x.amount),0);return {income,expense,balance:income-expense}}
export const money=(n:number)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
export function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
