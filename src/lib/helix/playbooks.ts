import type { Playbook } from "./types";

export const PLAYBOOKS: Playbook[] = [
  {
    id: "campaign",
    name: "Product campaign",
    brief: "Email, social, and paid — under budget, on-brand.",
    hint: "The default operator loop: plan, checkpoint, ship.",
    defaultGoal:
      "Launch a product campaign across email, social, and ads while staying under budget and brand guidelines.",
    defaultBudget: 25000,
  },
  {
    id: "compete",
    name: "Competitive teardown",
    brief: "Map rivals, isolate the wedge, brief the team.",
    hint: "Research-heavy. One checkpoint before the brief leaves the building.",
    defaultGoal:
      "Run a competitive teardown of our top three rivals and produce a positioning brief the GTM team can act on this week.",
    defaultBudget: 8000,
  },
  {
    id: "content",
    name: "Content engine",
    brief: "A two-week editorial machine from one thesis.",
    hint: "Writer-led. Brand holds the veto.",
    defaultGoal:
      "Stand up a two-week content engine from a single product thesis, covering long-form, social, and a newsletter without diluting voice.",
    defaultBudget: 6000,
  },
  {
    id: "incident",
    name: "Incident response",
    brief: "Contain, communicate, heal, report.",
    hint: "Ops and risk lead. Humans approve external copy.",
    defaultGoal:
      "Coordinate incident response for a partial API outage affecting checkout: contain impact, notify customers, and produce a post-incident report.",
    defaultBudget: 4000,
  },
  {
    id: "hiring",
    name: "Hiring sprint",
    brief: "Score a role, source, and sequence outreach.",
    hint: "Brand voice on every message. Budget is recruiter spend.",
    defaultGoal:
      "Run a two-week hiring sprint for a founding ops lead: score the role, source a shortlist, and sequence outreach that sounds like us.",
    defaultBudget: 5000,
  },
];

export function playbookById(id: string): Playbook | undefined {
  return PLAYBOOKS.find((p) => p.id === id);
}
