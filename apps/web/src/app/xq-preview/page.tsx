import { Barlow, Schibsted_Grotesk } from "next/font/google";

import { Section, Container } from "@/components/layout";
import { XQ_LANDING } from "@/lib/xq/site";

import { XqFrame } from "@/app/experimental/xq/XqFrame";
import xq from "@/app/experimental/xq/xq.module.css";

import { CloudWash } from "./CloudWash";
import { NotifyForm } from "./NotifyForm";
import { PageGrain } from "./PageGrain";
import { HeroType } from "./HeroType";
import { PreviewHero } from "./PreviewHero";
import { HeroFigureProvider } from "./HeroFigure";
import { PreviewMap } from "./PreviewMap";
import styles from "./page.module.css";

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--xqb-display",
});

const ui = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--xqb-ui",
});

export default function XqPreviewPage() {
  return (
    <XqFrame className={`${styles.pageGround} ${display.variable} ${ui.variable}`}>
      <HeroFigureProvider>
      <div className={styles.reformerPage}>
      <CloudWash />
      <PageGrain />
      <Section className={`${xq.landHero} ${styles.heroStage}`}>
        <PreviewHero />
        <Container className={`${xq.bandCopy} ${styles.heroCopy}`}>
          <p className={xq.kicker}>GHOSTSignal · XQ</p>
          <HeroType className={xq.h1} text={XQ_LANDING.headline} />
          <p className={styles.teaserMark}>Coming soon</p>
          <p className={`${xq.lede} ${styles.phoneCopy}`}>
            One analysis in two parts.
            <br />
            Part one names the values your company already holds.
            <br />
            Part two shows the kind of partner you are.
          </p>
          <p className={`${xq.body} ${styles.phoneCopy}`}>
            The consolidated XQ is almost ready.
            <br />
            Let&apos;s explore the eight characters below,
            <br />
            then leave your email to hear when it opens.
          </p>
        </Container>
        <Container className={styles.heroPairing}>
          <div className={`${xq.bandCopy} ${styles.pairingAnchor}`}>
            <p className={xq.kicker}>Creators and brands</p>
            <h2 className={xq.h2}>
              The World is made by partnering well
            </h2>
            <p className={`${xq.body} ${styles.phoneCopy}`}>
              A brand and a creator can share an audience and still miss each other entirely.
            </p>
            <p className={`${xq.body} ${styles.phoneCopy}`}>
              The XQ is the moment before the handshake, when it becomes clear they were
              already keeping the same fire. What one protects, the other knows how to carry.
              What one is ready to change, the other has already begun. The quiz does not
              arrange the meeting. It names the two already making one world.
            </p>
          </div>
        </Container>
      </Section>

      <Section className={`${xq.landBand} ${styles.mapBand}`}>
        <Container className={xq.typeBlock}>
          <div className={xq.bandCopy}>
            <p className={xq.kicker}>The eight characters</p>
            <h2 className={xq.h2}>Where they sit</h2>
            <p className={`${xq.body} ${styles.phoneCopy}`}>
              Choose a figure to read the name, the part they play, and who they belong with.
            </p>
          </div>
          <PreviewMap />
        </Container>
      </Section>

      <Section className={xq.landClose}>
        <Container className={styles.notifyBlock}>
          <div className={xq.bandCopy}>
            <p className={xq.kicker}>Coming soon</p>
            <h2 className={xq.h2}>Get notified</h2>
            <p className={`${xq.body} ${styles.phoneCopy}`}>
              Leave your email and we will tell you when XQ Part One and Part Two go live.
            </p>
          </div>
          <NotifyForm />
        </Container>
      </Section>
      </div>
      </HeroFigureProvider>
    </XqFrame>
  );
}
