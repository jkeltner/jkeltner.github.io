// Everything the homepage features lives here. Add a show or project by adding an entry.

export const SITE = {
  title: "Jeff Keltner",
  url: "https://jeffkeltner.com",
  description:
    "Maker-of-trouble, stirrer-of-pots. I write about whatever comes to mind, but mostly about AI, technology, and policy.",
  intro:
    "I co-host What the AI?! and Backbone, and I write about AI, technology, and the choices we're making with both. Previously: Upstart (founding team), Google.",
  analytics: "G-7T0Y1QS1F5",
  buttondown: "jkeltner",
  headshot: "/assets/images/headshot.jpg",
  /** The homepage's full-bleed photo. Swap in a photo at the mic here. */
  heroPhoto: "/assets/images/hero-stage.jpg",
  heroPhotoAlt: "Jeff Keltner speaking on stage",
  heroPhotoSize: [2400, 1603],
  // Where the subject sits in the frame; keeps him in view as the crop changes.
  heroPhotoFocus: "68% 35%",
  social: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/jeffkeltner" },
    { name: "X", url: "https://x.com/jkeltner" },
    { name: "GitHub", url: "https://github.com/jkeltner" },
  ],
};

export type Show = {
  key: string;
  name: string;
  cadence: string;
  cohost: string;
  blurb: string;
  site: string;
  feed: string;
  /** Color that codes this show in lists (from the design system). */
  accent: string;
  /** Panel colors, taken from the show's artwork. */
  bg: string;
  fg: string;
  muted: string;
  listen: { name: string; url: string }[];
};

export const SHOWS: Show[] = [
  {
    key: "wtai",
    name: "What the AI?!",
    cadence: "Weekly",
    cohost: "with Annie Delgado",
    blurb:
      "The week's AI news and what it means for business and finance, for executives and leaders.",
    site: "https://www.whattheai.fm",
    feed: "https://www.spreaker.com/show/6390718/episodes/feed",
    accent: "var(--marigold)",
    bg: "#1B5FD9",
    fg: "#FFFFFF",
    muted: "#C9DAFB",
    listen: [
      { name: "Apple Podcasts", url: "https://podcasts.apple.com/us/podcast/what-the-ai/id1777893782" },
      { name: "Spotify", url: "https://open.spotify.com/show/45xNoJzGTnRsi3pzkb1uUM" },
      { name: "YouTube", url: "https://www.youtube.com/@whattheainews" },
    ],
  },
  {
    key: "backbone",
    name: "Backbone",
    cadence: "Monthly",
    cohost: "with Cyrus Mistry",
    blurb:
      "Most tech stories skip from invention to winner. Backbone tells the messy middle: who resisted and why, what had to be built first, and what changed once the technology disappeared into the background.",
    site: "https://backbone.fm",
    feed: "https://feeds.transistor.fm/backbone",
    accent: "var(--azure)",
    bg: "#0F1A2E",
    fg: "#EFE8D8",
    muted: "#A9B2C3",
    listen: [
      { name: "Apple Podcasts", url: "https://podcasts.apple.com/podcast/backbone/id6820278623" },
      { name: "Spotify", url: "https://open.spotify.com/show/23YcuNl0XLA3wWaGX78HL6" },
      { name: "YouTube", url: "https://www.youtube.com/@backbonepod" },
    ],
  },
];
