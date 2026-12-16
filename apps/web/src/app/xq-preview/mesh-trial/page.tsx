import fs from "node:fs";
import path from "node:path";
import { Barlow, Schibsted_Grotesk } from "next/font/google";

import { Section } from "@/components/layout";

import { XqFrame } from "@/app/experimental/xq/XqFrame";
import { XQ_CHARACTER_PAGES } from "@/lib/xq/site";

import { ReformerBackdrop } from "../ReformerBackdrop";
import styles from "../page.module.css";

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

/** Field, Mark, and Sheet from the XQ boards. */
const TRIAL_PALETTE = {
  field: "#25262C",
  figure: "#25262C",
  light: "#BDBDBD",
  lightIntensity: 28,
};

export const dynamic = "force-dynamic";

const TRIALS = [
  ...XQ_CHARACTER_PAGES.filter((page) => page.slug === "architect"),
  ...XQ_CHARACTER_PAGES.filter((page) => page.slug !== "architect"),
].filter((page) =>
  fs.existsSync(
    path.join(
      process.cwd(),
      "public",
      "images",
      "xq-preview",
      "statues",
      "meshes",
      `${page.slug}-hunyuan.glb`,
    ),
  ),
);

export default function ArchitectMeshTrialPage() {
  return (
    <XqFrame className={`${styles.meshTrialPage} ${display.variable} ${ui.variable}`}>
      {TRIALS.map((character) => (
        <Section key={character.slug} className={styles.meshTrial}>
          <div className={styles.meshTrialCopy}>
            <p className={styles.meshTrialKicker}>
              {character.tagline.replace(/\.$/, "")}
            </p>
            <h1 className={styles.meshTrialTitle}>{character.name}</h1>
            <p className={styles.meshTrialLede}>{character.essay}</p>
          </div>
          <div className={styles.meshTrialStage}>
            <ReformerBackdrop
              src={
                character.slug === "architect"
                  ? "/images/xq-preview/statues/meshes/architect-meshy.glb"
                  : `/images/xq-preview/statues/meshes/${character.slug}-hunyuan.glb`
              }
              placement="center"
              showStar={character.slug === "architect"}
              figureScale={character.slug === "architect" ? 2 : 1}
              palette={TRIAL_PALETTE}
              flush
            />
          </div>
        </Section>
      ))}
    </XqFrame>
  );
}
