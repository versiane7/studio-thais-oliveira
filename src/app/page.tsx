import { HandoffController } from "@/components/effects/HandoffController";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { StageProvider } from "@/components/providers/StageProvider";
import { Effects } from "@/components/sections/Effects";
import { Craft } from "@/components/sections/Craft";
import { Hero } from "@/components/sections/Hero";
import { Courses } from "@/components/sections/Courses";
import { Calm } from "@/components/sections/Calm";
import { Studio } from "@/components/sections/Studio";

export default function Home() {
  return (
    <StageProvider>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <Calm />
        <Craft />
        <Effects />
        <Studio />
        <Courses />
      </main>
      <Footer />
      {/* Por último: o voo do espelho precisa do hero e do "Calma" montados. */}
      <HandoffController />
    </StageProvider>
  );
}
