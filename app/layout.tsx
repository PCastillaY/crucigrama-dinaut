import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DeviceAdaptation } from "@/components/device-adaptation";
import { Analytics } from "@vercel/analytics/next";
export const metadata: Metadata = {
  title:"El expediente | DINAUT",
  description:"Ocho pistas. Nueve claves. Una invitación por descubrir.",
  robots:{index:false,follow:false},
  icons:{icon:"/icon.svg"}
};
export const viewport: Viewport = {width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#101a19"};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="es"><body><DeviceAdaptation/>{children}<Analytics /></body></html>;
}

