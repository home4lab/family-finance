import './globals.css';
import type {ReactNode} from 'react';
import type {Viewport} from 'next';
import OfflineStatus from './offline-status';
export const metadata={title:'Family Finance',description:'Keuangan keluarga, tersimpan di perangkat Anda.',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'Family Finance',statusBarStyle:'default'}};
export const viewport:Viewport={themeColor:'#174b39'};
export default function Layout({children}:{children:ReactNode}){return <html lang="id"><body>{children}<OfflineStatus/></body></html>}