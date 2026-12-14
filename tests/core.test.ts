import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,validate,totals,budgetUsed,outstanding,wealth,walletBalance,cashBalance,syncJournal} from '../lib/core.ts';
const t={id:'1',name:'Gaji',category:'Pendapatan',amount:100000,date:'2026-12-09'};
test('empty ledger',()=>assert.deepEqual(totals(empty().transactions),{income:0,expense:0,balance:0}));
test('ledger totals',()=>assert.deepEqual(totals([t,{...t,id:'2',amount:-15000}]),{income:100000,expense:15000,balance:85000}));
test('valid backup',()=>assert.deepEqual(validate({transactions:[t],pockets:[]}),{...empty(),transactions:[t]}));
test('duplicate ID rejected',()=>assert.throws(()=>validate({transactions:[t,t],pockets:[]})));
test('invalid calendar date rejected',()=>assert.throws(()=>validate({transactions:[{...t,date:'2026-02-30'}],pockets:[]})));
test('fractional rupiah rejected',()=>assert.throws(()=>validate({transactions:[{...t,amount:1.5}],pockets:[]})));
test('invalid pocket rejected',()=>assert.throws(()=>validate({transactions:[],pockets:[{id:'p',name:'Goal',target:100,saved:101}]})));

test('legacy backup migrates with empty modules',()=>assert.deepEqual(validate({transactions:[],pockets:[]}),empty()));
test('budget matches month and normalized category only',()=>assert.equal(budgetUsed({id:'b',category:'Makan',month:'2026-12',limit:100},[{...t,amount:-40,category:' makan '},{...t,amount:-20,category:'Makan',date:'2026-11-01'},{...t,amount:10,category:'Makan'}]),40));
test('duplicate monthly category budget rejected',()=>assert.throws(()=>validate({...empty(),budgets:[{id:'1',category:'Makan',month:'2026-12',limit:100},{id:'2',category:'makan',month:'2026-12',limit:200}]})));
const debt={id:'d',name:'Loan',kind:'debt' as const,principal:100,due:'2026-12-31',payments:[{id:'p',amount:20,date:'2026-12-09'}]};
test('outstanding principal',()=>assert.equal(outstanding(debt),80));
test('overpayment rejected',()=>assert.throws(()=>validate({...empty(),obligations:[{...debt,payments:[{id:'p',amount:101,date:'2026-12-09'}]}]})));
test('net worth excludes savings pockets to avoid duplication',()=>assert.equal(wealth({...empty(),transactions:[{...t,amount:500}],pockets:[{id:'p',name:'Goal',saved:200,target:300}],assets:[{id:'a',name:'Gold',kind:'gold',cost:100,value:150,date:'2026-12-09'}],obligations:[debt]}).net,570));
test('negative valuation rejected',()=>assert.throws(()=>validate({...empty(),assets:[{id:'a',name:'Gold',kind:'gold',cost:100,value:-1,date:'2026-12-09'}]})));

test('legacy transactions belong to default wallet',()=>assert.equal(walletBalance(validate({transactions:[t],pockets:[]}), 'default'),100000));
const two={...empty(),wallets:[...empty().wallets,{id:'bank',name:'Bank',kind:'bank' as const,opening:1000}],transactions:[t],transfers:[{id:'tr',from:'default',to:'bank',amount:250,date:'2026-12-09'}]};
test('transfer preserves total cash and changes individual balances',()=>{assert.equal(walletBalance(two,'default'),99750);assert.equal(walletBalance(two,'bank'),1250);assert.equal(cashBalance(two),101000)});
test('self transfer rejected',()=>assert.throws(()=>validate({...two,transfers:[{...two.transfers[0],to:'default'}]})));
test('unknown wallet rejected',()=>assert.throws(()=>validate({...empty(),transactions:[{...t,walletId:'unknown'}]})));
test('capital movement not included in income or expense',()=>assert.deepEqual(totals([{...t,amount:-100,classification:'capital'}]),{income:0,expense:0,balance:-100}));
test('capital movement excluded from budget',()=>assert.equal(budgetUsed({id:'b',category:'Makan',month:'2026-12',limit:100},[{...t,amount:-40,category:'Makan',classification:'capital'}]),0));

const linkedDebt={...debt,payments:[],origin:{walletId:'default',date:'2026-12-01'}};
test('loan proceeds increase cash and debt equally',()=>{const l=validate(syncJournal({...empty(),obligations:[linkedDebt]}));assert.equal(cashBalance(l),100);assert.equal(wealth(l).net,0);assert.equal(totals(l.transactions).income,0)});
test('principal and interest posted separately',()=>{const l=validate(syncJournal({...empty(),obligations:[{...linkedDebt,payments:[{id:'p',amount:20,interest:5,walletId:'default',date:'2026-12-09'}]}]}));assert.equal(cashBalance(l),75);assert.equal(wealth(l).debt,80);assert.equal(totals(l.transactions).expense,5);assert.equal(wealth(l).net,-5)});
test('receivable disbursement and collection preserve principal net worth',()=>{const l=validate(syncJournal({...empty(),obligations:[{...linkedDebt,kind:'receivable',payments:[{id:'p',amount:20,walletId:'default',date:'2026-12-09'}]}]}));assert.equal(cashBalance(l),-80);assert.equal(wealth(l).net,0)});
const gold={id:'g',name:'Gold',kind:'gold' as const,cost:100,value:120,date:'2026-12-09',purchase:{walletId:'default',date:'2026-12-01'}};
test('asset purchase reduces cash without ordinary expense',()=>{const l=validate(syncJournal({...empty(),assets:[gold]}));assert.equal(cashBalance(l),-100);assert.equal(wealth(l).net,20);assert.equal(totals(l.transactions).expense,0)});
test('asset sale removes held asset and posts proceeds',()=>{const l=validate(syncJournal({...empty(),assets:[{...gold,sale:{walletId:'default',date:'2026-12-09',amount:130}}]}));assert.equal(cashBalance(l),30);assert.equal(wealth(l).assets,0);assert.equal(wealth(l).net,30)});
test('linked journal cannot be removed independently',()=>{const l=syncJournal({...empty(),assets:[gold]});assert.throws(()=>validate({...l,transactions:[]}))});
test('linked journal cannot be altered independently',()=>{const l=syncJournal({...empty(),assets:[gold]});assert.throws(()=>validate({...l,transactions:l.transactions.map(t=>({...t,amount:-99}))}))});
test('journal regeneration is idempotent',()=>{const l=syncJournal({...empty(),assets:[gold]});assert.deepEqual(syncJournal(l),l)});
test('historical assets and obligations never post retroactively',()=>assert.equal(syncJournal({...empty(),obligations:[debt],assets:[{id:'a',name:'Old',kind:'other',cost:100,value:100,date:'2026-12-09'}]}).transactions.length,0));

import {translate,defaultLanguage,formatDate,formatMoney,walletName} from '../lib/i18n.ts';
test('English is default and Indonesian labels remain available',()=>{assert.equal(defaultLanguage,'en');assert.equal(translate('en','Ringkasan'),'Overview');assert.equal(translate('id','Ringkasan'),'Ringkasan')});
test('unknown translation keys preserve text',()=>{assert.equal(translate('en','custom label'),'custom label');assert.equal(translate('en','__proto__'),'__proto__')});
test('locale formatting preserves IDR and calendar date',()=>{assert.match(formatMoney('en',1000),/Rp|IDR/);assert.match(formatMoney('id',1000),/Rp/);assert.match(formatDate('en','2026-12-09'),/9 Dec 2026/)});
test('wallet name display preserves custom names',()=>{assert.equal(walletName('en',{id:'default',name:'Dompet utama'}),'Main wallet');assert.equal(walletName('en',{id:'other',name:'Dompet utama'}),'Dompet utama')});

test('v4 backup JSON roundtrip preserves linked principal and interest',()=>{const l=validate(syncJournal({...empty(),obligations:[{...linkedDebt,payments:[{id:'p',amount:20,interest:5,walletId:'default',date:'2026-12-09'}]}]}));assert.deepEqual(validate(JSON.parse(JSON.stringify({version:4,data:l})).data),l)});
test('legacy backup without module arrays retains transaction and savings data',()=>{const l=validate({transactions:[t],pockets:[]});assert.equal(l.transactions[0].id,t.id);assert.equal(l.wallets[0].id,'default');assert.deepEqual(l.transfers,[]);assert.deepEqual(l.assets,[])});
test('capital filter label is bilingual',()=>{assert.equal(translate('en','Perpindahan modal'),'Capital movements');assert.equal(translate('id','Perpindahan modal'),'Perpindahan modal')});
