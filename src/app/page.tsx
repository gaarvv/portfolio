import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Offerava } from "@/components/Offerava";
import { PaperMind } from "@/components/PaperMind";
import { Services } from "@/components/Services";
import { SiteHeader } from "@/components/SiteHeader";
import { SmallerBuilds } from "@/components/SmallerBuilds";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Services />
        <Experience />
        <div id="projects">
          <Offerava />
          <PaperMind />
          <SmallerBuilds />
        </div>
        <About />
      </main>
      <Contact />
    </>
  );
}
