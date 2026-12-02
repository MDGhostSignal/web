"use client";

import { useState } from "react";

import { ARCHETYPES } from "@/lib/xq/constants";

import {
  bannerBackground,
  logoBackground,
  rosterBySlug,
  type Client,
} from "./RosterCarousel";
import styles from "./page.module.css";

const GCN: Client = {
  kind: "brand",
  name: "Global Counseling Network",
  slug: "global-counseling-network",
  logo: "/images/brand/gcn-brandmark-black1.svg",
  banner: "/images/invitation/roster/global-counseling-network-bg.jpg",
  bannerPosition: "center 30%",
  blurb: "Care for people, built to last.",
};

const PAIRS: Array<{
  creator: string;
  brand: Client;
  figure: string;
  outcome: string;
}> = [
  {
    creator: "sunshine-in-my-nest",
    brand: rosterBySlug("tektones")!,
    figure: "Positive",
    outcome: "Conversions still coming in",
  },
  {
    creator: "the-habit",
    brand: GCN,
    figure: "1.5×",
    outcome: "Return · 50% traffic lift",
  },
  {
    creator: "biblical-mind",
    brand: rosterBySlug("matchgrant")!,
    figure: "7×",
    outcome: "Return on conversions",
  },
];

function PairCard({ client, place }: { client: Client; place: "front" | "back" }) {
  const tone = client.kind === "brand" ? styles.brandTone : styles.creatorTone;
  const layer = place === "front" ? styles.pairFront : styles.pairBack;
  return (
    <article className={`${styles.rosterCard} ${styles.pairCard} ${tone} ${layer}`}>
      <span
        className={styles.cardBanner}
        style={bannerBackground(client.banner, client.bannerGradient, client.bannerPosition)}
        aria-hidden="true"
      />
      <span className={styles.cardHead}>
        <span
          className={styles.cardDisc}
          style={logoBackground(client.logo, client.logoDark)}
          aria-hidden="true"
        >
          {client.logo ? "" : client.name.charAt(0)}
        </span>
        <span className={styles.cardChip}>{client.kind === "brand" ? "Brand" : "Creator"}</span>
      </span>
      <span className={styles.cardMorse} aria-hidden="true" />
      <span className={styles.cardName}>{client.name}</span>
      {client.blurb ? <span className={styles.cardBlurb}>{client.blurb}</span> : null}
      {client.kind === "creator" && client.monthly ? (
        <span className={styles.cardStat}>{client.monthly}</span>
      ) : null}
      {client.xqCode ? (
        <span className={styles.cardFootnote}>XQ · {ARCHETYPES[client.xqCode].name}</span>
      ) : null}
    </article>
  );
}

export function ProofPairs() {
  const [brandInFront, setBrandInFront] = useState<Record<string, boolean>>({});

  return (
    <ul className={styles.proofList}>
      {PAIRS.map((pair) => {
        const creator = rosterBySlug(pair.creator);
        if (!creator) return null;
        const flipped = Boolean(brandInFront[pair.creator]);
        return (
          <li key={pair.creator} className={styles.pairRow}>
            <button
              type="button"
              className={styles.pairDeck}
              aria-label={`Show ${flipped ? creator.name : pair.brand.name} in front`}
              onClick={() =>
                setBrandInFront((current) => ({
                  ...current,
                  [pair.creator]: !current[pair.creator],
                }))
              }
            >
              <PairCard client={creator} place={flipped ? "back" : "front"} />
              <PairCard client={pair.brand} place={flipped ? "front" : "back"} />
            </button>
            <p className={styles.pairOutcome}>
              <span className={styles.pairFigure}>{pair.figure}</span>
              <span className={styles.pairOutcomeLabel}>{pair.outcome}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
