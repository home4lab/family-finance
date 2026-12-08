import {empty,validate,type Ledger} from './core';
export interface LedgerStore {read():Promise<Ledger>; mutate(fn:(v:Ledger)=>Ledger):Promise<Ledger>}
const open=()=>new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open('family-finance-local',1);req.onupgradeneeded=()=>req.result.createObjectStore('ledger');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Tutup tab lain lalu coba lagi.'))});
export const localStore:LedgerStore={
 async read(){const db=await open();try{return await new Promise<Ledger>((resolve,reject)=>{const r=db.transaction('ledger').objectStore('ledger').get('current');r.onsuccess=()=>{try{resolve(r.result===undefined?empty():validate(r.result))}catch(e){reject(e)}};r.onerror=()=>reject(r.error)})}finally{db.close()}},
 async mutate(fn){const db=await open();try{return await new Promise<Ledger>((resolve,reject)=>{const tx=db.transaction('ledger','readwrite'),store=tx.objectStore('ledger');let next:Ledger;let failure:unknown;tx.oncomplete=()=>resolve(next);tx.onabort=()=>reject(failure||tx.error||Error('Penyimpanan dibatalkan.'));tx.onerror=()=>{};const req=store.get('current');req.onsuccess=()=>{try{next=validate(fn(req.result===undefined?empty():validate(req.result)));store.put(next,'current')}catch(e){failure=e;tx.abort()}}})}finally{db.close()}}
};
