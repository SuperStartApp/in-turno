import type {Metadata,Viewport} from "next";
import "./globals.css";
export const metadata:Metadata={title:"SuPeR InTurno",description:"Il mio cartellino digitale",manifest:"/manifest.webmanifest",appleWebApp:{capable:true,title:"InTurno"},icons:{icon:"/icon-192.png",apple:"/icon-192.png"}};
export const viewport:Viewport={themeColor:"#24463e",width:"device-width",initialScale:1};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="it"><body>{children}</body></html>}
