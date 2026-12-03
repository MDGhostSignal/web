import { Section, Container } from "@/components/layout";

import { XqFrame } from "@/app/experimental/xq/XqFrame";
import xq from "@/app/experimental/xq/xq.module.css";

import styles from "../page.module.css";
import { CharacterLineup } from "./Lineup";

export default function XqCharacterVoxelsPage() {
  return (
    <XqFrame className={styles.pageGround}>
      <Section className={xq.landHero}>
        <Container className={xq.bandCopy}>
          <p className={xq.kicker}>GhostSignal · XQ</p>
          <h1 className={xq.h1}>The eight, in dust</h1>
          <p className={xq.body}>
            Each character at the hero’s size, with a cube for each voxel. The row at the bottom is the same cubes at normal size.
          </p>
        </Container>
      </Section>
      <Section className={xq.landBand}>
        <CharacterLineup />
      </Section>
    </XqFrame>
  );
}
