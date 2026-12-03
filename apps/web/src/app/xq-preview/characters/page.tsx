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
            Each character uses the locked hero voxel: the same size, the same drifting pixels, and the same slow turn.
          </p>
        </Container>
      </Section>
      <Section className={xq.landBand}>
        <Container>
          <CharacterLineup />
        </Container>
      </Section>
    </XqFrame>
  );
}
