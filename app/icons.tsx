import type {ReactNode} from 'react';
const paths:Record<string,ReactNode>={
more:<><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
Dompet:<><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h5"/></>,
Budget:<><path d="M12 3v9h9A9 9 0 1 1 12 3Z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15Z"/></>,
'Utang & Piutang':<><path d="M3 8h18M7 4l-4 4 4 4m14 4H3m14-4 4 4-4 4"/></>,
Kekayaan:<><path d="M3 10 12 3l9 7v11H3Z"/><path d="M9 21v-7h6v7"/></>,
Ringkasan:<><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></>,
Transaksi:<><path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/></>,
Kantong:<><path d="M4 7h15a2 2 0 0 1 2 2v10H5a2 2 0 0 1-2-2V7l14-4v4"/><path d="M21 12h-5v4h5"/></>,
Laporan:<><path d="M4 20V4m0 16h17M9 15v-4m5 4V7m5 8V3"/></>,
Data:<><path d="M6 3h9l5 5v13H6zM14 3v6h6M9 14h7m-7 3h7"/></>,
income:<><path d="M7 17 17 7M7 7h10v10"/></>,expense:<><path d="M7 7l10 10M7 17h10V7"/></>,
shield:<><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
moon:<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>,
sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>,
plus:<path d="M12 5v14M5 12h14"/>,
eye:<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
close:<path d="m6 6 12 12M18 6 6 18"/>,
spark:<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>,
};
export function Icon({name,size=20}:{name:string;size?:number}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]||paths.spark}</svg>}
