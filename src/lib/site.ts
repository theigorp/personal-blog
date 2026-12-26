interface Project {
  name: string;
  year: number;
  /** One sentence: what it does and who it's for. */
  description: string;
  url: string;
  stack: string[];
}

interface SiteConfig {
  name: string;
  role: string;
  title: string;
  description: string;
  /** Canonical origin, without a trailing slash. */
  origin: string;
  links: { linkedin: string; github: string };
  /** The Currently card on Home. A row that is missing or empty is not shown. */
  currently: {
    workingAt?: string;
    building?: string;
    reading?: string;
    learning?: string;
    livingIn?: string;
  };
  /** At most three. While empty, the Projects page and its nav link don't exist. */
  projects: [] | [Project] | [Project, Project] | [Project, Project, Project];
  cv: {
    /** Path of the PDF under `public/`. */
    path: string;
    /** Month and year, e.g. "December 2026". Empty until the real CV is in place. */
    updated: string;
  };
  /** Build-time switches: changing one takes a commit and a deploy. */
  experiments: {
    endNudge: boolean;
    cvExperiment: boolean;
    projectsPage: boolean;
    pageTransitions: boolean;
  };
  /** View counts below this are hidden. */
  minViewsToShow: number;
  /** ISO date shown as "Last updated" on the Privacy page. */
  privacyLastUpdated: string;
  /** Empty until the Umami site exists; analytics stays off while it is. */
  umamiWebsiteId: string;
  /**
   * Public ID of the Remarkbox namespace. Remarkbox ties it to one exact hostname:
   * the workers.dev one until launch, then igorpavkovic.com, which needs its own.
   */
  remarkboxOwnerKey: string;
}

export const site: SiteConfig = {
  name: "Igor Pavkovic",
  role: "Fullstack Software Engineer",
  title: "Igor Pavkovic — Fullstack Engineer",
  description:
    "Notes on building SaaS products and the craft of software engineering, by fullstack engineer Igor Pavkovic.",
  origin: "https://igorpavkovic.com",
  links: {
    linkedin: "https://www.linkedin.com/in/theigorp",
    github: "https://github.com/theigorp",
  },
  currently: {},
  projects: [],
  cv: {
    path: "/cv.pdf",
    updated: "",
  },
  experiments: {
    endNudge: true,
    cvExperiment: true,
    projectsPage: true,
    pageTransitions: true,
  },
  minViewsToShow: 50,
  privacyLastUpdated: "2026-12-08",
  umamiWebsiteId: "ff9a8ef4-785d-4132-9c1b-44035f0f51bf",
  remarkboxOwnerKey: "dc8a9cda-2f28-4e03-859b-f8bd08c6c3ce",
};

export const hasProjectsPage = site.experiments.projectsPage && site.projects.length > 0;
