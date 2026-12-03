import { Section, Container } from "@/components/layout";

import { XqFrame } from "@/app/experimental/xq/XqFrame";
import xq from "@/app/experimental/xq/xq.module.css";

import styles from "../page.module.css";
import local from "./cloud-field.module.css";
import { CharacterLineup } from "./Lineup";
import { VoxelCloudField } from "./CloudField";

export default function XqCharacterVoxelsPage() {
  return (
    <XqFrame className={styles.pageGround}>
      <Section className={`${xq.landHero} ${local.hero}`}>
        <VoxelCloudField />
        <Container className={`${xq.bandCopy} ${local.copy}`}>
          <p className={xq.kicker}>GhostSignal · XQ</p>
          <h1 className={xq.h1}>3D voxel animation</h1>
        </Container>
      </Section>
      <Section className={xq.landBand}>
        <CharacterLineup />
      </Section>
    </XqFrame>
  );
}
