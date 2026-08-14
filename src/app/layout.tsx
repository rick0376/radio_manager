import type { Metadata, Viewport } from "next";import "./globals.scss";import {PwaRegister} from "@/components/PwaRegister";
export const metadata:Metadata={title:{default:"LHP Radio Manager",template:"%s | LHP Radio Manager"},description:"Gerenciamento seguro da rádio LHP.",applicationName:"LHP Radio Manager",icons:{icon:"/icons/icon-192.png",apple:"/icons/icon-192.png"}};
export const viewport:Viewport={themeColor:"#f5b301",colorScheme:"dark"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body><PwaRegister/>{children}</body></html>}
