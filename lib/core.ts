export type Transaction={id:string;name:string;category:string;amount:number;date:string;walletId?:string;classification?:'ordinary'|'capital';journalRef?:string};
export type Pocket={id:string;name:string;target:number;saved:number};
export type Budget={id:string;category:string;month:string;limit:number};
export type Obligation={id:string;name:string;kind:'debt'|'receivable';principal:number;due:string;origin?:{walletId:string;date:string};payments:{id:string;amount:number;date:string;walletId?:string;interest?:number}[]};
export type Asset={id:string;name:string;kind:'property'|'vehicle'|'gold'|'stocks'|'fund'|'bond'|'crypto'|'other';cost:number;value:number;date:string;purchase?:{walletId:string;date:string};sale?:{walletId:string;date:string;amount:number}};
export type Wallet={id:string;name:string;kind:'cash'|'bank'|'ewallet';opening:number};
export type Transfer={id:string;from:string;to:string;amount:number;date:string};
export type Ledger={wallets:Wallet[];transfers:Transfer[];transactions:Transaction[];pockets:Pocket[];budgets:Budget[];obligations:Obligation[];assets:Asset[]};
export const empty=():Ledger=>({wallets:[{id:'default',name:'Dompet utama',kind:'cash',opening:0}],transfers:[],transactions:[],pockets:[],budgets:[],obligations:[],assets:[]});
const validInt=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&Math.abs(v)<=1000000000000;
const str=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export function validate(v:unknown):Ledger {
 if(!v||typeof v!=='object') throw Error('Format data tidak valid.');
 const {transactions,pockets,budgets=[],obligations=[],assets=[],wallets=empty().wallets,transfers=[]}=v as Ledger;
 if(!Array.isArray(transactions)||!Array.isArray(pockets))throw Error('Format data tidak valid.');
 const ids=new Set<string>();
 for(const t of transactions){if(!t||!str(t.id,100)||ids.has(t.id)||!str(t.name,100)||!str(t.category,100)||!validInt(t.amount)||t.amount===0||typeof t.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||!Number.isFinite(Date.parse(t.date))||new Date(t.date).toISOString().slice(0,10)!==t.date)throw Error('Transaksi tidak valid.');ids.add(t.id)}
 ids.clear();for(const p of pockets){if(!p||!str(p.id,100)||ids.has(p.id)||!str(p.name,100)||!validInt(p.target)||p.target<=0||!validInt(p.saved)||p.saved<0||p.saved>p.target)throw Error('Kantong tidak valid.');ids.add(p.id)}
 if(!Array.isArray(budgets)||!Array.isArray(obligations)||!Array.isArray(assets))throw Error('Format modul tidak valid.');
 const unique=(items:{id:string}[])=>{const s=new Set<string>();for(const x of items){if(!x||!str(x.id,100)||s.has(x.id))throw Error('ID modul tidak valid.');s.add(x.id)}};
 const dateOk=(d:unknown):d is string=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 if(!Array.isArray(wallets)||!wallets.length||!Array.isArray(transfers))throw Error('Dompet tidak valid.');
 unique(wallets);unique(transfers);
 const walletIds=new Set(wallets.map(w=>w.id));
 for(const w of wallets){if(!str(w.name,100)||!['cash','bank','ewallet'].includes(w.kind)||!validInt(w.opening))throw Error('Dompet tidak valid.')}
 for(const t of transactions){if(!walletIds.has(t.walletId??'default')||(t.classification!==undefined&&!['ordinary','capital'].includes(t.classification)))throw Error('Referensi dompet atau jenis transaksi tidak valid.')}
 for(const t of transfers){if(!walletIds.has(t.from)||!walletIds.has(t.to)||t.from===t.to||!validInt(t.amount)||t.amount<=0||!dateOk(t.date))throw Error('Transfer tidak valid.')}
 unique(budgets);unique(obligations);unique(assets);
 const checkLink=(x:{walletId:string;date:string})=>{if(!x||!walletIds.has(x.walletId)||!dateOk(x.date))throw Error('Invalid journal reference.')};
 const keys=new Set<string>();
 for(const b of budgets){if(!str(b.category,100)||typeof b.month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(b.month)||!validInt(b.limit)||b.limit<=0)throw Error('Budget tidak valid.');const k=b.month+'|'+b.category.trim().toLowerCase();if(keys.has(k))throw Error('Budget kategori ini sudah ada pada bulan tersebut.');keys.add(k)}
 for(const o of obligations){if(!str(o.name,100)||!['debt','receivable'].includes(o.kind)||!validInt(o.principal)||o.principal<=0||!dateOk(o.due)||!Array.isArray(o.payments))throw Error('Utang/piutang tidak valid.');if(o.origin!==undefined)checkLink(o.origin);unique(o.payments);for(const p of o.payments){if(!validInt(p.amount)||p.amount<=0||!dateOk(p.date)||p.interest!==undefined&&(!validInt(p.interest)||p.interest<0)||p.walletId===undefined&&!!p.interest)throw Error('Pelunasan tidak valid.');if(p.walletId!==undefined)checkLink({walletId:p.walletId,date:p.date});if(o.origin&&p.date<o.origin.date)throw Error('Payment precedes loan.')}if(o.payments.reduce((s,p)=>s+p.amount,0)>o.principal)throw Error('Pembayaran melebihi sisa pokok.')}
 for(const a of assets){if(!str(a.name,100)||!['property','vehicle','gold','stocks','fund','bond','crypto','other'].includes(a.kind)||!validInt(a.cost)||a.cost<0||!validInt(a.value)||a.value<0||!dateOk(a.date))throw Error('Aset tidak valid.');if(a.purchase!==undefined){checkLink(a.purchase);if(a.cost<=0)throw Error('Purchase cost must be positive.')}if(a.sale!==undefined){checkLink(a.sale);if(!validInt(a.sale.amount)||a.sale.amount<0||a.purchase&&a.sale.date<a.purchase.date)throw Error('Invalid sale.')}}
 const expected=journalEntries({obligations,assets});const expectedMap=new Map(expected.map(t=>[t.id,t]));if(expectedMap.size!==expected.length)throw Error('Duplicate journal ID.');for(const t of transactions){if(t.journalRef!==undefined){const e=expectedMap.get(t.id);if(!e||t.journalRef!==e.journalRef||t.amount!==e.amount||t.walletId!==e.walletId||t.date!==e.date||t.classification!==e.classification||t.category!==e.category||t.name!==e.name)throw Error('Inconsistent journal.');expectedMap.delete(t.id)}else if(expectedMap.has(t.id))throw Error('Journal ID collision.')}if(expectedMap.size)throw Error('Incomplete journal.');
 return {wallets:wallets.map(({id,name,kind,opening})=>({id,name,kind,opening})),transfers:transfers.map(({id,from,to,amount,date})=>({id,from,to,amount,date})),budgets:budgets.map(({id,category,month,limit})=>({id,category:category.trim(),month,limit})),obligations:obligations.map(({id,name,kind,principal,due,origin,payments})=>({id,name,kind,principal,due,...(origin?{origin:{walletId:origin.walletId,date:origin.date}}:{}),payments:payments.map(({id,amount,date,walletId,interest})=>({id,amount,date,...(walletId!==undefined?{walletId}:{}),...(interest!==undefined?{interest}:{})}))})),assets:assets.map(({id,name,kind,cost,value,date,purchase,sale})=>({id,name,kind,cost,value,date,...(purchase?{purchase:{walletId:purchase.walletId,date:purchase.date}}:{}),...(sale?{sale:{walletId:sale.walletId,date:sale.date,amount:sale.amount}}:{})})),transactions:transactions.map(({id,name,category,amount,date,walletId,classification,journalRef})=>({id,name,category,amount,date,...(walletId===undefined?{}:{walletId}),...(classification===undefined?{}:{classification}),...(journalRef===undefined?{}:{journalRef})})),pockets:pockets.map(({id,name,target,saved})=>({id,name,target,saved}))}
}
export function totals(t:Transaction[]){const ordinary=t.filter(x=>x.classification!=='capital');const income=ordinary.reduce((a,x)=>a+Math.max(0,x.amount),0),expense=ordinary.reduce((a,x)=>a+Math.max(0,-x.amount),0);return {income,expense,balance:t.reduce((a,x)=>a+x.amount,0)}}
export const money=(n:number)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
export function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}

export function outstanding(o:Obligation){return o.principal-o.payments.reduce((s,p)=>s+p.amount,0)}
export function budgetUsed(b:Budget,transactions:Transaction[]){return transactions.filter(t=>t.date.startsWith(b.month+'-')&&t.category.trim().toLowerCase()===b.category.trim().toLowerCase()&&t.amount<0&&t.classification!=='capital').reduce((s,t)=>s-t.amount,0)}
export function wealth(l:Ledger){const cash=cashBalance(l),assets=l.assets.filter(a=>!a.sale).reduce((s,a)=>s+a.value,0),receivables=l.obligations.filter(o=>o.kind==='receivable').reduce((s,o)=>s+outstanding(o),0),debt=l.obligations.filter(o=>o.kind==='debt').reduce((s,o)=>s+outstanding(o),0);return {cash,assets,receivables,debt,net:cash+assets+receivables-debt}}

export function walletBalance(l:Ledger,id:string){return (l.wallets.find(w=>w.id===id)?.opening??0)+l.transactions.filter(t=>(t.walletId??'default')===id).reduce((s,t)=>s+t.amount,0)+l.transfers.reduce((s,t)=>s+(t.to===id?t.amount:0)-(t.from===id?t.amount:0),0)}
export function cashBalance(l:Ledger){return l.wallets.reduce((s,w)=>s+walletBalance(l,w.id),0)}

export function journalEntries(l:Pick<Ledger,'obligations'|'assets'>):Transaction[]{
 const entries:Transaction[]=[];
 const add=(ref:string,suffix:string,name:string,category:string,amount:number,walletId:string,date:string,classification:Transaction['classification'])=>{if(amount!==0)entries.push({id:'j:'+ref+':'+suffix,journalRef:ref,name:name.slice(0,100),category,amount,walletId,date,classification})};
 for(const o of l.obligations){const ref='ob:'+o.id,sign=o.kind==='debt'?1:-1;
 if(o.origin)add(ref,'origin','Loan principal: '+o.name,'Loan principal',sign*o.principal,o.origin.walletId,o.origin.date,'capital');
 for(const p of o.payments){if(p.walletId!==undefined){add(ref,'p:'+p.id,'Principal payment: '+o.name,'Loan principal',-sign*p.amount,p.walletId,p.date,'capital');add(ref,'i:'+p.id,'Interest: '+o.name,o.kind==='debt'?'Interest expense':'Interest income',-sign*(p.interest??0),p.walletId,p.date,'ordinary')}}}
 for(const a of l.assets){const ref='asset:'+a.id;if(a.purchase)add(ref,'buy','Asset purchase: '+a.name,'Asset movement',-a.cost,a.purchase.walletId,a.purchase.date,'capital');if(a.sale)add(ref,'sell','Asset sale: '+a.name,'Asset movement',a.sale.amount,a.sale.walletId,a.sale.date,'capital')}
 return entries;
}
export function syncJournal(l:Ledger):Ledger{return {...l,transactions:[...l.transactions.filter(t=>t.journalRef===undefined),...journalEntries(l)]}}
