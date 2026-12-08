import type { Metadata } from "next";

import { Section, Container } from "@/components/layout";
import { XqFrame } from "@/app/experimental/xq/XqFrame";
import xq from "@/app/experimental/xq/xq.module.css";
import { ARCHETYPES, type ArchetypeCode } from "@/lib/xq/constants";

import styles from "./page.module.css";

/** Same order as the live preview map: Continuity, then Change. */
const GALLERY: ArchetypeCode[] = [
  "C-P-C",
  "C-P-L",
  "C-S-C",
  "C-S-L",
  "X-P-C",
  "X-P-L",
  "X-S-C",
  "X-S-L",
];

export const metadata: Metadata = {
  title: "XQ Sharpie preview | GHOSTSignal",
  description: "Test page for the Sharpie archetype drawings. Not the live XQ page.",
  robots: { index: false, follow: false },
};

const SHARPIE: Record<ArchetypeCode, string> = {
  "C-P-C": "/images/xq-preview/sharpie/steward.png",
  "C-P-L": "/images/xq-preview/sharpie/shepherd.png",
  "C-S-C": "/images/xq-preview/sharpie/conservator.png",
  "C-S-L": "/images/xq-preview/sharpie/institution-builder.png",
  "X-P-C": "/images/xq-preview/sharpie/artisan-reformer.png",
  "X-P-L": "/images/xq-preview/sharpie/catalyst.png",
  "X-S-C": "/images/xq-preview/sharpie/designer.png",
  "X-S-L": "/images/xq-preview/sharpie/architect.png",
};

export default function XqSharpiePreviewPage() {
  return (
    <XqFrame>
      <Section className={xq.landHero}>
        <Container>
          <p className={xq.kicker}>Test only · not the live page</p>
          <h1 className={xq.h1}>Sharpie archetypes</h1>
          <p className={xq.body}>
            The eight locked marker drawings, in the same order as the XQ preview. The live
            page is unchanged.
          </p>
          <figure className={styles.hero}>
            <img
              className={styles.loop}
              src="/images/xq-preview/sharpie/architect-loop/architect-stopmotion.png"
              alt="The Architect, drawn again each frame, with the star turning"
            />
            <figcaption className={styles.name}>Architect</figcaption>
          </figure>
          <div className={styles.loops}>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/reformer-loop/reformer-stopmotion.png"
                alt="The Artisan Reformer, drawn again each frame, with the torch flame moving"
              />
              <figcaption className={styles.name}>Artisan Reformer</figcaption>
            </figure>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/catalyst-loop/catalyst-stopmotion.png"
                alt="The Catalyst, drawn again each frame, with the scroll opening and curling"
              />
              <figcaption className={styles.name}>Catalyst</figcaption>
            </figure>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/conservator-loop/conservator-stopmotion.png"
                alt="The Conservator, drawn again each frame, with the armillary sphere turning"
              />
              <figcaption className={styles.name}>Conservator</figcaption>
            </figure>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/designer-loop/designer-stopmotion.png"
                alt="The Designer, drawn again each frame, with the sheet in her hand shifting"
              />
              <figcaption className={styles.name}>Designer</figcaption>
            </figure>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/institution-builder-loop/institution-builder-stopmotion.png"
                alt="The Institution Builder, drawn again each frame, with the mallet turning"
              />
              <figcaption className={styles.name}>Institution Builder</figcaption>
            </figure>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/shepherd-loop/shepherd-stopmotion.png"
                alt="The Shepherd, drawn again each frame, with the crook of the staff shifting"
              />
              <figcaption className={styles.name}>Shepherd</figcaption>
            </figure>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/architect-loop/architect-stopmotion.png"
                alt="The Architect, drawn again each frame, with the star turning"
              />
              <figcaption className={styles.name}>Architect</figcaption>
            </figure>
            <figure>
              <img
                className={styles.loop}
                src="/images/xq-preview/sharpie/steward-loop/steward-stopmotion.png"
                alt="The Steward, drawn again each frame, with the flame dancing in the lantern"
              />
              <figcaption className={styles.name}>Steward</figcaption>
            </figure>
          </div>
        </Container>
      </Section>
      <Section className={xq.landBand}>
        <Container>
          <ul className={styles.grid}>
            {GALLERY.map((code) => (
              <li key={code} className={styles.card}>
                <img src={SHARPIE[code]} alt={ARCHETYPES[code].name} />
                <p className={styles.name}>{ARCHETYPES[code].name}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </XqFrame>
  );
}
