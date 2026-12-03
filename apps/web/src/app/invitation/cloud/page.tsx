import { InvitationShell } from "../InvitationShell";
import { INVITATION_FOUNDERS } from "../invitationShared";

export const metadata = {
  title: "Invitation cloud experiment — GHOSTSignal",
  description: "A pointer-reactive cloud background experiment for the invitation page.",
};

const FEATURES = [
  {
    title: "Podcast Ad Resonance",
    description:
      "Podcasting gives your brand an intimate voice, turning passive listeners into active participants. With host-read podcast ads driving 70% brand recall (double social banners), it is an effective, relational way to speak to an engaged audience.",
  },
  {
    title: "World-Making Community",
    description:
      "Join a community of values-aware creators and brands who understand they are making the world through their work. GHOSTSignal handles matching tech, contracts, campaigns, and reporting — giving you network-wide resonance and reach without the hassle of individual deals.",
  },
  {
    title: "Values-Aligned Conversion",
    description:
      "We find a place for your brand among values-aligned communities you can be proud of. Nobel laureate economist Daron Acemoglu demonstrates that value alignment builds trust, and high-trust environments see superior economic value.",
  },
] as const;

export default function InvitationCloudPage() {
  return (
    <InvitationShell
      features={FEATURES}
      quote="We help brands zoom in on the right people."
      founders={INVITATION_FOUNDERS}
    />
  );
}
