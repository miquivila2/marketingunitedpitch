import type { Metadata } from "next";
import { Figtree, Geist_Mono, Schibsted_Grotesk } from "next/font/google";
import { EmbedBridge } from "@/components/oblivion/embed-bridge";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted-grotesk", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Marketing United", template: "%s · Marketing United" },
  description: "Activaciones de marca, de la solicitud al reporte final.",
};

const themeScript = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" data-theme="light" className={`${figtree.variable} ${schibsted.variable} ${geistMono.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
        <EmbedBridge />
      </body>
    </html>
  );
}
