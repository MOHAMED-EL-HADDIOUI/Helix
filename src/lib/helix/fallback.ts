import type { HelixPlan, Playbook } from "./types";

export function fallbackPlan(
  goal: string,
  playbook: Playbook | undefined,
  budget: number,
  brand: string,
): HelixPlan {
  const id = playbook?.id ?? "custom";
  if (id === "campaign") return campaignPlan(goal, budget, brand);
  if (id === "compete") return competePlan(goal, budget, brand);
  if (id === "content") return contentPlan(goal, budget, brand);
  if (id === "incident") return incidentPlan(goal, budget, brand);
  if (id === "hiring") return hiringPlan(goal, budget, brand);
  return customPlan(goal, budget, brand);
}

function campaignPlan(goal: string, budget: number, brand: string): HelixPlan {
  return {
    title: "Product campaign",
    summary:
      "A 14-day launch loop across owned email, public social, and paid search/retarget. Capital splits 45 / 30 / 25. Two human checkpoints: channel mix, then greenlight.",
    budgetLimit: budget,
    brandNotes: [
      brand,
      "No superlatives. No fake urgency. Claims need a source.",
    ],
    agents: [
      { role: "planner" },
      { role: "researcher" },
      { role: "analyst" },
      { role: "budget" },
      { role: "brand" },
      { role: "writer" },
      { role: "email" },
      { role: "social" },
      { role: "ads" },
      { role: "risk" },
      { role: "ops" },
    ],
    steps: [
      {
        agentRole: "planner",
        title: "Frame the operating thesis",
        detail: "Compress the brief into a single bet the rest of the swarm can execute.",
        kind: "work",
        output:
          "Bet: convert existing intent before buying new attention. Primary offer is a 14-day operator trial, not a feature dump. North-star: 180 qualified activations at CAC ≤ $220. Kill criteria: paid CAC > $420 for two consecutive days.",
      },
      {
        agentRole: "researcher",
        title: "Map ICP and channel reality",
        detail: "Open-web pass on buyer, rivals, and where they already listen.",
        kind: "tool",
        tool: { name: "browser.search", target: "B2B ops buyers · channel mix 2026" },
        output:
          "Buyer: Head of Ops / founder-operator at 20–150 person B2B teams. They live in inbox and LinkedIn; X is secondary; TikTok is noise. Rivals over-index on paid social with soft creative. White space: direct, numbered operator notes — not manifesto posts.",
      },
      {
        agentRole: "analyst",
        title: "Size the bet",
        detail: "Translate ICP into volume, CAC bands, and a two-week forecast.",
        kind: "work",
        output:
          "Addressable in two weeks: ~9k in-market contacts (owned 2.4k, paid 6.6k). Conversion ladder 8% → 22% → 31% (open / click / activate). Email carries 58% of activations at near-zero CAC. Paid is a top-up, not the engine.",
      },
      {
        agentRole: "budget",
        title: "Allocate the purse",
        detail: "Lock a channel split that can survive a paid miss.",
        kind: "work",
        spend: 0,
        output: `Split on $${budget.toLocaleString()}: 45% email production & tools, 30% social (organic + light boost), 25% paid search/retarget. Hold 8% as a heal reserve. Paid is capped; it does not steal from owned.`,
      },
      {
        agentRole: "planner",
        title: "Approve the channel mix",
        detail: "Human checkpoint before any public artifact is cut.",
        kind: "checkpoint",
        checkpoint: {
          question: "Lock this mix: 45% email, 30% social, 25% paid — with paid capped?",
          context:
            "Owned channels carry the plan. Paid is a top-up. If you kill paid, the swarm will shift the 25% into email depth and a longer organic runway.",
          options: ["Lock mix", "Kill paid, deepen owned", "Raise paid to 40%"],
        },
      },
      {
        agentRole: "brand",
        title: "Lock voice and forbidden claims",
        detail: "Publish the guardrail card every writer inherits.",
        kind: "work",
        output: `Voice: ${brand} Short sentences. Numbers over adjectives. Forbidden: 'revolutionary', 'game-changing', 'limited time' without a real constraint. Every performance claim cites the analyst note.`,
      },
      {
        agentRole: "writer",
        title: "Write the spine",
        detail: "One narrative, three angles, reusable across channels.",
        kind: "work",
        output:
          "Spine: 'Stop piloting tools. Start running an operator.' Angle A — time returned (hours, not features). Angle B — swarm vs. copilot (autonomy with checkpoints). Angle C — lean-team leverage. CTA is a 14-day trial with a named operator, not a waitlist.",
      },
      {
        agentRole: "email",
        title: "Cut the five-letter sequence",
        detail: "Owned cadence: announce, proof, objection, invite, last call.",
        kind: "tool",
        tool: { name: "email.compose", target: "sequence.launch.v1" },
        spend: Math.round(budget * 0.12),
        output:
          "Seq L-01 to L-05 drafted. Subject lines are factual ('Your operator is live', 'What 14 days actually did'). Preview text carries the number. Unsubscribe copy is plain. Send window: Tue/Thu 09:40 local.",
      },
      {
        agentRole: "social",
        title: "Schedule the public beat",
        detail: "Fourteen days of posts that inherit the spine, not a campaign hashtag.",
        kind: "tool",
        tool: { name: "social.schedule", target: "linkedin + x · 14 days" },
        spend: Math.round(budget * 0.18),
        output:
          "22 posts queued. LinkedIn: operator notes with one number. X: short fragments of the same notes, never threads of hype. No stock photography. First three posts are already-on-brand; boost only the second if saves > 1.8%.",
      },
      {
        agentRole: "ads",
        title: "Preview paid creative",
        detail: "Three variants. Search + retarget only — no cold social prospecting.",
        kind: "tool",
        tool: { name: "ads.preview", target: "search + retarget · 3 variants" },
        spend: Math.round(budget * 0.22),
        output:
          "V1 search: query-matched 'operator platform' — headline is the kill-criteria number. V2 retarget: spine sentence + trial CTA. V3 proof: a single activation chart, no faces. Daily cap set so a spike cannot burn the heal reserve.",
      },
      {
        agentRole: "risk",
        title: "Paid CAC vs. voice tension",
        detail: "Predictive alert: paid creative will try to outrun the brand card.",
        kind: "alert",
        riskTitle: "Paid CAC vs. brand voice",
        output:
          "Watch: auction pressure will tempt longer headlines and urgency. If CTR > 4% with conversion < 0.6%, creative is cheap attention, not intent. Tripwire wired to Vale and Ives.",
      },
      {
        agentRole: "ops",
        title: "Heal a policy rejection",
        detail: "Ads V3 flagged for 'unsubstantiated performance'. Rewrite without waiting.",
        kind: "heal",
        output:
          "V3 rejected on the chart claim. Arden stripped the axis labels that implied a guarantee, cited Quin’s forecast as a model not a result, and resubmitted. Time to heal: 11 minutes. Reserve untouched.",
      },
      {
        agentRole: "planner",
        title: "Greenlight launch",
        detail: "Human checkpoint. After this the swarm ships, it does not workshop.",
        kind: "checkpoint",
        checkpoint: {
          question: "Greenlight the 14-day launch with current artifacts?",
          context:
            "Email sequence, social beat, and paid V1–V3 (healed) are ready. Brand score is holding. Risk tripwire is live.",
          options: ["Greenlight", "Hold 24h for another proof point", "Ship owned only"],
        },
      },
      {
        agentRole: "analyst",
        title: "File the launch report",
        detail: "What shipped, what it cost, what to watch in week one.",
        kind: "work",
        output:
          "Shipped: 5 emails, 22 posts, 3 paid variants. Capital committed within cap. Week-one watch: email activate rate, paid CAC daily, brand-score drift if Vale iterates. Next human gate: day 5 if CAC > $300.",
      },
    ],
    risks: [
      {
        level: "medium",
        title: "Paid CAC vs. brand voice",
        detail:
          "Auction pressure will push copy off-voice. Tripwire: CTR up, conversion flat.",
      },
      {
        level: "low",
        title: "Inbox fatigue",
        detail: "Five letters in 14 days is dense. Skip L-05 if L-03 reply rate < 0.4%.",
      },
      {
        level: "high",
        title: "Budget overrun on retarget",
        detail: "Retarget frequency caps must hold or the 25% paid slice evaporates on day 4.",
      },
    ],
  };
}

function competePlan(goal: string, budget: number, brand: string): HelixPlan {
  return {
    title: "Competitive teardown",
    summary:
      "Three-rival teardown in a week. Research and analysis first, a single checkpoint before the brief is circulated.",
    budgetLimit: budget,
    brandNotes: [brand, "No trash-talk. Compare mechanisms, not personalities."],
    agents: [
      { role: "planner" },
      { role: "researcher" },
      { role: "analyst" },
      { role: "brand" },
      { role: "writer" },
      { role: "risk" },
    ],
    steps: [
      {
        agentRole: "planner",
        title: "Name the three rivals",
        detail: "Lock the set so research does not wander.",
        kind: "work",
        output:
          "Set: (1) the copilot incumbent, (2) the workflow-automation suite, (3) the agency-shaped 'done for you' shop. Question: where does an autonomous operator sit that none of them can occupy without breaking their model?",
      },
      {
        agentRole: "researcher",
        title: "Pull public signal",
        detail: "Pricing pages, changelogs, job posts, and recent campaigns.",
        kind: "tool",
        tool: { name: "browser.search", target: "rival pricing · changelog · hiring" },
        output:
          "Incumbent prices seats, not outcomes. Suite is bundling AI into existing SKUs — a feature, not a motion. Agency shop sells hours dressed as retainers. All three hired prompt engineers; none hired operators.",
      },
      {
        agentRole: "analyst",
        title: "Score the wedge",
        detail: "Table: motion, buyer, price, switching cost, tell.",
        kind: "work",
        output:
          "Wedge is accountability with a human checkpoint. Copilots refuse liability; suites hide in the bundle; agencies cannot productize. Switching cost is low if we inherit existing tools rather than replace them.",
      },
      {
        agentRole: "risk",
        title: "Legal on named comparison",
        detail: "Alert: circulating named rival claims without citations.",
        kind: "alert",
        riskTitle: "Named-comparison liability",
        output:
          "Do not ship screenshots of rival pricing without capture date. Do not claim 'only' or 'first'. Keep the brief internally sourced until counsel clears the public version.",
      },
      {
        agentRole: "planner",
        title: "Approve the wedge",
        detail: "Human checkpoint before the brief is written.",
        kind: "checkpoint",
        checkpoint: {
          question: "Is the wedge 'autonomous operator with human checkpoints' the one we brief?",
          context:
            "Alternatives: compete on price (weak), or on model quality (unwinnable). The operator frame is the only one the swarm can defend with product truth.",
          options: ["Brief this wedge", "Reframe around price", "Hold for more signal"],
        },
      },
      {
        agentRole: "brand",
        title: "Tone the comparison",
        detail: "How we speak about other products.",
        kind: "work",
        output: `Rule: ${brand} Describe what they optimize for, then what we optimize for. Never 'they fail'. Public copy uses category language until the internal brief is cleared.`,
      },
      {
        agentRole: "writer",
        title: "File the positioning brief",
        detail: "Two pages. GTM can act this week.",
        kind: "work",
        spend: Math.round(budget * 0.15),
        output:
          "Brief filed: category line, three-rival table, wedge, proof we already have, proof we still need, and the sentences sales may not say. Appendix: source log with dates.",
      },
      {
        agentRole: "analyst",
        title: "Recommend the first public proof",
        detail: "One artifact that makes the wedge visible.",
        kind: "work",
        output:
          "Ship a public mission replay (anonymized) showing a checkpoint, a heal, and a budget cap. That single artifact does more than a feature page. Cost: within remaining research budget.",
      },
    ],
    risks: [
      {
        level: "high",
        title: "Named-comparison liability",
        detail: "Internal brief may name names; public artifacts may not — yet.",
      },
      {
        level: "low",
        title: "Stale pricing",
        detail: "Rival SKUs move. Capture dates are mandatory.",
      },
    ],
  };
}

function contentPlan(goal: string, budget: number, brand: string): HelixPlan {
  return {
    title: "Content engine",
    summary:
      "One thesis, fourteen days of output. Brand holds veto. Writer, social, and email share a spine.",
    budgetLimit: budget,
    brandNotes: [brand, "One idea per piece. No listicles of features."],
    agents: [
      { role: "planner" },
      { role: "researcher" },
      { role: "brand" },
      { role: "writer" },
      { role: "email" },
      { role: "social" },
      { role: "risk" },
    ],
    steps: [
      {
        agentRole: "planner",
        title: "Name the thesis",
        detail: "A sentence the whole engine will orbit.",
        kind: "work",
        output:
          "Thesis: 'Autonomy without a checkpoint is just unsupervised spend.' Every piece demonstrates a checkpoint, a heal, or a killed line-item — never a feature tour.",
      },
      {
        agentRole: "researcher",
        title: "Find proof already in the world",
        detail: "What operators already complain about in public.",
        kind: "tool",
        tool: { name: "browser.search", target: "ops leads on AI spend waste" },
        output:
          "Recurring complaint: copilots draft, humans still run the motion. Secondary: 'AI budget with no owner'. We can answer both without inventing a persona.",
      },
      {
        agentRole: "brand",
        title: "Issue the veto card",
        detail: "What the engine is not allowed to sound like.",
        kind: "work",
        output: `Veto: ${brand} No 'thought leadership'. No carousels of platitudes. Titles are sentences. If a draft could run with the logo swapped, kill it.`,
      },
      {
        agentRole: "writer",
        title: "Cut the long-form",
        detail: "One 1,400-word essay that seeds the rest.",
        kind: "work",
        spend: Math.round(budget * 0.2),
        output:
          "Essay: 'The operator is the product'. Structure: scene (a missed checkpoint), mechanism (swarm + human gate), numbers (what we refuse to spend), invite. Pull-quotes marked for Reed and Nia.",
      },
      {
        agentRole: "planner",
        title: "Approve the essay",
        detail: "Brand veto sits with the human, not the writer.",
        kind: "checkpoint",
        checkpoint: {
          question: "Ship this essay as the spine of the two-week engine?",
          context:
            "Social and email will only remix this piece. A rewrite now is cheap; a rewrite on day 9 is not.",
          options: ["Ship it", "Tighten the mechanism section", "Kill and re-thesis"],
        },
      },
      {
        agentRole: "email",
        title: "Newsletter from the essay",
        detail: "One letter, two beats, no dump of the full piece.",
        kind: "tool",
        tool: { name: "email.compose", target: "newsletter.weeklies.12" },
        spend: Math.round(budget * 0.1),
        output:
          "Letter is 280 words. Opens on the missed checkpoint. Links the essay once. Closes with a question to reply to — not a CTA stack.",
      },
      {
        agentRole: "social",
        title: "Atomize the public beat",
        detail: "Ten posts that do not require the essay, but reward it.",
        kind: "tool",
        tool: { name: "social.schedule", target: "10 posts · 14 days" },
        spend: Math.round(budget * 0.15),
        output:
          "Ten posts queued. Each is a complete thought. Three are charts (Quin-sourced). No 'thread incoming'. First comment on LinkedIn is the essay link, not the post body.",
      },
      {
        agentRole: "risk",
        title: "Saminess across the engine",
        detail: "Alert if every artifact repeats the same sentence.",
        kind: "alert",
        riskTitle: "Thesis fatigue",
        output:
          "Tripwire: if three consecutive posts share a sentence with the essay lede, Reed must cut a new fragment. Variety is a brand requirement, not a vanity metric.",
      },
    ],
    risks: [
      {
        level: "medium",
        title: "Thesis fatigue",
        detail: "One thesis can flatten into a slogan. Force new fragments.",
      },
      {
        level: "low",
        title: "Unsourced charts",
        detail: "Social charts must cite Quin or they do not ship.",
      },
    ],
  };
}

function incidentPlan(goal: string, budget: number, brand: string): HelixPlan {
  return {
    title: "Incident response",
    summary:
      "Partial API outage on checkout. Contain, tell the truth, heal, report. Humans approve anything customers see.",
    budgetLimit: budget,
    brandNotes: [brand, "No 'sorry for the inconvenience'. State impact and ETA."],
    agents: [
      { role: "ops" },
      { role: "risk" },
      { role: "planner" },
      { role: "writer" },
      { role: "email" },
      { role: "social" },
      { role: "analyst" },
      { role: "brand" },
    ],
    steps: [
      {
        agentRole: "ops",
        title: "Contain checkout",
        detail: "Fail closed on the broken path; keep read-only status up.",
        kind: "tool",
        tool: { name: "code.exec", target: "checkout.circuit_breaker.enable" },
        output:
          "Circuit open on /checkout/confirm. Status page flipped to 'degraded'. Read paths healthy. Error budget for the window: 14 minutes so far.",
      },
      {
        agentRole: "risk",
        title: "Score blast radius",
        detail: "Who is stuck, what money is in flight, what not to say yet.",
        kind: "alert",
        riskTitle: "In-flight payments",
        output:
          "1,104 sessions in the confirm step. 62 payments authorized, not captured. Do not tweet 'all payments safe' until capture reconciliation finishes.",
      },
      {
        agentRole: "planner",
        title: "Set the comms ladder",
        detail: "Status page, then email to affected, then public — in that order.",
        kind: "work",
        output:
          "Ladder: (1) status, live now (2) email to in-flight sessions (3) public social only after capture is reconciled. No blog post during the incident.",
      },
      {
        agentRole: "writer",
        title: "Draft customer copy",
        detail: "Impact, what we did, what they should do, next update time.",
        kind: "work",
        output: `Draft: checkout confirm is paused. Payments authorized in the last 40 minutes are held, not lost. Next update in 30 minutes. Voice check against: ${brand}`,
      },
      {
        agentRole: "brand",
        title: "Approve external copy",
        detail: "Human checkpoint. Nothing leaves without this.",
        kind: "checkpoint",
        checkpoint: {
          question: "Send the customer email and keep social silent until capture is clean?",
          context:
            "62 payments are authorized-not-captured. A public post that over-promises will have to be walked back.",
          options: ["Send email, hold social", "Send both now", "Hold all customer comms"],
        },
      },
      {
        agentRole: "email",
        title: "Notify affected sessions",
        detail: "Only the 1,104 — not the whole list.",
        kind: "tool",
        tool: { name: "email.send", target: "segment:checkout_inflight" },
        spend: 400,
        output:
          "1,104 sent. 0 bounces in first 3 minutes. Support queue templated with the same paragraph so replies match.",
      },
      {
        agentRole: "ops",
        title: "Heal the confirm path",
        detail: "Bad retry stormed the payment client. Patch and close the circuit.",
        kind: "heal",
        tool: { name: "code.exec", target: "payments.client.retry_budget" },
        output:
          "Root: unbounded retries on a 504. Patch: retry budget of 2 with jitter. Circuit closed. Canaries green. Capture recon: 62/62 matched.",
      },
      {
        agentRole: "social",
        title: "Post the all-clear",
        detail: "One post. Link the status page, not a thread.",
        kind: "tool",
        tool: { name: "social.publish", target: "x + linkedin · incident close" },
        output:
          "Posted: confirm path restored. Held payments captured. Post-incident report tomorrow. No emoji, no 'we take this seriously' padding.",
      },
      {
        agentRole: "analyst",
        title: "File the incident report",
        detail: "Timeline, cause, customer impact, what changes Monday.",
        kind: "work",
        output:
          "SEV-2. 41 minutes degraded. 0 lost captures. Change: retry budgets on all money-path clients. Follow-up owner: Arden. Customer-facing report scheduled 10:00.",
      },
    ],
    risks: [
      {
        level: "high",
        title: "In-flight payments",
        detail: "Do not claim 'all safe' before capture reconciliation.",
      },
      {
        level: "medium",
        title: "Support drift",
        detail: "If support copy diverges from the email, we look uncoordinated.",
      },
    ],
  };
}

function hiringPlan(goal: string, budget: number, brand: string): HelixPlan {
  return {
    title: "Hiring sprint",
    summary:
      "Founding ops lead in two weeks. Score the role, source, sequence outreach that sounds like us.",
    budgetLimit: budget,
    brandNotes: [brand, "No 'rockstar'. No 'fast-paced family'."],
    agents: [
      { role: "planner" },
      { role: "researcher" },
      { role: "brand" },
      { role: "writer" },
      { role: "email" },
      { role: "analyst" },
      { role: "risk" },
    ],
    steps: [
      {
        agentRole: "planner",
        title: "Score the role",
        detail: "What this person must have done, not who they must be.",
        kind: "work",
        output:
          "Must: owned an ops motion with budget authority; written a postmortem; hired at least one person. Nice: GTM-adjacent. Anti: people who have only managed a tool, never a motion.",
      },
      {
        agentRole: "researcher",
        title: "Source the first thirty",
        detail: "Public profiles that match the score, not keyword soup.",
        kind: "tool",
        tool: { name: "browser.search", target: "ops leads · series A-C · postmortems" },
        output:
          "30 names. 11 have written in public about incidents or process. Those 11 go first. The rest wait on a second pass.",
      },
      {
        agentRole: "brand",
        title: "Ban the clichés",
        detail: "Outreach will be read as the company.",
        kind: "work",
        output: `Banned: rockstar, ninja, family, hustle, 'wear many hats'. Required: ${brand} State the motion, the budget, the first 90 days.`,
      },
      {
        agentRole: "writer",
        title: "Write the outreach spine",
        detail: "One letter, three variants by background.",
        kind: "work",
        output:
          "Spine: we run operators, not copilots; this role owns the motion; here is the first problem they would inherit. Variants: incident-shaped, GTM-shaped, finance-shaped. 120–160 words.",
      },
      {
        agentRole: "planner",
        title: "Approve outreach",
        detail: "Human checkpoint before 11 inboxes are touched.",
        kind: "checkpoint",
        checkpoint: {
          question: "Send the 11-person first wave with the incident-shaped variant as default?",
          context:
            "The other 19 wait. Recruiter spend stays in reserve until wave-one reply rate is known.",
          options: ["Send wave one", "Rewrite tighter", "Hold for a public job post first"],
        },
      },
      {
        agentRole: "email",
        title: "Sequence wave one",
        detail: "Day 0, day 4 bump, stop.",
        kind: "tool",
        tool: { name: "email.compose", target: "sequence.hire.ops.wave1" },
        spend: 600,
        output:
          "11 queued. Bump is a single sentence plus a different proof. No third touch. Tracking is first-party, not a pixel farm.",
      },
      {
        agentRole: "risk",
        title: "Inbound mismatch",
        detail: "Alert if the public post attracts the anti-profile.",
        kind: "alert",
        riskTitle: "Role tourism",
        output:
          "If a public post goes up, filter for budget authority in the first reply. Otherwise the pipeline fills with tool administrators.",
      },
      {
        agentRole: "analyst",
        title: "Wave-one scoreboard",
        detail: "What good looks like by day 10.",
        kind: "work",
        output:
          "Target: 4 replies, 2 conversations, 1 onsite. If replies < 2, rewrite — do not buy more names. Remaining budget held for the onsite, not a job-board blast.",
      },
    ],
    risks: [
      {
        level: "medium",
        title: "Role tourism",
        detail: "A fluffy public post will drown the pipeline in the anti-profile.",
      },
      {
        level: "low",
        title: "Over-touch",
        detail: "A third email turns brand into spam. Hard stop after the bump.",
      },
    ],
  };
}

function customPlan(goal: string, budget: number, brand: string): HelixPlan {
  const clipped = goal.trim().slice(0, 180) || "the stated goal";
  return {
    title: "Custom operation",
    summary: `A compact operator loop for: ${clipped}`,
    budgetLimit: budget,
    brandNotes: [brand],
    agents: [
      { role: "planner" },
      { role: "researcher" },
      { role: "analyst" },
      { role: "writer" },
      { role: "risk" },
      { role: "ops" },
      { role: "brand" },
    ],
    steps: [
      {
        agentRole: "planner",
        title: "Reframe the brief",
        detail: "Turn the goal into a bet, a kill criterion, and owners.",
        kind: "work",
        output: `Bet: ${clipped}. Kill criterion: no material progress within the first four steps. Owners assigned from the standing roster. Brand constraint in force: ${brand}`,
      },
      {
        agentRole: "researcher",
        title: "Gather the facts that change the plan",
        detail: "Open-web pass scoped to the brief, not a general briefing.",
        kind: "tool",
        tool: { name: "browser.search", target: clipped },
        output:
          "Signal compressed to what would change Mira’s sequence. Out of scope discarded. Three facts flagged for Quin to quantify.",
      },
      {
        agentRole: "analyst",
        title: "Quantify the constraint",
        detail: "Budget, time, and what 'done' means in numbers.",
        kind: "work",
        output: `Working budget $${budget.toLocaleString()}. Done means a reversible artifact plus a human gate, not a slide. Unpriced work is cut.`,
      },
      {
        agentRole: "risk",
        title: "Name the thing that will fail first",
        detail: "Predictive alert before execution starts.",
        kind: "alert",
        riskTitle: "Unscoped execution",
        output:
          "Most likely failure: the swarm starts producing artifacts before the human has locked the bet. Checkpoint is mandatory.",
      },
      {
        agentRole: "planner",
        title: "Lock the bet",
        detail: "Human checkpoint. After this, the swarm executes.",
        kind: "checkpoint",
        checkpoint: {
          question: "Lock this bet and let the swarm produce the first artifacts?",
          context: clipped,
          options: ["Lock and execute", "Reframe the bet", "Abort"],
        },
      },
      {
        agentRole: "writer",
        title: "Produce the first artifact",
        detail: "A brief the rest of the motion can inherit.",
        kind: "work",
        spend: Math.round(budget * 0.1),
        output:
          "One-page operator brief: bet, audience, constraints, first three actions, and the sentence we will not say.",
      },
      {
        agentRole: "brand",
        title: "Check the artifact against voice",
        detail: "Veto or pass.",
        kind: "work",
        output: `Pass with nits. Voice remains: ${brand} No inflated claims added during drafting.`,
      },
      {
        agentRole: "ops",
        title: "Heal scope drift",
        detail: "A step tried to expand into a second workstream. Kill it.",
        kind: "heal",
        output:
          "Drift detected in the artifact appendix. Arden cut the appendix, filed it as a later mission, and kept this loop single-threaded.",
      },
      {
        agentRole: "analyst",
        title: "Close the loop",
        detail: "What shipped, what it cost, what is now a new mission.",
        kind: "work",
        output:
          "Loop closed. Artifact in hand. Leftover budget returned. Appendix parked as a candidate mission, not hidden work.",
      },
    ],
    risks: [
      {
        level: "medium",
        title: "Unscoped execution",
        detail: "Without a locked bet the swarm will over-produce.",
      },
      {
        level: "low",
        title: "Scope drift",
        detail: "Appendix work must become its own mission or be killed.",
      },
    ],
  };
}
