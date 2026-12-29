import type {
  Article, Assessment, Brand, Catalog, Credential, EngineManifest, Experience, Faq, Finder,
  Practice, PracticeId, Process, Project, Radar, Service, Site,
  SkillCategory, Track, Trust,
} from './schema';
import assessmentJson from './assessment.json';
import brandJson from './brand.json';
import credentialsJson from './credentials.json';
import engineJson from './engine.json';
import experienceJson from './experience.json';
import faqsJson from './faqs.json';
import finderJson from './finder.json';
import insightsJson from './insights.json';
import processJson from './process.json';
import projectsJson from './projects.json';
import radarJson from './radar.json';
import capabilitiesJson from './capabilities.json';
import siteJson from './site.json';
import skillsJson from './skills.json';
import taxonomyJson from './taxonomy.json';
import trustJson from './trust.json';

/**
 * The site's content layer. Every page imports from here and nothing imports the JSON directly,
 * so types and derived values live in exactly one place.
 *
 * The casts below are safe because `npm run build` runs `check:content` first, which parses every
 * file against the Zod schemas in schema.ts (see validate.ts). Keeping Zod out of this module is
 * what stops ~26 kB of validation code reaching the browser.
 */
const site = siteJson as Site;
const brand = brandJson as Brand;
const taxonomy = taxonomyJson as { industry: string[]; platform: string[]; engagement: string[] };
const experience = experienceJson as Experience[];
const projects = projectsJson as Project[];
const catalog = capabilitiesJson as Catalog;
const skills = skillsJson as SkillCategory[];
const credentials = credentialsJson as Credential[];
const faqs = faqsJson as Faq[];
const finder = finderJson as unknown as Finder;
const assessment = assessmentJson as Assessment;
const process = processJson as Process;
const radar = radarJson as Radar;
const insights = (insightsJson as Article[]).slice().sort((a, b) => b.date.localeCompare(a.date));
const trust = trustJson as Trust;
const engine = engineJson as EngineManifest;

// ---- Derived values, computed once so pages never recompute or disagree ----

const sortedExperience = [...experience].sort((a, b) => b.startDate.localeCompare(a.startDate));
const careerStart = experience.reduce((min, e) => (e.startDate < min ? e.startDate : min), experience[0].startDate);

/** Whole years since the earliest recorded role, so the figure cannot drift from the data. */
const yearsExperience = Math.floor(
  (Date.now() - new Date(`${careerStart}-01T00:00:00Z`).getTime()) / (365.25 * 24 * 3600 * 1000),
);

/** Practices ready to show. Draft ones stay out of the nav, routes and every section. */
const publishedPractices = site.practices.filter((p) => !p.draft);
const isPublished = (id: PracticeId) => publishedPractices.some((p) => p.id === id);

const { tracks, services } = catalog;

const trackById = (id: string): Track | undefined => tracks.find((t) => t.id === id);
const serviceById = (id: string): Service | undefined => services.find((s) => s.id === id);
const articleById = (id: string): Article | undefined => insights.find((a) => a.id === id);

const tracksFor = (practice: PracticeId): Track[] => tracks.filter((t) => t.practice === practice);
const servicesForTrack = (track: string): Service[] => services.filter((s) => s.track === track);
const servicesFor = (practice: PracticeId): Service[] =>
  tracksFor(practice).flatMap((t) => servicesForTrack(t.id));

const projectsFor = (practice: PracticeId): Project[] => projects.filter((p) => p.practice === practice);
const projectsForTrack = (track: string): Project[] => projects.filter((p) => p.tracks.includes(track));
const practice = (id: PracticeId): Practice => {
  const found = site.practices.find((p) => p.id === id);
  if (!found) throw new Error(`No practice "${id}" in site.json`);
  return found;
};

/** Values that fill route parameters; shared by the router and static emission. */
const collections = {
  practices: publishedPractices.map((p) => p.id),
  tracks: tracks.map((t) => t.id),
  articles: insights.map((a) => a.id),
};

export const content = {
  brand,
  site,
  taxonomy,
  experience: sortedExperience,
  projects,
  tracks,
  services,
  capabilities: services,
  skills,
  credentials,
  faqs,
  finder,
  assessment,
  process,
  radar,
  insights,
  trust,
  engine,
  collections,
  derived: {
    yearsExperience,
    currentRole: sortedExperience.find((e) => e.current) ?? sortedExperience[0],
    education: credentials.filter((c) => c.kind === 'education'),
    certifications: credentials.filter((c) => c.kind === 'certification'),
    platformCount: taxonomy.platform.length,
  },
  publishedPractices,
  isPublished,
  trackById,
  serviceById,
  capabilityById: serviceById,
  articleById,
  tracksFor,
  servicesFor,
  servicesForTrack,
  projectsFor,
  projectsForTrack,
  practice,
} as const;

export type {
  Article, ArticleBlock, Assessment, Brand, Catalog, Credential, EngineManifest, Experience, Faq,
  FeatureKey, Finder, FinderQuestion, PageId, Practice, PracticeId, Process, ProcessPhase, Project,
  Radar, RadarItem, Route, Service, SkillCategory, SkillLevel, Site, Track, Trust,
  Capability,
} from './schema';
