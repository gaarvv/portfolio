import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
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
