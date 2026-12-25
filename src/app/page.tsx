import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Offerava } from "@/components/Offerava";
import { PaperMind } from "@/components/PaperMind";
import { SiteHeader } from "@/components/SiteHeader";
import { SmallerBuilds } from "@/components/SmallerBuilds";
import { Sweep } from "@/components/Sweep";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Experience />
        <Offerava />
        <PaperMind />
        <SmallerBuilds />
        <About />
      </main>
      <Contact />
      <Sweep />
    </>
  );
}
