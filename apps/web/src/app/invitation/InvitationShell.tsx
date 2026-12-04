import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { ArchitectVoxels } from "@/app/xq-preview/ArchitectVoxels";
import { HeroFigureProvider } from "@/app/xq-preview/HeroFigure";
import { BrandedGhostSignal } from "@/components/BrandedGhostSignal";
import SnowParticles from "@/app/snowdrift/SnowParticles";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui";
import { Container, Section } from "@/components/layout";
import { ScrollFadeUp } from "@/motion/ScrollFadeUp";
import { SplitLinesReveal } from "@/motion/SplitLinesReveal";
import { navLinks } from "@/lib/nav";

import { InvitationCloudField } from "./cloud/InvitationCloudField";
import { ProofPairs } from "./ProofPairs";
import { RosterCarousel } from "./RosterCarousel";
import styles from "./page.module.css";

export type InvitationFeature = {
  title: string;
  description: string;
};

export type InvitationFounder = {
  name: string;
  role: string;
  location: string;
  linkedin: string;
  bio: string;
  image: string;
};

type Props = {
  /** Three "How we do it" cards — only content that differs by audience. */
  features: readonly InvitationFeature[];
  /** Pull-quote text without surrounding quotation marks. */
  quote: string;
  /**
   * Hero headline. Defaults to the shared invitation line.
   * The brand page passes its own.
   */
  headline?: ReactNode;
  founders: readonly InvitationFounder[];
  /** Hero plate behind the invitation. Defaults to the pointer-reactive clouds. */
  backdrop?: ReactNode;
  /**
   * Brand diner plate. The hero becomes a 1920×1080 frame (16:9 of the
   * viewport width) so the video maps 1:1 and sits flush with the top.
   */
  heroPlate?: boolean;
};

/**
 * Shared invitation page shell. /invitation and /invitation/creators
 * render this with different features + quote only — markup and CSS
 * stay identical so styling cannot drift.
 */
export function InvitationShell({ features, quote, founders, backdrop, headline, heroPlate }: Props) {
  return (
    <main className={styles.page}>
      <SiteHeader links={navLinks} startHidden />

      {/* Entrance — centered two-line invitation over a looping cloud video */}
      <Section className={heroPlate ? `${styles.heroSection} ${styles.heroPlate}` : styles.heroSection}>
        {backdrop ?? <InvitationCloudField />}
        {heroPlate ? null : <div className={styles.heroScrim} aria-hidden="true" />}
        <Container className={heroPlate ? `${styles.hero} ${styles.heroOnPlate}` : styles.hero}>
          <ScrollFadeUp index={0} duration={1.4}>
            <Image
              src="/images/brand/logo-spin-transparent.png"
              alt=""
              width={120}
              height={120}
              className={heroPlate ? `${styles.heroGlyph} ${styles.heroGlyphLight}` : styles.heroGlyph}
              unoptimized
              priority
            />
          </ScrollFadeUp>
          <div className={styles.morse} aria-hidden="true" />
          <h1 className={styles.heroHeadline}>
            {headline ?? (
              <>
                <SplitLinesReveal duration={2}>
                  You&rsquo;re invited
                </SplitLinesReveal>
                <SplitLinesReveal duration={2} delay={0.3}>
                  <span>
                    to <BrandedGhostSignal />!
                  </span>
                </SplitLinesReveal>
              </>
            )}
          </h1>
          <ScrollFadeUp index={1} duration={1.8}>
            <p className={styles.heroLede}>
              GHOSTSignal is the values-aligned digital advertising network.
              We create partnerships that feel good, because they are
              good. When brands and creators are values-aligned,
              advertising contributes to the world we all want to make.
            </p>
          </ScrollFadeUp>
        </Container>
      </Section>

      {/* Who we work with — interactive five-card carousel.
          Swapped above "What this is" so it owns the purple band. */}
      <Section className={styles.rosterSection}>
        <Container className={styles.roster}>
          <ScrollFadeUp index={0} duration={1.6}>
            <p className={styles.eyebrow}>
              Here are some of our current world-makers:
            </p>
          </ScrollFadeUp>
          <RosterCarousel />
        </Container>
      </Section>

      {/* How we do it — the description panel, now above the pull-quote */}
      <Section className={styles.aboutSection}>
        <Container className={styles.about}>
          <ScrollFadeUp index={0} duration={1.6}>
            <p className={styles.eyebrow}>How we do it</p>
          </ScrollFadeUp>
          <div className={styles.featuresGrid}>
            {features.map((feature, i) => (
              <ScrollFadeUp key={feature.title} index={i} duration={1.6}>
                <article className={styles.featureCard}>
                  <div className={styles.featureMorse} aria-hidden="true" />
                  <h3 className={styles.featureTitle}>{feature.title}</h3>
                  <p className={styles.featureBody}>{feature.description}</p>
                </article>
              </ScrollFadeUp>
            ))}
          </div>
        </Container>
      </Section>

      <Section className={styles.proofSection}>
        <Container className={styles.about}>
          <ScrollFadeUp index={0} duration={1.6}>
            <p className={styles.eyebrow}>Proof</p>
          </ScrollFadeUp>
          <p className={styles.proofCampaigns}>Some of our completed campaigns</p>
          <ProofPairs />
          <ScrollFadeUp index={1} duration={1.6} className={styles.proofWork}>
            <h2 className={styles.sectionTitle}>What the work has done</h2>
          </ScrollFadeUp>
          <div className={styles.featuresGrid}>
            <article className={styles.featureCard}>
              <div className={styles.featureMorse} aria-hidden="true" />
              <h3 className={styles.featureTitle}>The right people show up</h3>
              <p className={styles.featureBody}>
                Verified clicks and first-time buyers from audiences that already trust the
                host, not recycled ad-network traffic.
              </p>
            </article>
            <article className={styles.featureCard}>
              <div className={styles.featureMorse} aria-hidden="true" />
              <h3 className={styles.featureTitle}>Brands come back</h3>
              <p className={styles.featureBody}>
                Nobody spends twice on a channel that disappointed them. Early partners are
                already re-booking.
              </p>
            </article>
            <article className={styles.featureCard}>
              <div className={styles.featureMorse} aria-hidden="true" />
              <h3 className={styles.featureTitle}>We tell you what missed</h3>
              <p className={styles.featureBody}>
                When a placement underperforms, we don&apos;t hide it in a deck. We look at
                why together, tighten the fit, and run the next one smarter.
              </p>
            </article>
          </div>
          <p className={styles.proofCloser}>
            We are early. We are growing. We are learning.
          </p>
        </Container>
      </Section>

      {/* Pull-quote — now below the explainer */}
      <Section className={styles.quoteSection}>
        <Container className={styles.quote}>
          <div className={styles.morse} aria-hidden="true" />
          <SplitLinesReveal duration={2}>
            <p className={styles.quoteText}>
              &ldquo;{quote}&rdquo;
            </p>
          </SplitLinesReveal>
        </Container>
      </Section>

      {/* The co-founders — one-sentence bios; the email only had room for faces */}
      <Section className={styles.foundersSection}>
        <Container className={styles.founders}>
          <ScrollFadeUp index={0} duration={1.6}>
            <p className={styles.eyebrow}>The co-founders</p>
          </ScrollFadeUp>
          <div className={styles.foundersGrid}>
            {founders.map((founder, i) => (
              <ScrollFadeUp key={founder.name} index={i} duration={1.7}>
                <article className={styles.founderCard}>
                  <Image
                    src={founder.image}
                    alt={`${founder.name} — Co-Founder, ${founder.role}`}
                    width={550}
                    height={800}
                    className={styles.founderPhoto}
                  />
                  <div className={styles.founderBody}>
                    <h3 className={styles.founderName}>{founder.name}</h3>
                    <p className={styles.founderRole}>
                      {founder.role} &middot; {founder.location}
                    </p>
                    <p className={styles.founderBio}>{founder.bio}</p>
                    <a
                      href={founder.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.founderLink}
                    >
                      Connect on LinkedIn &rarr;
                    </a>
                  </div>
                </article>
              </ScrollFadeUp>
            ))}
          </div>
        </Container>
      </Section>

      {/* XQ + Snowdrift — two dark cards on the white page. */}
      <Section className={styles.ctaSection}>
        <Container className={styles.cta}>
          <ScrollFadeUp index={0} duration={1.7} className={styles.tileReveal}>
            {/* Same glassy tile as the XQ column on /xqrq. */}
            <div className={styles.xqStage}>
              <div className={styles.xqTile}>
                <div className={styles.xqCopy}>
                  <h2 className={styles.ctaTitle}>Discover your character</h2>
                  <p className={styles.ctaLede}>
                    The XQ &mdash; our Conviction Quotient &mdash; helps you
                    discover and codify your values across eight archetypes, so
                    you know the character behind your work. Free to explore.
                  </p>
                  <div className={styles.ctaActions}>
                    <Link href="/xq-preview" className={styles.ctaYellow}>
                      Learn about the XQ
                    </Link>
                  </div>
                </div>
              </div>
              <HeroFigureProvider>
                <div className={styles.xqFigure} aria-hidden="true">
                  <ArchitectVoxels />
                </div>
              </HeroFigureProvider>
            </div>
          </ScrollFadeUp>

          {/* Snowdrift newsletter ad — its own dark card with live
              snowfall, sitting on the white page. */}
          <div className={styles.snowdriftCard}>
            <SnowParticles contained className={styles.snowdriftSnow} />
            <div className={styles.snowdrift}>
            <ScrollFadeUp index={1} duration={1.6}>
              <Image
                src="/images/brand/snowdrift-logo-white.png"
                alt="Snowdrift"
                width={120}
                height={120}
                className={styles.snowdriftLogo}
              />
            </ScrollFadeUp>
            <ScrollFadeUp index={2} duration={1.6}>
              <h1 className={styles.snowdriftTitle}>Check out Snowdrift</h1>
            </ScrollFadeUp>
            <ScrollFadeUp index={3} duration={1.6}>
              <p className={styles.snowdriftLede}>
                Snowdrift is where we gather thoughts and insights
                <br />
                for a community of world makers.
              </p>
            </ScrollFadeUp>
            <ScrollFadeUp index={4} duration={1.6}>
              <p className={styles.snowdriftJoin}>
                Join us and be part of a bright future.
              </p>
            </ScrollFadeUp>
            <ScrollFadeUp index={5} duration={1.6}>
              <div className={styles.ctaActions}>
                <Button
                  href="https://snowdriftghostsignal.substack.com/"
                  external
                  variant="secondary"
                >
                  I&rsquo;m in.
                </Button>
              </div>
            </ScrollFadeUp>
            </div>
          </div>
        </Container>
      </Section>

      <Footer />
    </main>
  );
}
