import { readFileSync } from 'node:fs';
import { z } from 'zod';
import {
  articleSchema, assessmentSchema, brandSchema, catalogSchema, credentialSchema, engineSchema,
  experienceSchema, faqSchema, finderSchema, processSchema, projectSchema,
  radarSchema, siteSchema, skillCategorySchema, taxonomySchema, trustSchema,
} from './schema';
import { GENERATED_PATHS } from '../components/iconPaths.generated';
import { LEGACY_PATHS } from '../components/iconPaths.legacy';
import { FEATURE_KEYS_RUNTIME } from '../engine/runtime/featureKeys';
import { FEATURE_KEYS } from './schemas/engine';
import { collectionsOf, concreteRoutes, enabledRoutes, EXPAND_PARAM, resolveUrl } from '../engine/routing/table';
import { paramNames } from '../engine/routing/match';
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

function parse<T extends z.ZodType>(schema: T, data: unknown, label: string): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  ${label}${issue.path.length ? `.${issue.path.join('.')}` : ''}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid content in ${label}.json:\n${issues}`);
  }
  return result.data;
}

const site = parse(siteSchema, siteJson, 'site');
const brand = parse(brandSchema, brandJson, 'brand');
const taxonomy = parse(taxonomySchema, taxonomyJson, 'taxonomy');
const experience = parse(z.array(experienceSchema).min(1), experienceJson, 'experience');
const projects = parse(z.array(projectSchema), projectsJson, 'projects');
const catalog = parse(catalogSchema, capabilitiesJson, 'capabilities');
const skills = parse(z.array(skillCategorySchema).min(1), skillsJson, 'skills');
const credentials = parse(z.array(credentialSchema), credentialsJson, 'credentials');
const faqs = parse(z.array(faqSchema), faqsJson, 'faqs');
const finder = parse(finderSchema, finderJson, 'finder');
const assessment = parse(assessmentSchema, assessmentJson, 'assessment');
const process = parse(processSchema, processJson, 'process');
const radar = parse(radarSchema, radarJson, 'radar');
const insights = parse(z.array(articleSchema).min(1), insightsJson, 'insights');
const trust = parse(trustSchema, trustJson, 'trust');
const engine = parse(engineSchema, engineJson, 'engine');

const problems: string[] = [];
const problem = (message: string) => problems.push(message);
const set = (ids: readonly string[]) => new Set(ids);

if ([...FEATURE_KEYS].sort().join() !== [...FEATURE_KEYS_RUNTIME].sort().join()) {
  problem('engine/runtime/featureKeys.ts and schemas/engine.ts FEATURE_KEYS list different feature flags');
}

const unique = (label: string, ids: readonly string[]) => {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) problem(`${label}: duplicate id "${id}"`);
    seen.add(id);
  }
};

const practiceIds = set(site.practices.map((practice) => practice.id));
const trackIds = set(catalog.tracks.map((track) => track.id));
const capabilityIds = set(catalog.services.map((service) => service.id));
const projectIds = set(projects.map((project) => project.id));

for (const project of projects) {
  if (!taxonomy.industry.includes(project.industry)) problem(`projects.${project.id}: unknown industry "${project.industry}"`);
  if (!taxonomy.engagement.includes(project.engagement)) problem(`projects.${project.id}: unknown engagement "${project.engagement}"`);
  for (const platform of project.platform) {
    if (!taxonomy.platform.includes(platform)) problem(`projects.${project.id}: unknown platform "${platform}"`);
  }
  if (!practiceIds.has(project.practice)) problem(`projects.${project.id}: unknown practice "${project.practice}"`);
  for (const track of project.tracks) if (!trackIds.has(track)) problem(`projects.${project.id}: unknown track "${track}"`);
}

for (const [label, items] of [
  ['experience', experience], ['projects', projects], ['tracks', catalog.tracks], ['capabilities', catalog.services],
  ['credentials', credentials], ['insights', insights],
] as const) unique(label, items.map((item) => item.id));

for (const track of catalog.tracks) {
  if (!practiceIds.has(track.practice)) problem(`tracks.${track.id}: unknown practice "${track.practice}"`);
  if (!catalog.services.some((service) => service.track === track.id)) problem(`tracks.${track.id}: has no capabilities`);
}
for (const capability of catalog.services) {
  if (!trackIds.has(capability.track)) problem(`capabilities.${capability.id}: unknown track "${capability.track}"`);
  for (const proof of capability.proofRefs) if (!projectIds.has(proof)) problem(`capabilities.${capability.id}: unknown proof reference "${proof}"`);
}
for (const project of projects) {
  for (const track of project.tracks) {
    if (!trackIds.has(track)) problem(`projects.${project.id}: unknown track "${track}"`);
  }
}

unique('finder.questions', finder.questions.map((question) => question.id));
const finderIds = set(catalog.services.map((service) => service.id));
if (!finderIds.has(finder.fallback)) problem(`finder.fallback: unknown capability "${finder.fallback}"`);
for (const question of finder.questions) {
  unique(`finder.${question.id}.options`, question.options.map((option) => option.id));
  for (const option of question.options) {
    for (const id of Object.keys(option.weights)) if (!finderIds.has(id)) problem(`finder.${question.id}.${option.id}: unknown capability "${id}"`);
  }
}
for (const capability of catalog.services) {
  if (!finder.questions.some((question) => question.options.some((option) => (option.weights[capability.id] ?? 0) > 0))) {
    problem(`finder: capability "${capability.id}" can never be recommended`);
  }
}

const dimensions = set(assessment.dimensions.map((dimension) => dimension.id));
unique('assessment.dimensions', assessment.dimensions.map((dimension) => dimension.id));
unique('assessment.questions', assessment.questions.map((question) => question.id));
for (const question of assessment.questions) {
  if (!dimensions.has(question.dimension)) problem(`assessment.${question.id}: unknown dimension "${question.dimension}"`);
}
for (const dimension of assessment.dimensions) {
  if (assessment.questions.filter((question) => question.dimension === dimension.id).length < 2) {
    problem(`assessment.${dimension.id}: needs at least two questions`);
  }
  if (!assessment.nextSteps.some((step) => step.dimension === dimension.id)) problem(`assessment.${dimension.id}: no next step`);
}
for (const step of assessment.nextSteps) {
  if (!dimensions.has(step.dimension)) problem(`assessment.nextSteps: unknown dimension "${step.dimension}"`);
  if (!finderIds.has(step.capabilityId)) problem(`assessment.nextSteps.${step.dimension}: unknown capability "${step.capabilityId}"`);
}
const levelMins = assessment.levels.map((level) => level.min);
if (levelMins[0] !== 0) problem('assessment.levels: the first level must start at 0');
if (levelMins.some((min, index) => index > 0 && min <= levelMins[index - 1])) problem('assessment.levels: min must ascend');

const weightSum = process.phases.reduce((total, phase) => total + phase.weight, 0);
if (Math.abs(weightSum - 1) > 0.001) problem(`process.phases: weights sum to ${weightSum.toFixed(3)}, expected 1`);
unique('process.phases', process.phases.map((phase) => phase.id));

const ringIds = set(radar.rings.map((ring) => ring.id));
const quadrantIds = set(radar.quadrants.map((quadrant) => quadrant.id));
unique('radar.items', radar.items.map((item) => item.id));
for (const item of radar.items) {
  if (!ringIds.has(item.ring)) problem(`radar.${item.id}: unknown ring "${item.ring}"`);
  if (!quadrantIds.has(item.quadrant)) problem(`radar.${item.id}: unknown quadrant "${item.quadrant}"`);
}
for (const article of insights) if (article.track && !trackIds.has(article.track)) problem(`insights.${article.id}: unknown track "${article.track}"`);

const iconNames = set([...Object.keys(LEGACY_PATHS), ...Object.keys(GENERATED_PATHS)]);
const checkIcon = (where: string, icon: string) => {
  if (!iconNames.has(icon)) problem(`${where}: unknown icon "${icon}"`);
};
for (const track of catalog.tracks) checkIcon(`tracks.${track.id}.icon`, track.icon);
for (const phase of process.phases) checkIcon(`process.${phase.id}.icon`, phase.icon);
for (const commitment of trust.commitments) checkIcon(`trust.${commitment.id}.icon`, commitment.icon);
for (const question of finder.questions) {
  for (const option of question.options) if (option.icon) checkIcon(`finder.${question.id}.${option.id}.icon`, option.icon);
}
for (const link of engine.nav.mobileBar) checkIcon(`engine.nav.mobileBar.${link.label}`, link.icon);

unique('engine.routes', engine.routes.map((route) => route.path));
const collections = collectionsOf(
  site.practices.filter((practice) => !practice.draft).map((practice) => practice.id),
  catalog.tracks.map((track) => track.id),
  insights.map((article) => article.id),
);
for (const route of engine.routes) {
  const names = paramNames(route.path);
  if (route.expand) {
    if (names.length !== 1 || names[0] !== EXPAND_PARAM[route.expand]) {
      problem(`engine.routes.${route.path}: expand "${route.expand}" needs exactly ":${EXPAND_PARAM[route.expand]}"`);
    }
  } else if (names.length) {
    problem(`engine.routes.${route.path}: parameterised routes must set "expand"`);
  }
}
const live = enabledRoutes(engine.routes, engine.features);
const checkTarget = (where: string, to: string) => {
  if (!resolveUrl(to, live, collections)) problem(`${where}: "${to}" does not resolve to an enabled route`);
};
for (const link of engine.nav.primary) checkTarget(`engine.nav.primary.${link.label}`, link.to);
for (const group of engine.nav.footer) for (const link of group.links) checkTarget(`engine.nav.footer.${group.title}.${link.label}`, link.to);
for (const link of engine.nav.mobileBar) checkTarget(`engine.nav.mobileBar.${link.label}`, link.to);
checkTarget('engine.nav.cta', engine.nav.cta.to);
checkTarget('engine.nav.secondaryCta', engine.nav.secondaryCta.to);
for (const practice of site.practices) checkTarget(`site.practices.${practice.id}.cta`, practice.cta.to);
if (!concreteRoutes(live, collections).length) problem('engine.routes: no concrete routes');

if (!engine.skins.presets.some((preset) => preset.id === engine.skins.default)) problem('engine.skins.default: not among presets');
const css = readFileSync(new URL('../styles/globals.css', import.meta.url), 'utf8');
for (const preset of engine.skins.presets) {
  if (preset.id !== engine.skins.default && !css.includes(`[data-skin='${preset.id}']`)) {
    problem(`engine.skins.${preset.id}: globals.css has no [data-skin='${preset.id}'] block`);
  }
}
if (engine.scheduling.endHour <= engine.scheduling.startHour) problem('engine.scheduling: endHour must follow startHour');
if (engine.scheduling.provider === 'link' && !engine.scheduling.link) problem('engine.scheduling: provider "link" needs a link');
unique('engine.scheduling.meetingTypes', engine.scheduling.meetingTypes.map((meeting) => meeting.id));

if (problems.length) throw new Error(`Content problems:\n${problems.map((message) => `  ${message}`).join('\n')}`);

export const validated = {
  brand, site, taxonomy, experience, projects, catalog, skills, credentials, faqs,
  finder, assessment, process, radar, insights, trust, engine, collections,
};
