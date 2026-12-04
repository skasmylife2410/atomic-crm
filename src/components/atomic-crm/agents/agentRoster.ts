import {
  Footprints,
  Hammer,
  Handshake,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface AgentProfile {
  id: string;
  name: string;
  /** What it does, in one line a non-technical owner understands. */
  does: string;
  /** An example request, shown as the placeholder of the Ask box. */
  example: string;
  /** The skill the worker runs for this agent. */
  skill: string;
  Icon: LucideIcon;
}

/** The team. Each agent is a skill the worker runs on the requests queued for it. */
export const AGENTS: AgentProfile[] = [
  {
    id: "scout",
    name: "Scout",
    does: "Finds new businesses near you and adds them to Prospects, marked by website and number.",
    example: "20 nail salons within 3 miles of 60638 with no website",
    skill: "killer-prospector",
    Icon: Footprints,
  },
  {
    id: "builder",
    name: "Builder",
    does: "Builds a sample website for a business and saves it under Websites with a short link.",
    example:
      "A sample site for Rosa's Bakery, warm colors, Spanish and English",
    skill: "killer-demo-builder",
    Icon: Hammer,
  },
  {
    id: "closer",
    name: "Closer",
    does: "Writes the pitch for one business: door script, follow-up texts, answers to objections, which plan to offer.",
    example: "Pitch kit for Glam Nails before Friday's visit",
    skill: "killer-pitch-kit",
    Icon: Handshake,
  },
  {
    id: "polish",
    name: "Polish",
    does: "Reviews a screen or a sample site so it looks designed, not generated, and fixes what it finds.",
    example: "Review the Rosa's Bakery sample on a phone",
    skill: "unslop",
    Icon: Sparkles,
  },
];

export const agentById = (id: string) => AGENTS.find((a) => a.id === id);
