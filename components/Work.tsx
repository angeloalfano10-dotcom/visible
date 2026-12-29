import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import Link from "next/link";
import { Tiles } from "./Tiles";
import { Weight } from "./ui";

/** What a client gets: four results, one line each. The picture in every tile shows it. */
const TILES = ([["local-seo", "Show up on Google and Maps"], ["generative-engine-optimisation", "Get recommended by AI"], ["conversion", "Turn visitors into customers"], ["measurement", "See the enquiries it brings"]] as const).map(([kind, title]) => ({ href: `/services/${kind}`, title, kind }));

export function Work() {
  return (
    <section className="work" id="services" data-tone="light">
      <h2><Weight>What we do</Weight></h2>
      <Tiles items={TILES} />
      <Link className="tlink" href="/services">See all services<ArrowRight size={18} weight="bold" aria-hidden="true" /></Link>
    </section>
  );
}
