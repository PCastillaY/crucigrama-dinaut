import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title:"El expediente | DINAUT",
  description:"Ocho pistas. Nueve claves. Una invitación por descubrir.",
  robots:{index:false,follow:false},
  icons:{icon:"/icon.svg"}
};
export const viewport: Viewport = {width:"device-width",initialScale:1,themeColor:"#101a19"};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="es"><body>{children}</body></html>;
}

