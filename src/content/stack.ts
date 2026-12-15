// The stack shown as icons in the ticker, in the order they scroll past. Icons come from
// Simple Icons (CC0). Each entry is something used in the projects on this site, in the
// public GitHub repos, or to build this site itself. To add one, find its export at
// simpleicons.org (e.g. siDocker) and give it a name if the icon's own title isn't the
// one you want to show.

import {
  siCapacitor,
  siCss,
  siElectron,
  siExpress,
  siGit,
  siGithub,
  siGreensock,
  siHtml5,
  siIonic,
  siJavascript,
  siJest,
  siLivekit,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siReact,
  siRedis,
  siShadcnui,
  siSocketdotio,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
  siAntdesign,
  type SimpleIcon,
} from "simple-icons";

export type StackItem = { name: string; icon: SimpleIcon };

const item = (icon: SimpleIcon, name = icon.title): StackItem => ({ name, icon });

export const stack: StackItem[] = [
  item(siTypescript),
  item(siReact),
  item(siNextdotjs),
  item(siNodedotjs),
  item(siIonic),
  item(siCapacitor),
  item(siElectron),
  item(siPostgresql),
  item(siMongodb),
  item(siRedis),
  item(siSocketdotio),
  item(siLivekit),
  item(siTailwindcss),
  item(siShadcnui),
  item(siGreensock, "GSAP"),
  item(siExpress),
  item(siVite),
  item(siJest),
  item(siAntdesign),
  item(siJavascript),
  item(siHtml5),
  item(siCss),
  item(siGit),
  item(siGithub),
  item(siVercel),
];
