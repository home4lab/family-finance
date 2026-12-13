import './globals.css';
import type {ReactNode} from 'react';
import type {Viewport} from 'next';
import OfflineStatus from './offline-status';
export const metadata={title:'Family Finance',description:'Family finances, stored on your device.',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'Family Finance',statusBarStyle:'default'}};
export const viewport:Viewport={themeColor:'#174b39'};
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body>{children}<OfflineStatus/></body></html>}