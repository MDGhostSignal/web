import fs from "node:fs";
import path from "node:path";

import { Section } from "@/components/layout";

import { XqFrame } from "@/app/experimental/xq/XqFrame";
import xq from "@/app/experimental/xq/xq.module.css";
import { XQ_CHARACTER_PAGES } from "@/lib/xq/site";

import { ReformerBackdrop } from "../ReformerBackdrop";
import styles from "../page.module.css";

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
    <XqFrame className={styles.pageGround}>
      {TRIALS.map((character) => (
        <Section key={character.slug} className={styles.meshTrial}>
          <div className={`${xq.bandCopy} ${styles.meshTrialCopy}`}>
            <p className={xq.kicker}>{character.tagline.replace(/\.$/, "")}</p>
            <h1 className={xq.h1}>{character.name}</h1>
            <p className={xq.lede}>{character.essay}</p>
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
            />
          </div>
        </Section>
      ))}
    </XqFrame>
  );
}
