import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Effects } from "@/components/Effects";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Projects } from "@/components/Projects";
import { ScrollEngine } from "@/components/ScrollEngine";
import { Services } from "@/components/Services";
import { SiteHeader } from "@/components/SiteHeader";
import { Statement } from "@/components/Statement";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Intro />
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Statement />
        <Services />
        <Work />
        <Projects />
        <About />
      </main>
      <Contact />
      <ScrollEngine />
      <Effects />
    </>
  );
}
