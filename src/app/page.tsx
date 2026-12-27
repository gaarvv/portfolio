import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { PageLight } from "@/components/PageLight";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <PageLight />
      <a className="skip-link" href="#work">
        Skip to the work
      </a>
      <main>
        <Hero />
        <Work />
        <About />
      </main>
      <Contact />
    </>
  );
}
