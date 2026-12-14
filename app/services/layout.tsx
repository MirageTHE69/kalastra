import type { ReactNode } from "react";
import Contact from "@/components/Contact";
import Header from "@/components/Header";
import { Cursor, Grain, ScrollProgress } from "@/components/Overlays";
import { MotionProvider } from "@/lib/motion";

export default function ServicesLayout({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <div className="site">
        <Grain />
        <Cursor />
        <ScrollProgress />
        <Header />
        <main id="top">
          {children}
          <Contact />
        </main>
      </div>
    </MotionProvider>
  );
}
