import type { Metadata } from "next";
import { Barlow, Schibsted_Grotesk } from "next/font/google";

import { Section } from "@/components/layout";
import { ReformerBackdrop } from "@/app/xq-preview/ReformerBackdrop";

import styles from "./page.module.css";

const ARCHITECT_MESH = "/images/xq-preview/statues/meshes/architect-meshy.glb";

/** Field, Mark, and Sheet from the XQ boards. No preview-stone colors. */
const HERO_PALETTE = {
  field: "#25262C",
  figure: "#25262C",
  light: "#BDBDBD",
  lightIntensity: 28,
};

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--xqb-display",
});

const ui = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--xqb-ui",
});

export const metadata: Metadata = {
  title: "XQ Branding",
  description:
    "Color, type, and program boards for the consolidated Resonance Quotient.",
};

const COLORS = [
  { name: "Field", hex: "#25262C", note: "001 background" },
  { name: "Mark", hex: "#BDBDBD", note: "001 wordmark" },
  { name: "Paper", hex: "#F0EEED", note: "002 ground" },
  { name: "Sheet", hex: "#E8E8E8", note: "004 upper field" },
  { name: "Ink", hex: "#202425", note: "004 display" },
  { name: "Mist", hex: "#979B9E", note: "003 sky" },
  { name: "Night", hex: "#010302", note: "005 terrain" },
  { name: "Rule", hex: "#484A4C", note: "005 grid" },
];

export default function XqBrandingPage() {
  return (
    <div className={`${styles.page} ${display.variable} ${ui.variable}`}>
      <Section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>XQ Branding</p>
          <h1 className={styles.heroTitle}>
            Resonance
            <br />
            Quotient
          </h1>
          <p className={styles.heroLede}>
            The Architect, Field on Field, lit with Mark. The spinning star
            stays on the raised hand.
          </p>
        </div>
        <div className={styles.heroStage}>
          <ReformerBackdrop
            src={ARCHITECT_MESH}
            placement="center"
            palette={HERO_PALETTE}
            flush
          />
        </div>
      </Section>

      <Section className={styles.library}>
        <p className={styles.kicker}>XQ Branding</p>
        <h1 className={styles.libraryTitle}>Resonance Quotient</h1>
        <p className={styles.libraryLede}>
          A program system for the consolidated RQ. Colors are sampled from the
          aerospace reference boards. Type is Schibsted Grotesk for display and
          Barlow for labels, the closest open grotesques to those screens.
        </p>
        <ul className={styles.swatches}>
          {COLORS.map((color) => (
            <li key={color.hex} className={styles.swatch}>
              <span
                className={styles.chip}
                style={{ background: color.hex }}
              />
              <span className={styles.swatchName}>{color.name}</span>
              <span className={styles.swatchHex}>{color.hex}</span>
              <span className={styles.swatchNote}>{color.note}</span>
            </li>
          ))}
        </ul>
        <div className={styles.typeRow}>
          <p className={styles.kicker}>Display</p>
          <p className={styles.specimen}>RQ</p>
          <p className={styles.kicker}>Headline</p>
          <p className={styles.headline}>All Weather Night Ops</p>
          <p className={styles.kicker}>Label</p>
          <p className={styles.label}>
            Continuity / Person / Craft — tracked specification
          </p>
        </div>
      </Section>

      <Section className={styles.lockup}>
        <p className={styles.kicker}>Program Lockups</p>
        <div className={styles.lockupGrid}>
          <div className={styles.wordmark}>
            <XqMark />
            <p className={styles.word}>XQ</p>
            <p className={styles.sub}>Resonance Quotient</p>
          </div>
          <div className={styles.rule} />
          <div className={styles.codeBlock}>
            <p className={styles.code}>RQ</p>
            <div className={styles.microRow}>
              <span className={styles.micro}>
                XQ/RQ
                <br />
                SYS ARC
              </span>
              <span className={styles.micro}>
                THREE AXES
                <br />
                EIGHT READS
              </span>
              <span className={styles.micro}>
                PROPERTY OF
                <br />
                GHOSTSIGNAL
              </span>
            </div>
          </div>
        </div>
      </Section>

      <Section className={styles.sheet}>
        <h2 className={styles.sheetTitle}>
          Resonance
          <br />
          System Architecture
        </h2>
        <div className={styles.specRow}>
          <div>
            <p className={styles.specLabel}>Axes</p>
            <p className={styles.specValue}>3</p>
          </div>
          <div>
            <p className={styles.specLabel}>Reads</p>
            <p className={styles.specValue}>8</p>
          </div>
          <div>
            <p className={styles.specLabel}>Configuration</p>
            <p className={styles.specValue}>Consolidated RQ</p>
          </div>
        </div>
        <div className={styles.specColumns}>
          <p>Continuity and change. Person and system. Craft and leverage.</p>
          <p>One read from the three axes. Eight archetypes, one instrument.</p>
          <p>The quiz, the dossier, and the character pages share this system.</p>
        </div>
      </Section>

      <Section className={styles.terrain}>
        <div className={styles.terrainMark}>
          <XqMark light />
          <p className={styles.code}>RQ</p>
        </div>
      </Section>

      <Section className={styles.split}>
        <div className={styles.splitTop}>
          <nav className={styles.isr} aria-label="Program words">
            <span>Continuity</span>
            <span>Structure</span>
            <span>Resonance</span>
          </nav>
          <p className={styles.giant}>RQ</p>
        </div>
        <div className={styles.splitBottom}>
          <p className={styles.nightTitle}>
            All Weather
            <br />
            Night Ops
          </p>
          <div className={styles.reticle} aria-hidden="true">
            <span>Reading</span>
          </div>
        </div>
      </Section>

      <Section className={styles.ops}>
        <div className={styles.grid} aria-hidden="true" />
        <p className={styles.nightTitle}>
          All Weather
          <br />
          Night Ops
        </p>
        <p className={styles.group}>Obsidian Group Alpha</p>
        <div className={styles.opsSpecs}>
          <p>Continuity Person Craft</p>
          <p>Eight reads One instrument</p>
          <p>Consolidated RQ SYS READ</p>
        </div>
      </Section>
    </div>
  );
}

function XqMark({ light = false }: { light?: boolean }) {
  return (
    <svg
      className={light ? styles.markLight : styles.mark}
      viewBox="0 0 120 72"
      aria-hidden="true"
    >
      <path d="M4 8h28L60 40 28 64H4l32-28L4 8z" />
      <path d="M116 8H88L56 40l32 24h28L88 36 116 8z" />
    </svg>
  );
}

