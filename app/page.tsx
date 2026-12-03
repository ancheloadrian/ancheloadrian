import About from "./_components/about";
import ContactFooter from "./_components/contact-footer";
import Hero from "./_components/hero";
import Process from "./_components/process";
import SelectedWork from "./_components/selected-work";
import SiteHeader from "./_components/site-header";
import SceneLayer from "./_scene/scene-layer";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* One persistent scene spans the hero and the chapters, then releases
            into the work gallery. */}
        <div data-scene-track className="relative">
          <SceneLayer />
          <div className="scene-content">
            <Hero />
            <Process />
          </div>
        </div>
        <SelectedWork />
        <About />
        <ContactFooter />
      </main>
    </>
  );
}
