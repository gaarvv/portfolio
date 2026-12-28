import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Menu } from "@/components/Menu";
import { Motion } from "@/components/Motion";
import { Preloader } from "@/components/Preloader";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";
import { StructuredData } from "@/components/StructuredData";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#work">
        Skip to the work
      </a>
      <Preloader />
      <Header />
      <main>
        <Hero />
        <Intro />
        <Work />
        <Services />
        <About />
        {/* The white page's lower edge, which curves away as the footer rises. */}
        <div className="curve" aria-hidden="true">
          <div className="curve__shape" />
        </div>
      </main>
      <Contact />
      <Menu />
      <Motion />
      <StructuredData />
    </>
  );
}
