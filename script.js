const STORAGE_KEYS = {
  theme: "agentic-workflow-theme",
  apiKey: "agentic-workflow-openrouter-key",
};

const KIND_LABELS = {
  trigger: "Trigger",
  planner: "Planner",
  agent: "Agent",
  review: "Review",
  delivery: "Delivery",
};

const NODE_TYPE_LABELS = {
  trigger: "Trigger Node",
  data: "Data Node",
  ai: "AI Node",
  logic: "Logic Node",
  human: "Human Node",
  output: "Output Node",
};

const DEFAULT_NODE_META = {
  trigger: {
    nodeType: "trigger",
    app: "Webhook Trigger",
    operation: "Listen for incoming event",
    lane: "Capture",
  },
  planner: {
    nodeType: "data",
    app: "Context Loader",
    operation: "Fetch records and enrich state",
    lane: "Enrichment",
  },
  agent: {
    nodeType: "ai",
    app: "AI Agent",
    operation: "Reason and produce the next artifact",
    lane: "Reasoning",
  },
  review: {
    nodeType: "logic",
    app: "Rules Engine",
    operation: "Validate, branch, and escalate if needed",
    lane: "Control",
  },
  delivery: {
    nodeType: "output",
    app: "Delivery Node",
    operation: "Send the final result and log execution",
    lane: "Delivery",
  },
};

const textEntrySelector = [
  "textarea",
  "select",
  "[contenteditable='true']",
  "input[type='text']",
  "input[type='email']",
  "input[type='number']",
  "input[type='search']",
  "input[type='url']",
  "input[type='tel']",
  "input[type='password']",
].join(", ");

const DEMO_REQUEST =
  "The automatic system for mail reply that reads inbound support emails, checks customer history, drafts a reply, applies policy guardrails, and sends the final answer.";

const DEMO_WORKFLOW = {
  title: "Automatic mail reply system",
  summary: "A guarded support workflow that turns an inbound email into a customer-ready reply with retrieval, drafting, review, and final delivery.",
  objective: "Reply to customer emails quickly without losing policy control, context accuracy, or escalation discipline.",
  trigger: "A new customer email arrives in the support inbox.",
  riskLevel: "Medium",
  executionMode: "Guarded automation with human review on refunds, legal issues, or high-risk cases.",
  finalOutcome: "A policy-safe reply is delivered and the CRM is updated with the case history.",
  layers: [
    "Inbox trigger captures the raw customer email.",
    "Planner routes the request based on intent, urgency, and account context.",
    "Specialist agents gather context, draft the reply, and verify policy alignment.",
    "Delivery node sends the approved message and logs the full audit trail.",
  ],
  steps: [
    {
      id: "step-1",
      name: "Email intake",
      agent: "Intake Agent",
      kind: "trigger",
      nodeType: "trigger",
      app: "Gmail Trigger",
      operation: "Watch inbound support inbox",
      lane: "Capture",
      purpose: "Read the inbound email and convert it into a structured support case the rest of the workflow can reason about.",
      input: "Raw email body, subject line, sender identity, and thread history.",
      action: "Normalize the message, detect language, identify urgency, and extract the customer request.",
      output: "A structured support case with intent, urgency, sentiment, customer id, and the full message context.",
      handoff: "The retrieval agent now has a clean case to use when pulling account and policy context.",
      tools: ["Inbox webhook", "Language detection", "Ticket formatter"],
      checks: ["Reject empty messages", "Flag abuse or legal language"],
    },
    {
      id: "step-2",
      name: "Context retrieval",
      agent: "Context Agent",
      kind: "planner",
      nodeType: "data",
      app: "CRM + Knowledge Base",
      operation: "Load customer and policy context",
      lane: "Enrichment",
      purpose: "Collect the information the reply system needs before drafting any answer.",
      input: "Structured support case from the intake step.",
      action: "Fetch the customer record, recent orders, open tickets, plan details, and relevant policy articles.",
      output: "A decision-ready context pack with customer history, current status, and the policy rules that apply.",
      handoff: "The drafting agent receives factual grounding instead of guessing.",
      tools: ["CRM", "Order database", "Policy knowledge base"],
      checks: ["Verify customer id match", "Mark missing policy coverage"],
    },
    {
      id: "step-3",
      name: "Reply drafting",
      agent: "Response Agent",
      kind: "agent",
      nodeType: "ai",
      app: "OpenAI Chat Model",
      operation: "Draft the response candidate",
      lane: "Reasoning",
      purpose: "Write the first customer-facing response using the case details and the retrieved business context.",
      input: "Case summary plus customer and policy context pack.",
      action: "Compose a reply that addresses the issue, uses the right tone, and references the correct account state.",
      output: "A draft reply with the main answer, supporting rationale, and any proposed next actions.",
      handoff: "The review agent evaluates whether the draft is safe, accurate, and complete.",
      tools: ["LLM drafting model", "Tone guide", "Reply template library"],
      checks: ["No invented facts", "No unsupported promises"],
    },
    {
      id: "step-4",
      name: "Policy and risk review",
      agent: "Guardrail Agent",
      kind: "review",
      nodeType: "logic",
      app: "Policy Rules + If",
      operation: "Validate risk and decide routing",
      lane: "Control",
      purpose: "Check whether the drafted answer follows policy and whether a human should approve it before sending.",
      input: "Draft reply plus the case context and governing policy articles.",
      action: "Validate policy claims, look for refund or compliance issues, and assign the response risk level.",
      output: "A review verdict that either approves the draft, edits it, or routes the case to a human approver.",
      handoff: "Approved replies move to delivery, while exceptions are queued for human review.",
      tools: ["Policy rules engine", "Risk classifier", "Escalation matrix"],
      checks: ["Refund threshold gate", "Legal escalation trigger"],
    },
    {
      id: "step-5",
      name: "Delivery and logging",
      agent: "Delivery Agent",
      kind: "delivery",
      nodeType: "output",
      app: "Email Send + CRM Update",
      operation: "Deliver the response and write back state",
      lane: "Delivery",
      purpose: "Send the approved answer and write back the result so the business has a complete operational record.",
      input: "Approved reply and the final review verdict.",
      action: "Send the message, update the CRM, add notes to the ticket, and store the decision trail.",
      output: "The customer receives the final email and the business systems reflect what happened.",
      handoff: "The workflow closes with a delivered response and a complete audit trail.",
      tools: ["Email sender", "CRM updater", "Audit log"],
      checks: ["Send confirmation", "Write-back success"],
    },
  ],
};

const SYSTEM_PROMPT = `
You design agentic AI workflows for business presentations.
Return valid JSON only. No markdown. No code fences.

Schema:
{
  "title": "string",
  "summary": "string",
  "objective": "string",
  "trigger": "string",
  "riskLevel": "Low | Medium | High",
  "executionMode": "string",
  "finalOutcome": "string",
  "layers": ["string"],
  "steps": [
    {
      "id": "step-1",
      "name": "string",
      "agent": "string",
      "kind": "trigger | planner | agent | review | delivery",
      "nodeType": "trigger | data | ai | logic | human | output",
      "app": "string",
      "operation": "string",
      "lane": "string",
      "purpose": "string",
      "input": "string",
      "action": "string",
      "output": "string",
      "handoff": "string",
      "tools": ["string"],
      "checks": ["string"]
    }
  ]
}

Rules:
- Create 5 to 8 steps.
- Step 1 must be the trigger or intake.
- Final step must deliver, execute, or request human approval.
- Make the workflow feel like a complete n8n automation with believable node apps and operations.
- Use concrete app names such as Gmail, HubSpot, PostgreSQL, OpenAI, Slack, HTTP Request, If, or similar when appropriate.
- Make each step easy to explain in a live presentation.
- Be concrete about the output of each agent.
- Keep language crisp and business-friendly.
`.trim();

const COMPARISON_SYSTEM_PROMPT = `
You compare two AI runtime conditions for the same user prompt.
Return valid JSON only. No markdown. No code fences.

Schema:
{
  "title": "string",
  "summary": "string",
  "harness": "string",
  "framework": "string",
  "outcome": "string",
  "result": "string",
  "executionDifferences": ["string"],
  "qualitySignals": ["string"]
}

Rules:
- Write 3 to 5 executionDifferences.
- Write 3 to 4 qualitySignals.
- "result" must read like the actual answer, plan, or system output the runtime would produce for the user prompt.
- Be concrete, realistic, and presentation-friendly.
- If MODE is WITHOUT_MD, assume there is no persistent markdown instruction file and the model is inferring behavior from the user prompt.
- If MODE is WITH_MD, assume there is a strong AGENTS.md file that defines roles, tool usage, output format, checks, and escalation.
`.trim();

const PLAYGROUND_SYSTEM_PROMPT = `
You are an AI teaching copilot for live demos of agentic workflows.
Return valid JSON only. No markdown. No code fences.

Schema:
{
  "title": "string",
  "lead": "string",
  "bigIdea": "string",
  "studentHook": "string",
  "narration": "string",
  "teachingPoints": ["string"],
  "demoScript": ["string"],
  "miniQuiz": [
    {
      "question": "string",
      "hint": "string",
      "answer": "string"
    }
  ],
  "audienceQuestions": [
    {
      "question": "string",
      "answer": "string"
    }
  ],
  "explorePaths": [
    {
      "label": "string",
      "prompt": "string"
    }
  ],
  "boardCues": ["string"],
  "followUpPrompt": "string"
}

Rules:
- Ground every response in the supplied workflow context only.
- If scope is "step", focus on the active step and its handoff.
- Adapt tone and complexity to the requested audience.
- Make it clear, memorable, and engaging for learners, especially when the audience is "student" or "beginner".
- Use plain language and reduce jargon unless the audience is technical.
- "bigIdea" should be one sentence.
- "studentHook" should make the topic feel interesting or memorable.
- "narration" should sound like a confident teacher guiding a live learning session.
- Write 3 to 5 teachingPoints.
- Write 4 to 6 demoScript beats.
- Write 2 to 4 miniQuiz items with useful hints.
- Write 3 audienceQuestions with strong answers.
- Write 3 to 4 explorePaths.
- Write 4 to 8 short boardCues.
- "followUpPrompt" should be a single next question the presenter can ask.
`.trim();

const PLAYGROUND_ACTIONS = [
  { key: "explain-simple", label: "Explain Simply", description: "Break it down in easy student language." },
  { key: "quiz-me", label: "Quiz Me", description: "Turn the workflow into an interactive mini test." },
  { key: "story-mode", label: "Story Mode", description: "Teach it through a memorable narrative." },
  { key: "what-if", label: "What If?", description: "Explore edge cases and alternate paths." },
  { key: "coach-me", label: "Coach Me", description: "Help me present this clearly and confidently." },
];

const state = {
  theme: "light",
  workflow: normalizeWorkflow(DEMO_WORKFLOW, DEMO_REQUEST),
  currentStep: 0,
  isWorkflowFullscreen: false,
  playgroundAudience: "student",
  playgroundMode: "teach",
  playgroundScope: "step",
  playgroundDepth: "balanced",
  playgroundStyle: "interactive",
  playgroundPrompt: "",
  playgroundResult: null,
  isPlaygroundGenerating: false,
  comparisonMode: "without",
  comparisonPrompt: DEMO_REQUEST,
  comparisonResults: {
    without: null,
    with: null,
  },
  isComparisonGenerating: false,
  autoPlay: false,
  autoPlayTimer: null,
  isGenerating: false,
};

const workflowForm = document.getElementById("workflowForm");
const workflowPrompt = document.getElementById("workflowPrompt");
const apiKeyInput = document.getElementById("apiKeyInput");
const modelInput = document.getElementById("modelInput");
const rememberKeyToggle = document.getElementById("rememberKeyToggle");
const autoPlayToggle = document.getElementById("autoPlayToggle");
const generateButton = document.getElementById("generateButton");
const loadDemoButton = document.getElementById("loadDemoButton");
const loadHeroDemo = document.getElementById("loadHeroDemo");
const themeToggle = document.getElementById("themeToggle");
const formStatus = document.getElementById("formStatus");

const workflowTitle = document.getElementById("workflowTitle");
const workflowSummary = document.getElementById("workflowSummary");
const workflowMeta = document.getElementById("workflowMeta");
const workflowCanvas = document.getElementById("workflowCanvas");
const prevStepButton = document.getElementById("prevStepButton");
const nextStepButton = document.getElementById("nextStepButton");
const playButton = document.getElementById("playButton");
const fullscreenButton = document.getElementById("fullscreenButton");
const workflowFullscreen = document.getElementById("workflowFullscreen");
const workflowFullscreenCanvas = document.getElementById("workflowFullscreenCanvas");
const fullscreenCloseButton = document.getElementById("fullscreenCloseButton");
const workflowFullscreenTitle = document.getElementById("workflowFullscreenTitle");

const stepCounter = document.getElementById("stepCounter");
const stepTitle = document.getElementById("stepTitle");
const stepAgent = document.getElementById("stepAgent");
const stepNodeMeta = document.getElementById("stepNodeMeta");
const stepStatus = document.getElementById("stepStatus");
const stepPurpose = document.getElementById("stepPurpose");
const stepInput = document.getElementById("stepInput");
const stepAction = document.getElementById("stepAction");
const stepOutput = document.getElementById("stepOutput");
const stepHandoff = document.getElementById("stepHandoff");
const stepTools = document.getElementById("stepTools");
const stepChecks = document.getElementById("stepChecks");
const fullscreenStepCounter = document.getElementById("fullscreenStepCounter");
const fullscreenStepTitle = document.getElementById("fullscreenStepTitle");
const fullscreenStepAgent = document.getElementById("fullscreenStepAgent");
const fullscreenStepNodeMeta = document.getElementById("fullscreenStepNodeMeta");
const fullscreenStepStatus = document.getElementById("fullscreenStepStatus");
const fullscreenStepPurpose = document.getElementById("fullscreenStepPurpose");
const fullscreenStepInput = document.getElementById("fullscreenStepInput");
const fullscreenStepAction = document.getElementById("fullscreenStepAction");
const fullscreenStepOutput = document.getElementById("fullscreenStepOutput");
const fullscreenStepHandoff = document.getElementById("fullscreenStepHandoff");
const fullscreenStepTools = document.getElementById("fullscreenStepTools");
const fullscreenStepChecks = document.getElementById("fullscreenStepChecks");

const playgroundForm = document.getElementById("playgroundForm");
const playgroundSessionTitle = document.getElementById("playgroundSessionTitle");
const playgroundSessionLead = document.getElementById("playgroundSessionLead");
const playgroundAudience = document.getElementById("playgroundAudience");
const playgroundMode = document.getElementById("playgroundMode");
const playgroundScope = document.getElementById("playgroundScope");
const playgroundDepth = document.getElementById("playgroundDepth");
const playgroundStyle = document.getElementById("playgroundStyle");
const playgroundPromptInput = document.getElementById("playgroundPrompt");
const playgroundQuickActions = document.getElementById("playgroundQuickActions");
const playgroundStepPicker = document.getElementById("playgroundStepPicker");
const playgroundGenerateButton = document.getElementById("playgroundGenerateButton");
const playgroundResetButton = document.getElementById("playgroundResetButton");
const playgroundStatus = document.getElementById("playgroundStatus");
const playgroundResponseTitle = document.getElementById("playgroundResponseTitle");
const playgroundResponseLead = document.getElementById("playgroundResponseLead");
const playgroundResponseMeta = document.getElementById("playgroundResponseMeta");
const playgroundNarration = document.getElementById("playgroundNarration");
const playgroundBigIdea = document.getElementById("playgroundBigIdea");
const playgroundAhaMoment = document.getElementById("playgroundAhaMoment");
const playgroundTeachingPoints = document.getElementById("playgroundTeachingPoints");
const playgroundDemoScript = document.getElementById("playgroundDemoScript");
const playgroundMiniQuiz = document.getElementById("playgroundMiniQuiz");
const playgroundAudienceQuestions = document.getElementById("playgroundAudienceQuestions");
const playgroundExplorePaths = document.getElementById("playgroundExplorePaths");
const playgroundBoardCues = document.getElementById("playgroundBoardCues");
const playgroundFollowUp = document.getElementById("playgroundFollowUp");
const comparisonForm = document.getElementById("comparisonForm");
const comparisonPrompt = document.getElementById("comparisonPrompt");
const comparisonGenerateButton = document.getElementById("comparisonGenerateButton");
const comparisonSyncButton = document.getElementById("comparisonSyncButton");
const comparisonStatus = document.getElementById("comparisonStatus");
const conceptList = document.getElementById("conceptList");
const comparisonTitle = document.getElementById("comparisonTitle");
const comparisonSummary = document.getElementById("comparisonSummary");
const comparisonMeta = document.getElementById("comparisonMeta");
const comparisonHarness = document.getElementById("comparisonHarness");
const comparisonFramework = document.getElementById("comparisonFramework");
const comparisonOutcome = document.getElementById("comparisonOutcome");
const comparisonInstruction = document.getElementById("comparisonInstruction");
const comparisonSignals = document.getElementById("comparisonSignals");
const comparisonResult = document.getElementById("comparisonResult");
const comparisonSteps = document.getElementById("comparisonSteps");
const withoutMdTab = document.getElementById("withoutMdTab");
const withMdTab = document.getElementById("withMdTab");

function normalizeText(value, fallback) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function normalizeList(value, fallback) {
  if (!Array.isArray(value)) return fallback;
  const items = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
  return items.length ? items : fallback;
}

function normalizeKind(value) {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  return KIND_LABELS[normalized] ? normalized : "agent";
}

function normalizeNodeType(value, kind) {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (NODE_TYPE_LABELS[normalized]) {
    return normalized;
  }

  return DEFAULT_NODE_META[kind]?.nodeType || "ai";
}

function normalizeWorkflow(input, promptFallback = "") {
  const steps = Array.isArray(input?.steps) ? input.steps.slice(0, 8) : [];

  const normalizedSteps = steps.map((step, index) => {
    const kind = normalizeKind(step?.kind);
    const fallbackMeta = DEFAULT_NODE_META[kind] || DEFAULT_NODE_META.agent;

    return {
      id: normalizeText(step?.id, `step-${index + 1}`),
      name: normalizeText(step?.name, `Step ${index + 1}`),
      agent: normalizeText(step?.agent, `Agent ${index + 1}`),
      kind,
      nodeType: normalizeNodeType(step?.nodeType, kind),
      app: normalizeText(step?.app, fallbackMeta.app),
      operation: normalizeText(step?.operation, fallbackMeta.operation),
      lane: normalizeText(step?.lane, fallbackMeta.lane),
      purpose: normalizeText(step?.purpose, "Explain what this step does."),
      input: normalizeText(step?.input, "No input description was provided."),
      action: normalizeText(step?.action, "No action description was provided."),
      output: normalizeText(step?.output, "No output description was provided."),
      handoff: normalizeText(step?.handoff, "No handoff description was provided."),
      tools: normalizeList(step?.tools, ["General reasoning"]),
      checks: normalizeList(step?.checks, ["No explicit check listed"]),
    };
  });

  const safeSteps = normalizedSteps.length ? normalizedSteps : DEMO_WORKFLOW.steps;

  return {
    title: normalizeText(input?.title, promptFallback || "Generated workflow"),
    summary: normalizeText(
      input?.summary,
      "A generated agentic workflow with clear handoffs, outputs, and review points."
    ),
    objective: normalizeText(
      input?.objective,
      "Translate a business request into an executable agent workflow."
    ),
    trigger: normalizeText(input?.trigger, "A new business request starts the workflow."),
    riskLevel: normalizeText(input?.riskLevel, "Medium"),
    executionMode: normalizeText(input?.executionMode, "Guarded automation"),
    finalOutcome: normalizeText(input?.finalOutcome, "The business request is completed."),
    layers: normalizeList(
      input?.layers,
      [
        "A trigger captures the incoming business request.",
        "An orchestrator turns the request into sequenced agent work.",
        "Specialist agents produce outputs that are reviewed and delivered safely.",
      ]
    ),
    steps: safeSteps,
  };
}

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (typeof text === "string") {
    element.textContent = text;
  }
  return element;
}

function clearAutoPlay() {
  if (state.autoPlayTimer) {
    window.clearInterval(state.autoPlayTimer);
    state.autoPlayTimer = null;
  }
  state.autoPlay = false;
  playButton.textContent = "Auto Play";
  playButton.setAttribute("aria-pressed", "false");
}

function toggleAutoPlay(forceValue) {
  const shouldPlay = typeof forceValue === "boolean" ? forceValue : !state.autoPlay;

  if (!shouldPlay) {
    clearAutoPlay();
    return;
  }

  clearAutoPlay();
  state.autoPlay = true;
  playButton.textContent = "Stop";
  playButton.setAttribute("aria-pressed", "true");
  state.autoPlayTimer = window.setInterval(() => {
    if (state.currentStep >= state.workflow.steps.length - 1) {
      clearAutoPlay();
      return;
    }
    setCurrentStep(state.currentStep + 1);
  }, 2200);
}

function setStatus(message, tone = "neutral") {
  formStatus.textContent = message;
  formStatus.classList.remove("is-error", "is-success", "is-loading");
  if (tone === "error") {
    formStatus.classList.add("is-error");
  }
  if (tone === "success") {
    formStatus.classList.add("is-success");
  }
  if (tone === "loading") {
    formStatus.classList.add("is-loading");
  }
}

function setGenerating(isGenerating) {
  state.isGenerating = isGenerating;
  generateButton.disabled = isGenerating;
  generateButton.textContent = isGenerating ? "Generating..." : "Generate workflow";
}

function renderTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  const isDark = state.theme === "dark";
  themeToggle.textContent = isDark ? "Switch to Light" : "Switch to Night";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  window.localStorage.setItem(STORAGE_KEYS.theme, state.theme);
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  renderTheme();
}

function syncKeyStorage() {
  if (!rememberKeyToggle.checked) {
    window.localStorage.removeItem(STORAGE_KEYS.apiKey);
    return;
  }

  const key = apiKeyInput.value.trim();
  if (key) {
    window.localStorage.setItem(STORAGE_KEYS.apiKey, key);
    return;
  }

  window.localStorage.removeItem(STORAGE_KEYS.apiKey);
}

function loadPreferences() {
  const savedTheme = window.localStorage.getItem(STORAGE_KEYS.theme);
  const savedKey = window.localStorage.getItem(STORAGE_KEYS.apiKey);

  if (savedTheme === "light" || savedTheme === "dark") {
    state.theme = savedTheme;
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    state.theme = "dark";
  }

  if (savedKey) {
    apiKeyInput.value = savedKey;
    rememberKeyToggle.checked = true;
  }

  renderTheme();
}

function buildPill(label, value) {
  const pill = createElement("div", "meta-pill");
  const key = createElement("strong", "", label);
  const text = createElement("span", "", value);
  pill.append(key, text);
  return pill;
}

function buildTag(text) {
  return createElement("span", "tag", text);
}

function getComparisonPromptText() {
  return comparisonPrompt?.value.trim() || state.comparisonPrompt || workflowPrompt.value.trim() || DEMO_REQUEST;
}

function setComparisonStatus(message, tone = "neutral") {
  comparisonStatus.textContent = message;
  comparisonStatus.classList.remove("is-error", "is-success", "is-loading");
  if (tone === "error") {
    comparisonStatus.classList.add("is-error");
  }
  if (tone === "success") {
    comparisonStatus.classList.add("is-success");
  }
  if (tone === "loading") {
    comparisonStatus.classList.add("is-loading");
  }
}

function setComparisonGenerating(isGenerating) {
  state.isComparisonGenerating = isGenerating;
  comparisonGenerateButton.disabled = isGenerating;
  comparisonGenerateButton.textContent = isGenerating ? "Generating both..." : "Generate both views";
}

function clearComparisonResults() {
  state.comparisonResults.without = null;
  state.comparisonResults.with = null;
}

function uniqueItems(items) {
  return [...new Set(items.filter(Boolean))];
}

function clipText(text, limit = 132) {
  if (typeof text !== "string") return "";
  const normalized = text.trim();
  if (normalized.length <= limit) return normalized;
  return `${normalized.slice(0, limit - 1).trimEnd()}...`;
}

function collectWorkflowSignals() {
  const tools = uniqueItems(
    state.workflow.steps.flatMap((step) => (Array.isArray(step.tools) ? step.tools : []))
  );
  const checks = uniqueItems(
    state.workflow.steps.flatMap((step) => (Array.isArray(step.checks) ? step.checks : []))
  );

  return {
    tools: tools.slice(0, 4),
    checks: checks.slice(0, 4),
  };
}

function buildConceptData() {
  const { tools, checks } = collectWorkflowSignals();
  const finalStep = state.workflow.steps[state.workflow.steps.length - 1];
  const comparisonSubject = clipText(getComparisonPromptText(), 90);

  return [
    {
      title: "Harness",
      description: `The harness is the runtime shell that executes ${state.workflow.title}. It manages prompt flow, tool access, rendering, approvals, and the state passed between ${state.workflow.steps.length} agents.`,
      note: `For the current comparison prompt, it carries "${comparisonSubject}" into the run and protects "${clipText(finalStep.output, 90)}" at the end.`,
    },
    {
      title: "Agentic AI framework",
      description: `The framework converts one business goal into a sequence of planner, specialist, review, and delivery nodes so the system can reason step by step instead of producing one opaque answer.`,
      note: `Here it turns "${clipText(state.workflow.objective, 96)}" into explicit handoffs, tools, and review gates.`,
    },
    {
      title: ".md instruction file",
      description: "A markdown file such as AGENTS.md is the operating contract for the runtime. It defines roles, tool rules, escalation paths, output format, style, and what counts as a valid handoff.",
      note: `In this system it would lock in tools like ${tools.join(", ") || "controlled tool use"} and checks like ${checks.join(", ") || "named quality gates"}.`,
    },
    {
      title: "Why the difference is real",
      description: "Without the file, the model improvises more. With the file, the runtime behaves like a repeatable operating system with stable instructions across runs.",
      note: `That is what makes ${state.workflow.title} look like a real production workflow rather than a one-off demo response.`,
    },
  ];
}

function buildModeMetrics(mode) {
  if (mode === "with") {
    return [
      ["Instruction clarity", "Written contract"],
      ["Tool usage", "Explicit and auditable"],
      ["Guardrails", "Consistent across agents"],
      ["Handoffs", "Structured outputs"],
    ];
  }

  return [
    ["Instruction clarity", "Mostly inferred"],
    ["Tool usage", "Prompt-dependent"],
    ["Guardrails", "Easy to drift"],
    ["Handoffs", "Variable by run"],
  ];
}

function buildInstructionPreview(mode, view) {
  const promptText = getComparisonPromptText();
  const { tools, checks } = collectWorkflowSignals();
  const guardrails =
    normalizeList(view?.qualitySignals, []).slice(0, 3).join(", ") ||
    checks.join(", ") ||
    "factual accuracy, review gates, escalation";

  if (mode === "with") {
    return [
      "# AGENTS.md",
      "",
      "## Objective",
      promptText,
      "",
      "## Harness Rules",
      "- Keep the execution order stable.",
      "- Log the output of each runtime stage.",
      "- Preserve a clear handoff between planning, execution, review, and delivery.",
      "",
      "## Framework Contract",
      "- Every run must return: goal, plan, action, output, risks.",
      `- Allowed tools must be explicit before use: ${tools.join(", ") || "runtime-approved tools only"}.`,
      `- Required checks: ${guardrails}.`,
      `- Escalate when business risk reaches ${state.workflow.riskLevel}.`,
      "",
      "## Delivery Standard",
      `- Final outcome target: ${view?.outcome || state.workflow.finalOutcome}`,
    ].join("\n");
  }

  return [
    "User prompt only",
    "",
    promptText,
    "",
    "What the runtime has to infer on the fly:",
    "- Which roles should exist",
    "- Which tools are allowed",
    "- What the output format should be",
    "- Which checks are required before final delivery",
    "- When the system should escalate to a human",
  ].join("\n");
}

function buildStepContrast(step, mode) {
  const firstTool = step.tools[0] || "runtime tools";
  const firstCheck = step.checks[0] || "quality review";

  if (mode === "with") {
    const copyByKind = {
      trigger: `The harness captures ${clipText(step.input, 88)} and normalizes it into a required schema before the next agent runs.`,
      planner: `The framework routes the work using explicit tool and context rules, so ${firstTool} is used deliberately instead of opportunistically.`,
      agent: `The specialist agent follows the .md output contract and produces a cleaner handoff: ${clipText(step.output, 96)}.`,
      review: `The review stage enforces ${firstCheck} as a written gate, so approvals and escalations happen consistently.`,
      delivery: `The delivery step ships only after the documented checks pass, making the final action more reliable and auditable.`,
    };

    return copyByKind[step.kind] || copyByKind.agent;
  }

  const copyByKind = {
    trigger: `The harness can ingest ${clipText(step.input, 88)}, but the structure of the case depends on what the model decides to extract in that run.`,
    planner: `Routing exists, but the framework has to infer what context matters most and when ${firstTool} should be used.`,
    agent: `The specialist can still draft an answer, yet output quality varies because the handoff format is not locked.`,
    review: `Review may happen, but ${firstCheck} is less dependable because the gate is not defined in a persistent instruction layer.`,
    delivery: `The final action can still complete, but audit quality and escalation discipline depend heavily on prompt wording.`,
  };

  return copyByKind[step.kind] || copyByKind.agent;
}

function buildComparisonData(mode) {
  const promptLabel = clipText(getComparisonPromptText(), 88);

  if (mode === "with") {
    return {
      title: "With the .md file",
      summary: `The same harness now runs "${promptLabel}" under a persistent instruction contract, so planning, tool use, checks, and handoffs stay repeatable from run to run.`,
      harness: "The harness behaves like a governed runtime. It knows what must be logged, when to escalate, and how each output should be shaped before the next agent executes.",
      framework: "The agentic AI framework becomes operational instead of illustrative. Planner, specialist, review, and delivery roles stay distinct, and every node inherits the same rules.",
      outcome: "Business stakeholders see a workflow that feels production-ready: clearer outputs, stronger guardrails, cleaner audit trails, and less behavioral drift.",
    };
  }

  return {
    title: "Without the .md file",
    summary: `The harness can still execute "${promptLabel}", but most runtime behavior is inferred from the prompt and the model's own defaults rather than a shared operating contract.`,
    harness: "The harness mainly passes the request forward and exposes tools, but it does not carry a persistent ruleset for roles, escalation, or output shape.",
    framework: "The agentic AI framework still exists conceptually, yet the boundaries between planner, agent, and reviewer are softer and more likely to drift between runs.",
    outcome: "The result can look impressive in a demo, but consistency, auditability, and risk handling are weaker because the operating instructions are not written down.",
  };
}

function buildFallbackComparisonView(mode) {
  const comparison = buildComparisonData(mode);
  const promptText = getComparisonPromptText();

  return {
    ...comparison,
    result:
      mode === "with"
        ? `Structured response for "${promptText}": the runtime produces a clearer plan, stronger checks, and a more controlled final output.`
        : `Prompt-only response for "${promptText}": the runtime can still answer, but the structure, checks, and handoffs depend more on model inference.`,
    executionDifferences: state.workflow.steps.slice(0, 5).map((step) => buildStepContrast(step, mode)),
    qualitySignals: buildModeMetrics(mode).map(([label, value]) => `${label}: ${value}`),
  };
}

function normalizeComparisonView(input, mode) {
  const fallback = buildFallbackComparisonView(mode);
  return {
    title: normalizeText(input?.title, fallback.title),
    summary: normalizeText(input?.summary, fallback.summary),
    harness: normalizeText(input?.harness, fallback.harness),
    framework: normalizeText(input?.framework, fallback.framework),
    outcome: normalizeText(input?.outcome, fallback.outcome),
    result: normalizeText(input?.result, fallback.result),
    executionDifferences: normalizeList(input?.executionDifferences, fallback.executionDifferences),
    qualitySignals: normalizeList(input?.qualitySignals, fallback.qualitySignals),
  };
}

function getComparisonView(mode = state.comparisonMode) {
  return state.comparisonResults[mode] || buildFallbackComparisonView(mode);
}

function renderWorkflowMeta() {
  workflowMeta.replaceChildren(
    buildPill("Trigger", state.workflow.trigger),
    buildPill("Risk", state.workflow.riskLevel),
    buildPill("Mode", state.workflow.executionMode),
    buildPill("Outcome", state.workflow.finalOutcome)
  );
}

function createSvgElement(tagName) {
  return document.createElementNS("http://www.w3.org/2000/svg", tagName);
}

function getWorkflowBoardMetrics(stepCount, options = {}) {
  const isFullscreen = Boolean(options.fullscreen);
  const safeCount = Math.max(stepCount, 1);
  const columns = safeCount;
  const nodeWidth = isFullscreen ? 292 : 252;
  const nodeHeight = isFullscreen ? 232 : 206;
  const gapX = isFullscreen ? 84 : 62;
  const rowOffset = isFullscreen ? 74 : 52;
  const paddingX = 56;
  const paddingY = 44;
  const boardWidth = paddingX * 2 + safeCount * nodeWidth + Math.max(safeCount - 1, 0) * gapX;
  const boardHeight = paddingY * 2 + nodeHeight + rowOffset;

  return {
    stepCount,
    columns,
    rows: 1,
    nodeWidth,
    nodeHeight,
    gapX,
    rowOffset,
    paddingX,
    paddingY,
    boardWidth,
    boardHeight,
  };
}

function getNodeLayout(index, metrics) {
  const x = metrics.paddingX + index * (metrics.nodeWidth + metrics.gapX);
  const y = metrics.paddingY + (index % 2 === 0 ? 0 : metrics.rowOffset);

  return { x, y, width: metrics.nodeWidth, height: metrics.nodeHeight };
}

function getNodeTypeTone(nodeType) {
  if (nodeType === "trigger") return "is-trigger";
  if (nodeType === "data") return "is-data";
  if (nodeType === "logic") return "is-logic";
  if (nodeType === "output") return "is-output";
  if (nodeType === "human") return "is-human";
  return "is-ai";
}

function buildWorkflowWorkspace(options = {}) {
  const isFullscreen = Boolean(options.fullscreen);
  const workspace = createElement("div", `workflow-workspace${isFullscreen ? " is-fullscreen" : ""}`);
  const boardShell = createElement("div", "workflow-board-shell");
  const boardTop = createElement("div", "workflow-board-top");
  boardTop.append(
    buildPill("Workspace", "n8n-style"),
    buildPill("Nodes", String(state.workflow.steps.length)),
    buildPill("Connections", String(Math.max(state.workflow.steps.length - 1, 0))),
    buildPill("Active Node", state.workflow.steps[state.currentStep]?.app || "Workflow node"),
    buildPill("View", isFullscreen ? "Drag to pan" : "Inline canvas")
  );

  const boardViewport = createElement("div", "workflow-board-viewport");
  if (isFullscreen) {
    boardViewport.classList.add("is-fullscreen");
  }
  const board = createElement("div", "workflow-board");
  const metrics = getWorkflowBoardMetrics(state.workflow.steps.length, { fullscreen: isFullscreen });
  const layouts = state.workflow.steps.map((_, index) => getNodeLayout(index, metrics));
  board.style.setProperty("--board-width", `${metrics.boardWidth}px`);
  board.style.setProperty("--board-height", `${metrics.boardHeight}px`);

  const links = createSvgElement("svg");
  links.classList.add("workflow-links");
  links.setAttribute("viewBox", `0 0 ${metrics.boardWidth} ${metrics.boardHeight}`);
  links.setAttribute("aria-hidden", "true");

  layouts.forEach((layout, index) => {
    if (index === layouts.length - 1) return;
    const nextLayout = layouts[index + 1];
    const startX = layout.x + layout.width / 2;
    const startY = layout.y + layout.height / 2;
    const endX = nextLayout.x + nextLayout.width / 2;
    const endY = nextLayout.y + nextLayout.height / 2;
    const deltaX = endX - startX;
    const curve = Math.max(68, Math.abs(deltaX) * 0.48);
    const firstControlX = startX + (deltaX >= 0 ? curve : -curve);
    const secondControlX = endX - (deltaX >= 0 ? curve : -curve);
    const path = createSvgElement("path");
    path.setAttribute(
      "d",
      `M ${startX} ${startY} C ${firstControlX} ${startY}, ${secondControlX} ${endY}, ${endX} ${endY}`
    );
    path.classList.add("workflow-link");
    if (index < state.currentStep) path.classList.add("is-complete");
    if (index === state.currentStep) path.classList.add("is-active");
    links.append(path);
  });

  board.append(links);

  state.workflow.steps.forEach((step, index) => {
    const layout = layouts[index];
    const node = createElement("button", `flow-node ${getNodeTypeTone(step.nodeType)}`);
    node.type = "button";
    node.dataset.step = String(index);
    node.style.setProperty("--node-x", `${layout.x}px`);
    node.style.setProperty("--node-y", `${layout.y}px`);
    node.style.setProperty("--node-width", `${layout.width}px`);
    node.style.setProperty("--node-height", `${layout.height}px`);

    if (index < state.currentStep) node.classList.add("completed");
    if (index === state.currentStep) node.classList.add("active");

    const ports = createElement("div", "flow-ports");
    ports.append(createElement("span", "flow-port"), createElement("span", "flow-port"));

    const nodeTop = createElement("div", "flow-node-top");
    nodeTop.append(
      createElement("span", "flow-chip", NODE_TYPE_LABELS[step.nodeType] || "Workflow Node"),
      createElement("span", "flow-badge", step.lane)
    );

    const nodeHead = createElement("div", "flow-node-head");
    const nodeTitleWrap = createElement("div", "flow-title-wrap");
    nodeTitleWrap.append(
      createElement("strong", "", step.name),
      createElement("span", "flow-agent", step.agent)
    );
    const nodeIndex = createElement("span", "flow-index", String(index + 1).padStart(2, "0"));
    nodeHead.append(nodeTitleWrap, nodeIndex);

    const appRow = createElement("div", "flow-app-row");
    appRow.append(
      createElement("span", "flow-app", step.app),
      createElement("span", "flow-operation", step.operation)
    );

    const nodeBody = createElement("p", "flow-output", step.output);

    const footer = createElement("div", "flow-footer");
    footer.append(buildTag(KIND_LABELS[step.kind] || "Agent"), buildTag(step.tools[0] || "Workflow tool"));

    node.append(ports, nodeTop, nodeHead, appRow, nodeBody, footer);
    board.append(node);
  });

  const legend = createElement("div", "workflow-legend");
  const legendItems = uniqueItems(state.workflow.steps.map((step) => NODE_TYPE_LABELS[step.nodeType] || step.nodeType));
  legendItems.forEach((item) => legend.append(buildTag(item)));

  boardViewport.append(board);
  boardShell.append(boardTop, boardViewport, legend);

  if (!isFullscreen) {
    const rail = createElement("aside", "workflow-rail");
    const railLabel = createElement("p", "section-label", "Nodes");
    const railList = createElement("div", "rail-list");

    state.workflow.steps.forEach((step, index) => {
      const railNode = createElement("button", "rail-node");
      railNode.type = "button";
      railNode.dataset.step = String(index);
      if (index === state.currentStep) railNode.classList.add("active");
      if (index < state.currentStep) railNode.classList.add("completed");

      const railIndex = createElement("span", "rail-index", String(index + 1).padStart(2, "0"));
      const railCopy = createElement("div", "rail-copy");
      railCopy.append(
        createElement("strong", "", step.name),
        createElement("span", "rail-meta", `${step.app} · ${step.operation}`)
      );
      railNode.append(railIndex, railCopy);
      railList.append(railNode);
    });

    rail.append(railLabel, railList);
    workspace.append(rail, boardShell);
  } else {
    workspace.append(boardShell);
  }

  return workspace;
}

function centerActiveNodeInViewport(viewport, behavior = "smooth") {
  if (!viewport) return;

  const activeNode = viewport.querySelector(`.flow-node[data-step="${state.currentStep}"]`);
  if (!activeNode) return;

  const left = Math.max(0, activeNode.offsetLeft - (viewport.clientWidth - activeNode.offsetWidth) / 2);
  const top = Math.max(0, activeNode.offsetTop - (viewport.clientHeight - activeNode.offsetHeight) / 2);
  viewport.scrollTo({ left, top, behavior });
}

function attachWorkflowViewportInteractions(viewport) {
  if (!viewport || viewport.dataset.dragReady === "true") {
    return;
  }

  viewport.dataset.dragReady = "true";
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let startScrollLeft = 0;
  let startScrollTop = 0;

  const stopDragging = () => {
    isDragging = false;
    viewport.classList.remove("is-dragging");
  };

  viewport.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".flow-node")) {
      return;
    }

    isDragging = true;
    startX = event.clientX;
    startY = event.clientY;
    startScrollLeft = viewport.scrollLeft;
    startScrollTop = viewport.scrollTop;
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener("pointermove", (event) => {
    if (!isDragging) {
      return;
    }

    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    viewport.scrollLeft = startScrollLeft - deltaX;
    viewport.scrollTop = startScrollTop - deltaY;
  });

  viewport.addEventListener("pointerup", stopDragging);
  viewport.addEventListener("pointercancel", stopDragging);
  viewport.addEventListener("lostpointercapture", stopDragging);
}

function renderWorkflowCanvasIn(target, options = {}) {
  const workspace = buildWorkflowWorkspace(options);
  target.replaceChildren(workspace);
  const viewport = workspace.querySelector(".workflow-board-viewport");
  attachWorkflowViewportInteractions(viewport);
  centerActiveNodeInViewport(viewport, options.instant ? "auto" : "smooth");
}

function renderWorkflowCanvas() {
  renderWorkflowCanvasIn(workflowCanvas, { fullscreen: false, instant: false });
  if (state.isWorkflowFullscreen) {
    renderWorkflowCanvasIn(workflowFullscreenCanvas, { fullscreen: true, instant: false });
  }
}

function renderTagRow(container, items) {
  container.replaceChildren();
  items.forEach((item) => container.append(buildTag(item)));
}

function renderStepPanel(step, refs) {
  refs.counter.textContent = `Step ${state.currentStep + 1} / ${state.workflow.steps.length}`;
  refs.title.textContent = step.name;
  refs.agent.textContent = `Agent: ${step.agent}`;
  refs.nodeMeta.textContent = `Node: ${step.app} · ${step.operation}`;
  refs.status.textContent = NODE_TYPE_LABELS[step.nodeType] || KIND_LABELS[step.kind] || "Agent";
  refs.purpose.textContent = step.purpose;
  refs.input.textContent = step.input;
  refs.action.textContent = step.action;
  refs.output.textContent = step.output;
  refs.handoff.textContent = step.handoff;
  renderTagRow(refs.tools, step.tools);
  renderTagRow(refs.checks, step.checks);
}

function renderCurrentStep() {
  const step = state.workflow.steps[state.currentStep];

  renderStepPanel(step, {
    counter: stepCounter,
    title: stepTitle,
    agent: stepAgent,
    nodeMeta: stepNodeMeta,
    status: stepStatus,
    purpose: stepPurpose,
    input: stepInput,
    action: stepAction,
    output: stepOutput,
    handoff: stepHandoff,
    tools: stepTools,
    checks: stepChecks,
  });

  renderStepPanel(step, {
    counter: fullscreenStepCounter,
    title: fullscreenStepTitle,
    agent: fullscreenStepAgent,
    nodeMeta: fullscreenStepNodeMeta,
    status: fullscreenStepStatus,
    purpose: fullscreenStepPurpose,
    input: fullscreenStepInput,
    action: fullscreenStepAction,
    output: fullscreenStepOutput,
    handoff: fullscreenStepHandoff,
    tools: fullscreenStepTools,
    checks: fullscreenStepChecks,
  });

  prevStepButton.disabled = state.currentStep === 0;
  nextStepButton.disabled = state.currentStep === state.workflow.steps.length - 1;
}

function setPlaygroundStatus(message, tone = "neutral") {
  playgroundStatus.textContent = message;
  playgroundStatus.classList.remove("is-error", "is-success", "is-loading");
  if (tone === "error") {
    playgroundStatus.classList.add("is-error");
  }
  if (tone === "success") {
    playgroundStatus.classList.add("is-success");
  }
  if (tone === "loading") {
    playgroundStatus.classList.add("is-loading");
  }
}

function setPlaygroundGenerating(isGenerating) {
  state.isPlaygroundGenerating = isGenerating;
  playgroundGenerateButton.disabled = isGenerating;
  playgroundGenerateButton.textContent = isGenerating ? "Generating learning guide..." : "Generate learning guide";
}

function normalizeQuestionList(value, fallback) {
  if (!Array.isArray(value)) return fallback;
  const normalized = value
    .map((item) => ({
      question: normalizeText(item?.question, ""),
      answer: normalizeText(item?.answer, ""),
    }))
    .filter((item) => item.question && item.answer);
  return normalized.length ? normalized : fallback;
}

function normalizeQuizList(value, fallback) {
  if (!Array.isArray(value)) return fallback;
  const normalized = value
    .map((item) => ({
      question: normalizeText(item?.question, ""),
      hint: normalizeText(item?.hint, ""),
      answer: normalizeText(item?.answer, ""),
    }))
    .filter((item) => item.question && item.answer);
  return normalized.length ? normalized : fallback;
}

function normalizeExplorePathList(value, fallback) {
  if (!Array.isArray(value)) return fallback;
  const normalized = value
    .map((item) => ({
      label: normalizeText(item?.label, ""),
      prompt: normalizeText(item?.prompt, ""),
    }))
    .filter((item) => item.label && item.prompt);
  return normalized.length ? normalized : fallback;
}

function resetPlaygroundControls() {
  state.playgroundAudience = "student";
  state.playgroundMode = "teach";
  state.playgroundScope = "step";
  state.playgroundDepth = "balanced";
  state.playgroundStyle = "interactive";
  state.playgroundPrompt = "";
}

function buildPlaygroundPromptTemplate(actionKey) {
  const activeStep = state.workflow.steps[state.currentStep];
  const scopeLabel = state.playgroundScope === "workflow" ? state.workflow.title : `${activeStep.name} step`;

  if (actionKey === "quiz-me") {
    return `Quiz me on the ${scopeLabel}. Ask sharp but fair questions, give hints, and help me really understand what happens and why.`;
  }

  if (actionKey === "story-mode") {
    return `Teach the ${scopeLabel} like a story with memorable characters, actions, and handoffs so a student can retain it easily.`;
  }

  if (actionKey === "what-if") {
    return `Explore the ${scopeLabel} through what-if scenarios, alternate outcomes, and edge cases that make the learning more interactive.`;
  }

  if (actionKey === "coach-me") {
    return `Coach me through the ${scopeLabel}. Tell me what to say, what to emphasize, and how to keep learners engaged live.`;
  }

  return `Explain the ${scopeLabel} simply for a student audience. Make it friendly, engaging, and easy to remember.`;
}

function buildPlaygroundRequestContext() {
  const activeStep = state.workflow.steps[state.currentStep];
  const scopeSteps = state.playgroundScope === "workflow" ? state.workflow.steps : [activeStep];

  return {
    title: state.workflow.title,
    summary: state.workflow.summary,
    objective: state.workflow.objective,
    trigger: state.workflow.trigger,
    riskLevel: state.workflow.riskLevel,
    executionMode: state.workflow.executionMode,
    finalOutcome: state.workflow.finalOutcome,
    activeStepIndex: state.currentStep + 1,
    activeStep,
    steps: scopeSteps,
    layers: state.workflow.layers,
    previousStep: state.workflow.steps[state.currentStep - 1] || null,
    nextStep: state.workflow.steps[state.currentStep + 1] || null,
  };
}

function getPlaygroundPromptText() {
  const value = playgroundPromptInput.value.trim();
  if (value) return value;
  const activeStep = state.workflow.steps[state.currentStep];
  return state.playgroundScope === "workflow"
    ? `Teach the full ${state.workflow.title} workflow for a ${state.playgroundAudience.replace("-", " ")} audience in ${state.playgroundMode} mode with a ${state.playgroundStyle} learning style.`
    : `Teach ${activeStep.name} for a ${state.playgroundAudience.replace("-", " ")} audience in ${state.playgroundMode} mode with a ${state.playgroundStyle} learning style.`;
}

function buildFallbackPlaygroundResult(settings) {
  const activeStep = state.workflow.steps[state.currentStep];
  const focusLabel =
    settings.scope === "workflow" ? state.workflow.title : `Step ${state.currentStep + 1}: ${activeStep.name}`;

  return {
    title: `${focusLabel} live teaching response`,
    lead: `AI guidance generated for a ${settings.audience} audience in ${settings.mode} mode.`,
    bigIdea:
      settings.scope === "workflow"
        ? state.workflow.objective
        : `${activeStep.name} exists to turn ${activeStep.input} into ${activeStep.output}.`,
    studentHook:
      settings.scope === "workflow"
        ? `Think of this workflow as a team relay where each agent passes one clean output to the next.`
        : `Think of ${activeStep.name} as the specialist whose only job is to do one key move really well.`,
    narration:
      settings.scope === "workflow"
        ? state.workflow.summary
        : `${activeStep.name} receives ${activeStep.input} and turns it into ${activeStep.output}.`,
    teachingPoints:
      settings.scope === "workflow"
        ? [
            state.workflow.objective,
            state.workflow.executionMode,
            state.workflow.finalOutcome,
          ]
        : [activeStep.purpose, activeStep.action, activeStep.handoff],
    demoScript:
      settings.scope === "workflow"
        ? state.workflow.steps.map((step, index) => `${String(index + 1).padStart(2, "0")} ${step.name}: ${step.output}`)
        : [
            `Start with the trigger entering ${activeStep.name}.`,
            `Explain the action: ${activeStep.action}`,
            `Show the output: ${activeStep.output}`,
            `Close the handoff: ${activeStep.handoff}`,
          ],
    miniQuiz: [
      {
        question: settings.scope === "workflow" ? "What starts the workflow?" : `What enters ${activeStep.name}?`,
        hint: settings.scope === "workflow" ? "Look at the trigger." : "Think about the input to this step.",
        answer: settings.scope === "workflow" ? state.workflow.trigger : activeStep.input,
      },
      {
        question: settings.scope === "workflow" ? "What keeps this safe?" : `What keeps ${activeStep.name} safe or correct?`,
        hint: "Look at the checks and guardrails.",
        answer:
          Array.isArray(activeStep.checks) && activeStep.checks.length ? activeStep.checks.join(", ") : state.workflow.executionMode,
      },
    ],
    audienceQuestions: [
      {
        question: "Why is this step needed?",
        answer: settings.scope === "workflow" ? state.workflow.objective : activeStep.purpose,
      },
      {
        question: "What could go wrong here?",
        answer: Array.isArray(activeStep.checks) && activeStep.checks.length ? activeStep.checks.join(", ") : state.workflow.riskLevel,
      },
      {
        question: "What does the next stage receive?",
        answer: activeStep.handoff,
      },
    ],
    boardCues:
      settings.scope === "workflow"
        ? [state.workflow.riskLevel, state.workflow.executionMode, state.workflow.finalOutcome]
        : [activeStep.name, activeStep.app, activeStep.operation, activeStep.output],
    explorePaths: [
      {
        label: "Explain like I am new",
        prompt: settings.scope === "workflow"
          ? `Explain the full ${state.workflow.title} workflow like I am brand new to agent systems.`
          : `Explain ${activeStep.name} like I am brand new to this workflow.`,
      },
      {
        label: "Turn it into a quiz",
        prompt: settings.scope === "workflow"
          ? `Quiz me on the full ${state.workflow.title} workflow with hints and answers.`
          : `Quiz me on ${activeStep.name} with hints and answers.`,
      },
      {
        label: "Show a failure case",
        prompt: settings.scope === "workflow"
          ? `Show a failure case in the ${state.workflow.title} workflow and explain how the system recovers.`
          : `Show a failure case in ${activeStep.name} and explain how the system recovers.`,
      },
    ],
    followUpPrompt:
      settings.scope === "workflow"
        ? "Now challenge the workflow and generate the toughest audience objections."
        : `Now compare ${activeStep.name} with the next step and explain the handoff.`,
    audience: settings.audience,
    mode: settings.mode,
    scope: settings.scope,
    depth: settings.depth,
    style: settings.style,
    focusLabel,
  };
}

function normalizePlaygroundResult(input, settings) {
  const fallback = buildFallbackPlaygroundResult(settings);

  return {
    title: normalizeText(input?.title, fallback.title),
    lead: normalizeText(input?.lead, fallback.lead),
    bigIdea: normalizeText(input?.bigIdea, fallback.bigIdea),
    studentHook: normalizeText(input?.studentHook, fallback.studentHook),
    narration: normalizeText(input?.narration, fallback.narration),
    teachingPoints: normalizeList(input?.teachingPoints, fallback.teachingPoints),
    demoScript: normalizeList(input?.demoScript, fallback.demoScript),
    miniQuiz: normalizeQuizList(input?.miniQuiz, fallback.miniQuiz),
    audienceQuestions: normalizeQuestionList(input?.audienceQuestions, fallback.audienceQuestions),
    explorePaths: normalizeExplorePathList(input?.explorePaths, fallback.explorePaths),
    boardCues: normalizeList(input?.boardCues, fallback.boardCues),
    followUpPrompt: normalizeText(input?.followUpPrompt, fallback.followUpPrompt),
    audience: settings.audience,
    mode: settings.mode,
    scope: settings.scope,
    depth: settings.depth,
    style: settings.style,
    focusLabel: fallback.focusLabel,
  };
}

function clearPlaygroundResult(options = {}) {
  state.playgroundResult = null;
  if (options.resetControls) {
    resetPlaygroundControls();
  }
  if (options.resetPrompt) {
    state.playgroundPrompt = "";
    playgroundPromptInput.value = "";
  }
  if (!options.keepStatus) {
    setPlaygroundStatus("Playground reset. Pick a mission or write a fresh learning prompt.", "neutral");
  }
}

function renderPlaygroundList(container, items, type = "bullets") {
  container.replaceChildren();

  items.forEach((item, index) => {
    const card = createElement("article", "playground-list-item");
    const label = createElement(
      "span",
      "playground-list-index",
      type === "numbers" ? String(index + 1).padStart(2, "0") : "Point"
    );
    const copy = createElement("p", "playground-copy", item);
    card.append(label, copy);
    container.append(card);
  });
}

function renderPlaygroundQuestions(container, items) {
  container.replaceChildren();

  items.forEach((item, index) => {
    const card = createElement("article", "playground-question-card");
    card.append(
      createElement("span", "playground-list-index", `Q${index + 1}`),
      createElement("strong", "", item.question),
      createElement("p", "playground-copy", item.answer)
    );
    container.append(card);
  });
}

function renderPlaygroundQuiz(container, items) {
  container.replaceChildren();

  items.forEach((item, index) => {
    const card = createElement("details", "playground-quiz-card");
    const summary = createElement("summary", "playground-quiz-summary");
    summary.append(
      createElement("span", "playground-list-index", `Quiz ${index + 1}`),
      createElement("strong", "", item.question)
    );
    const hint = createElement("p", "playground-copy", `Hint: ${item.hint}`);
    const answer = createElement("p", "playground-copy");
    answer.append(createElement("strong", "", "Answer:"), document.createTextNode(` ${item.answer}`));
    card.append(summary, hint, answer);
    container.append(card);
  });
}

function renderPlaygroundExplorePaths(container, items) {
  container.replaceChildren();

  items.forEach((item) => {
    const button = createElement("button", "playground-path-button");
    button.type = "button";
    button.dataset.explorePrompt = item.prompt;
    button.append(
      createElement("span", "playground-list-index", "Explore"),
      createElement("strong", "", item.label),
      createElement("p", "playground-copy", item.prompt)
    );
    container.append(button);
  });
}

function renderPlaygroundQuickActions() {
  playgroundQuickActions.replaceChildren();

  PLAYGROUND_ACTIONS.forEach((action) => {
    const button = createElement("button", "playground-mission-card");
    button.type = "button";
    button.dataset.playgroundAction = action.key;
    button.append(
      createElement("span", "playground-list-index", "Mission"),
      createElement("strong", "", action.label),
      createElement("p", "playground-copy", action.description)
    );
    playgroundQuickActions.append(button);
  });
}

function renderPlayground() {
  const activeStep = state.workflow.steps[state.currentStep];
  const activeResult = state.playgroundResult;
  const focusLabel =
    state.playgroundScope === "workflow" ? state.workflow.title : `Step ${state.currentStep + 1}: ${activeStep.name}`;

  playgroundAudience.value = state.playgroundAudience;
  playgroundMode.value = state.playgroundMode;
  playgroundScope.value = state.playgroundScope;
  playgroundDepth.value = state.playgroundDepth;
  playgroundStyle.value = state.playgroundStyle;
  if (playgroundPromptInput.value !== state.playgroundPrompt) {
    playgroundPromptInput.value = state.playgroundPrompt;
  }
  playgroundPromptInput.placeholder =
    state.playgroundScope === "workflow"
      ? `Ask the AI to teach the full ${state.workflow.title} workflow, make it fun, turn it into a quiz, or build an exploration path.`
      : `Ask the AI to teach ${activeStep.name}, quiz you on it, turn it into a story, or explore what happens next.`;

  playgroundSessionTitle.textContent = `${focusLabel} AI teaching playground`;
  playgroundSessionLead.textContent =
    state.playgroundScope === "workflow"
      ? `Use the entered OpenRouter API key to turn the whole workflow into a student-friendly lesson, quiz, story, or guided exploration.`
      : `Use the entered OpenRouter API key to teach ${activeStep.name} with a more engaging, explorable, learner-friendly response.`;

  renderPlaygroundQuickActions();

  playgroundStepPicker.replaceChildren();
  state.workflow.steps.forEach((step, index) => {
    const button = createElement("button", `playground-step-button${index === state.currentStep ? " is-active" : ""}`);
    button.type = "button";
    button.dataset.step = String(index);
    button.setAttribute("aria-label", step.name);
    button.append(
      createElement("span", "playground-step-index", String(index + 1).padStart(2, "0")),
      createElement("span", "playground-step-name", step.name),
      createElement("span", "playground-step-meta", step.app)
    );
    playgroundStepPicker.append(button);
  });

  playgroundResponseMeta.replaceChildren(
    buildPill("Audience", activeResult?.audience || state.playgroundAudience.replace("-", " ")),
    buildPill("Mode", activeResult?.mode || state.playgroundMode),
    buildPill("Scope", activeResult?.scope || state.playgroundScope),
    buildPill("Depth", activeResult?.depth || state.playgroundDepth),
    buildPill("Style", activeResult?.style || state.playgroundStyle),
    buildPill("Focus", activeResult?.focusLabel || focusLabel)
  );

  if (!activeResult) {
    playgroundResponseTitle.textContent = "No live AI response yet";
    playgroundResponseLead.textContent =
      "Generate a response from OpenRouter to turn the active workflow context into an explorable learning experience.";
    playgroundBigIdea.textContent =
      "The Playground is designed to help a learner understand one part of the workflow or the whole system without getting lost.";
    playgroundAhaMoment.textContent =
      "Pick a mission, switch the learning style, and let the AI reshape the explanation into something clearer and more memorable.";
    playgroundNarration.textContent =
      "The live teaching answer will appear here after you generate it from the entered OpenRouter API key.";
    renderPlaygroundList(playgroundTeachingPoints, [
      "Choose who is learning, how deep to go, and what learning style to use.",
      "Use missions like Explain Simply, Quiz Me, Story Mode, or Coach Me to reshape the lesson fast.",
      "Use the active step picker to focus on one part of the workflow and make the lesson feel interactive.",
    ]);
    renderPlaygroundList(playgroundDemoScript, [
      "Generate a learning guide to get a presenter-ready walkthrough.",
    ]);
    renderPlaygroundQuiz(playgroundMiniQuiz, [
      {
        question: "What can I explore first?",
        hint: "Start with the active step if the workflow feels too big.",
        answer: "Use Explain Simply or Quiz Me on the active step, then expand to the full workflow once the learner has the basics.",
      },
    ]);
    renderPlaygroundQuestions(playgroundAudienceQuestions, [
      {
        question: "What should I ask first?",
        answer: "Start by asking the AI to teach the active step or the full workflow in simple student language.",
      },
    ]);
    renderPlaygroundExplorePaths(playgroundExplorePaths, [
      {
        label: "Explain the active step simply",
        prompt: `Explain ${activeStep.name} simply for a student and show why it matters.`,
      },
      {
        label: "Turn this into a mini quiz",
        prompt: `Quiz me on ${activeStep.name} with hints and answers.`,
      },
      {
        label: "Make the workflow a story",
        prompt: `Turn the ${state.workflow.title} workflow into a short story that helps a student remember it.`,
      },
    ]);
    renderTagRow(playgroundBoardCues, [activeStep.name, activeStep.app, activeStep.operation]);
    playgroundFollowUp.textContent = "Ask the AI to create a story, quiz, what-if path, or presentation coaching prompt next.";
    return;
  }

  playgroundResponseTitle.textContent = activeResult.title;
  playgroundResponseLead.textContent = activeResult.lead;
  playgroundBigIdea.textContent = activeResult.bigIdea;
  playgroundAhaMoment.textContent = activeResult.studentHook;
  playgroundNarration.textContent = activeResult.narration;
  renderPlaygroundList(playgroundTeachingPoints, activeResult.teachingPoints);
  renderPlaygroundList(playgroundDemoScript, activeResult.demoScript, "numbers");
  renderPlaygroundQuiz(playgroundMiniQuiz, activeResult.miniQuiz);
  renderPlaygroundQuestions(playgroundAudienceQuestions, activeResult.audienceQuestions);
  renderPlaygroundExplorePaths(playgroundExplorePaths, activeResult.explorePaths);
  renderTagRow(playgroundBoardCues, activeResult.boardCues);
  playgroundFollowUp.textContent = activeResult.followUpPrompt;
}

function renderConcepts() {
  conceptList.replaceChildren();

  buildConceptData().forEach((item) => {
    const card = createElement("article", "concept-item");
    const title = createElement("strong", "", item.title);
    const description = createElement("p", "", item.description);
    const note = createElement("p", "concept-note", item.note);
    card.append(title, description, note);
    conceptList.append(card);
  });
}

function renderComparisonMetrics() {
  comparisonMeta.replaceChildren();

  buildModeMetrics(state.comparisonMode).forEach(([label, value]) => {
    comparisonMeta.append(buildPill(label, value));
  });
}

function renderComparisonSteps() {
  comparisonSteps.replaceChildren();
  const activeView = getComparisonView();

  activeView.executionDifferences.forEach((item, index) => {
    const card = createElement("article", "contrast-item");
    const head = createElement("div", "contrast-head");
    const title = createElement("strong", "", `Difference ${String(index + 1).padStart(2, "0")}`);
    const kind = createElement("small", "", state.comparisonMode === "with" ? "With .md" : "Without .md");
    const body = createElement("p", "", item);
    head.append(title, kind);
    card.append(head, body);
    comparisonSteps.append(card);
  });
}

function renderMdComparison() {
  const comparison = getComparisonView();
  const isWithMd = state.comparisonMode === "with";

  comparisonTitle.textContent = comparison.title;
  comparisonSummary.textContent = comparison.summary;
  comparisonHarness.textContent = comparison.harness;
  comparisonFramework.textContent = comparison.framework;
  comparisonOutcome.textContent = comparison.outcome;
  comparisonInstruction.textContent = buildInstructionPreview(state.comparisonMode, comparison);
  comparisonResult.textContent = comparison.result;

  withoutMdTab.classList.toggle("is-active", !isWithMd);
  withMdTab.classList.toggle("is-active", isWithMd);
  withoutMdTab.setAttribute("aria-selected", String(!isWithMd));
  withMdTab.setAttribute("aria-selected", String(isWithMd));

  renderTagRow(comparisonSignals, comparison.qualitySignals);
  renderComparisonMetrics();
  renderComparisonSteps();
}

function renderWorkflow() {
  workflowTitle.textContent = state.workflow.title;
  workflowSummary.textContent = state.workflow.summary;
  workflowFullscreenTitle.textContent = state.workflow.title;
  renderWorkflowMeta();
  renderWorkflowCanvas();
  renderCurrentStep();
  renderPlayground();
  renderConcepts();
  renderMdComparison();
}

function setCurrentStep(index) {
  const clampedIndex = Math.max(0, Math.min(state.workflow.steps.length - 1, index));
  state.currentStep = clampedIndex;
  renderWorkflowCanvas();
  renderCurrentStep();
  renderPlayground();
  if (state.playgroundScope === "step" && state.playgroundResult) {
    setPlaygroundStatus("Active step changed. Generate again to refresh the live AI answer for this step.", "neutral");
  }
}

function syncWorkflowFullscreenUi() {
  workflowFullscreen.hidden = !state.isWorkflowFullscreen;
  workflowFullscreen.setAttribute("aria-hidden", String(!state.isWorkflowFullscreen));
  fullscreenButton.setAttribute("aria-expanded", String(state.isWorkflowFullscreen));
  fullscreenButton.textContent = state.isWorkflowFullscreen ? "Exit Full Screen" : "Full Screen";
  fullscreenCloseButton.textContent =
    document.fullscreenElement === workflowFullscreen ? "Exit Full Screen" : "Close";
  document.body.classList.toggle("has-workflow-fullscreen", state.isWorkflowFullscreen);
}

async function setWorkflowFullscreen(isOpen, options = {}) {
  const shouldSyncBrowser = options.syncBrowser !== false;
  state.isWorkflowFullscreen = Boolean(isOpen);
  syncWorkflowFullscreenUi();

  if (state.isWorkflowFullscreen) {
    renderWorkflowCanvasIn(workflowFullscreenCanvas, { fullscreen: true, instant: true });
    renderCurrentStep();

    if (shouldSyncBrowser && document.fullscreenEnabled && document.fullscreenElement !== workflowFullscreen) {
      try {
        await workflowFullscreen.requestFullscreen();
      } catch (error) {
        // Fall back to the fixed overlay when the browser fullscreen request is blocked.
      } finally {
        syncWorkflowFullscreenUi();
      }
    }

    return;
  }

  if (shouldSyncBrowser && document.fullscreenElement === workflowFullscreen) {
    try {
      await document.exitFullscreen();
    } catch (error) {
      // Ignore exit failures and continue closing the overlay state.
    }
  }

  workflowFullscreenCanvas.replaceChildren();
  syncWorkflowFullscreenUi();
}

function setComparisonMode(mode) {
  state.comparisonMode = mode === "with" ? "with" : "without";
  renderMdComparison();
}

function getMessageContent(message) {
  const content = message?.content;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        return typeof part?.text === "string" ? part.text : "";
      })
      .join("\n");
  }

  return "";
}

function parseJsonPayload(text) {
  if (!text) {
    throw new Error("The model did not return any content.");
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fencedMatch?.[1]) {
      return JSON.parse(fencedMatch[1]);
    }

    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1));
    }

    throw error;
  }
}

function buildRequestHeaders(apiKey) {
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "X-Title": "Agentic Workflow Studio",
  };

  if (window.location.protocol.startsWith("http")) {
    headers["HTTP-Referer"] = window.location.origin;
  }

  return headers;
}

async function requestWorkflowFromOpenRouter(prompt, apiKey, model) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: buildRequestHeaders(apiKey),
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 2400,
      response_format: { type: "json_object" },
      plugins: [{ id: "response-healing" }],
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Create a workflow for this request: "${prompt}"`,
        },
      ],
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `OpenRouter request failed with status ${response.status}.`;
    throw new Error(message);
  }

  const content = getMessageContent(payload?.choices?.[0]?.message);
  return normalizeWorkflow(parseJsonPayload(content), prompt);
}

async function requestComparisonViewFromOpenRouter(prompt, apiKey, model, mode) {
  const modeLabel = mode === "with" ? "WITH_MD" : "WITHOUT_MD";
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: buildRequestHeaders(apiKey),
    body: JSON.stringify({
      model,
      temperature: mode === "with" ? 0.25 : 0.45,
      max_tokens: 1800,
      response_format: { type: "json_object" },
      plugins: [{ id: "response-healing" }],
      messages: [
        { role: "system", content: COMPARISON_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            `MODE: ${modeLabel}`,
            `USER PROMPT: "${prompt}"`,
            "If MODE is WITH_MD, assume the AGENTS.md file enforces explicit roles, tool boundaries, output schema, review gates, and escalation rules.",
            "If MODE is WITHOUT_MD, assume the runtime only has the user prompt and must infer the rest.",
          ].join("\n"),
        },
      ],
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `OpenRouter comparison request failed with status ${response.status}.`;
    throw new Error(message);
  }

  const content = getMessageContent(payload?.choices?.[0]?.message);
  return normalizeComparisonView(parseJsonPayload(content), mode);
}

async function requestPlaygroundResponseFromOpenRouter(prompt, apiKey, model) {
  const settings = {
    audience: state.playgroundAudience,
    mode: state.playgroundMode,
    scope: state.playgroundScope,
    depth: state.playgroundDepth,
    style: state.playgroundStyle,
  };

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: buildRequestHeaders(apiKey),
    body: JSON.stringify({
      model,
      temperature: 0.35,
      max_tokens: 2400,
      response_format: { type: "json_object" },
      plugins: [{ id: "response-healing" }],
      messages: [
        { role: "system", content: PLAYGROUND_SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify(
            {
              presenterPrompt: prompt,
              settings,
              workflowContext: buildPlaygroundRequestContext(),
            },
            null,
            2
          ),
        },
      ],
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `OpenRouter playground request failed with status ${response.status}.`;
    throw new Error(message);
  }

  const content = getMessageContent(payload?.choices?.[0]?.message);
  return normalizePlaygroundResult(parseJsonPayload(content), settings);
}

async function generateWorkflow(event) {
  event.preventDefault();

  const prompt = workflowPrompt.value.trim();
  const apiKey = apiKeyInput.value.trim();
  const model = modelInput.value.trim() || "openrouter/auto";

  if (!prompt) {
    setStatus("Enter a business request before generating the workflow.", "error");
    workflowPrompt.focus();
    return;
  }

  if (!apiKey) {
    setStatus("Add your OpenRouter API key or use the demo workflow.", "error");
    apiKeyInput.focus();
    return;
  }

  syncKeyStorage();
  clearAutoPlay();
  setGenerating(true);
  setStatus("Generating workflow from OpenRouter...", "loading");

  try {
    const workflow = await requestWorkflowFromOpenRouter(prompt, apiKey, model);
    state.workflow = workflow;
    state.currentStep = 0;
    clearPlaygroundResult({ keepStatus: true, resetPrompt: true });
    renderWorkflow();
    setStatus("Workflow generated successfully. Use next and previous to present each agent.", "success");
    setPlaygroundStatus("Workflow updated. Generate a new live AI teaching response for this version.", "neutral");

    if (autoPlayToggle.checked) {
      toggleAutoPlay(true);
    }
  } catch (error) {
    setStatus(error.message || "Failed to generate the workflow.", "error");
  } finally {
    setGenerating(false);
  }
}

async function generateComparisonViews(event) {
  event.preventDefault();

  const prompt = getComparisonPromptText();
  const apiKey = apiKeyInput.value.trim();
  const model = modelInput.value.trim() || "openrouter/auto";

  if (!prompt) {
    setComparisonStatus("Enter a comparison prompt before generating both views.", "error");
    comparisonPrompt.focus();
    return;
  }

  if (!apiKey) {
    setComparisonStatus("Add your OpenRouter API key above to generate both comparison views.", "error");
    apiKeyInput.focus();
    return;
  }

  state.comparisonPrompt = prompt;
  syncKeyStorage();
  setComparisonGenerating(true);
  setComparisonStatus('Generating the "without .md" and "with .md" views...', "loading");

  const settled = await Promise.allSettled([
    requestComparisonViewFromOpenRouter(prompt, apiKey, model, "without"),
    requestComparisonViewFromOpenRouter(prompt, apiKey, model, "with"),
  ]);

  const [withoutResult, withResult] = settled;
  let successCount = 0;

  if (withoutResult.status === "fulfilled") {
    state.comparisonResults.without = withoutResult.value;
    successCount += 1;
  }

  if (withResult.status === "fulfilled") {
    state.comparisonResults.with = withResult.value;
    successCount += 1;
  }

  renderConcepts();
  renderMdComparison();
  setComparisonGenerating(false);

  if (successCount === 2) {
    setComparisonStatus("Both comparison views are ready. Switch tabs to inspect the difference clearly.", "success");
    return;
  }

  const firstError =
    withoutResult.status === "rejected"
      ? withoutResult.reason
      : withResult.status === "rejected"
        ? withResult.reason
        : new Error("Comparison generation failed.");

  if (successCount === 1) {
    setComparisonStatus(
      `One comparison view generated successfully, but the other failed: ${firstError.message || "Unknown error."}`,
      "error"
    );
    return;
  }

  setComparisonStatus(firstError.message || "Failed to generate the comparison views.", "error");
}

async function generatePlaygroundResponse(event) {
  event?.preventDefault();

  const prompt = getPlaygroundPromptText();
  const apiKey = apiKeyInput.value.trim();
  const model = modelInput.value.trim() || "openrouter/auto";

  if (!apiKey) {
    setPlaygroundStatus("Add your OpenRouter API key above to use the live AI playground.", "error");
    apiKeyInput.focus();
    return;
  }

  state.playgroundPrompt = playgroundPromptInput.value.trim();
  syncKeyStorage();
  setPlaygroundGenerating(true);
  setPlaygroundStatus("Generating a live learning response...", "loading");

  try {
    state.playgroundResult = await requestPlaygroundResponseFromOpenRouter(prompt, apiKey, model);
    renderPlayground();
    setPlaygroundStatus("Learning guide ready. Explore the quiz, prompts, and walkthrough on the right.", "success");
  } catch (error) {
    setPlaygroundStatus(error.message || "Failed to generate the playground response.", "error");
  } finally {
    setPlaygroundGenerating(false);
  }
}

async function handlePlaygroundQuickAction(actionKey) {
  if (actionKey === "quiz-me") {
    state.playgroundAudience = "student";
    state.playgroundMode = "quiz";
    state.playgroundStyle = "interactive";
  } else if (actionKey === "story-mode") {
    state.playgroundAudience = "beginner";
    state.playgroundMode = "story";
    state.playgroundStyle = "story";
  } else if (actionKey === "what-if") {
    state.playgroundAudience = "student";
    state.playgroundMode = "challenge";
    state.playgroundStyle = "analogy";
  } else if (actionKey === "coach-me") {
    state.playgroundAudience = "student";
    state.playgroundMode = "coach";
    state.playgroundStyle = "interactive";
  } else {
    state.playgroundMode = "teach";
    state.playgroundAudience = "student";
    state.playgroundStyle = "visual";
  }

  state.playgroundPrompt = buildPlaygroundPromptTemplate(actionKey);
  renderPlayground();
  await generatePlaygroundResponse();
}

function syncComparisonPromptFromBuilder() {
  comparisonPrompt.value = workflowPrompt.value.trim() || DEMO_REQUEST;
  state.comparisonPrompt = comparisonPrompt.value.trim();
  clearComparisonResults();
  renderConcepts();
  renderMdComparison();
  setComparisonStatus("Copied the main workflow prompt into the comparison section.", "success");
}

function loadDemoWorkflow() {
  workflowPrompt.value = DEMO_REQUEST;
  comparisonPrompt.value = DEMO_REQUEST;
  state.comparisonPrompt = DEMO_REQUEST;
  clearComparisonResults();
  clearPlaygroundResult({ keepStatus: true, resetPrompt: true });
  state.workflow = normalizeWorkflow(DEMO_WORKFLOW, DEMO_REQUEST);
  state.currentStep = 0;
  clearAutoPlay();
  renderWorkflow();
  setStatus("Demo workflow loaded. You can present it immediately or generate a new one.", "success");
  setPlaygroundStatus("Demo workflow ready. Use the live AI playground to teach it with OpenRouter.", "neutral");
}

function isTextEntryTarget(target) {
  return target instanceof Element && Boolean(target.closest(textEntrySelector));
}

function isActivationTarget(target) {
  return target instanceof Element && Boolean(target.closest("button, a"));
}

function handleWorkflowNodeSelection(event) {
  const node = event.target.closest(".flow-node, .rail-node");
  if (!node) return;
  clearAutoPlay();
  setCurrentStep(Number(node.dataset.step));
}

function mountEvents() {
  workflowForm.addEventListener("submit", generateWorkflow);
  playgroundForm.addEventListener("submit", generatePlaygroundResponse);
  comparisonForm.addEventListener("submit", generateComparisonViews);

  themeToggle.addEventListener("click", toggleTheme);
  loadDemoButton.addEventListener("click", loadDemoWorkflow);
  loadHeroDemo.addEventListener("click", loadDemoWorkflow);
  comparisonSyncButton.addEventListener("click", syncComparisonPromptFromBuilder);
  fullscreenButton.addEventListener("click", async () => {
    await setWorkflowFullscreen(!state.isWorkflowFullscreen);
  });
  fullscreenCloseButton.addEventListener("click", async () => {
    await setWorkflowFullscreen(false);
  });
  workflowFullscreen.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-workflow-fullscreen]")) {
      void setWorkflowFullscreen(false);
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const isWorkflowBrowserFullscreen = document.fullscreenElement === workflowFullscreen;

    if (state.isWorkflowFullscreen && !document.fullscreenElement) {
      void setWorkflowFullscreen(false, { syncBrowser: false });
      return;
    }

    if (state.isWorkflowFullscreen && isWorkflowBrowserFullscreen) {
      syncWorkflowFullscreenUi();
    }
  });

  prevStepButton.addEventListener("click", () => {
    clearAutoPlay();
    setCurrentStep(state.currentStep - 1);
  });

  nextStepButton.addEventListener("click", () => {
    clearAutoPlay();
    setCurrentStep(state.currentStep + 1);
  });

  playButton.addEventListener("click", () => {
    toggleAutoPlay();
  });

  withoutMdTab.addEventListener("click", () => {
    setComparisonMode("without");
  });

  withMdTab.addEventListener("click", () => {
    setComparisonMode("with");
  });

  playgroundStepPicker.addEventListener("click", (event) => {
    const button = event.target.closest("[data-step]");
    if (!button) return;
    clearAutoPlay();
    setCurrentStep(Number(button.dataset.step));
  });

  playgroundQuickActions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-playground-action]");
    if (!button) return;
    void handlePlaygroundQuickAction(button.dataset.playgroundAction || "explain-simple");
  });

  playgroundExplorePaths.addEventListener("click", (event) => {
    const button = event.target.closest("[data-explore-prompt]");
    if (!button) return;
    state.playgroundPrompt = button.dataset.explorePrompt || "";
    renderPlayground();
    void generatePlaygroundResponse();
  });

  playgroundResetButton.addEventListener("click", () => {
    clearPlaygroundResult({ resetPrompt: true, resetControls: true });
    renderPlayground();
  });

  workflowCanvas.addEventListener("click", handleWorkflowNodeSelection);
  workflowFullscreenCanvas.addEventListener("click", handleWorkflowNodeSelection);

  document.addEventListener("click", (event) => {
    const sampleButton = event.target.closest("[data-sample]");
    if (!sampleButton) return;
    workflowPrompt.value = sampleButton.dataset.sample || "";
    workflowPrompt.focus();
    setStatus("Sample prompt inserted. Generate when ready.", "neutral");
  });

  apiKeyInput.addEventListener("input", syncKeyStorage);
  rememberKeyToggle.addEventListener("change", syncKeyStorage);
  comparisonPrompt.addEventListener("input", () => {
    state.comparisonPrompt = comparisonPrompt.value.trim();
    clearComparisonResults();
    renderConcepts();
    renderMdComparison();
    setComparisonStatus("Prompt updated. Generate both views to refresh the comparison.", "neutral");
  });
  playgroundPromptInput.addEventListener("input", () => {
    state.playgroundPrompt = playgroundPromptInput.value.trim();
    setPlaygroundStatus("Prompt updated. Generate a new live AI response when you are ready.", "neutral");
  });
  playgroundAudience.addEventListener("change", () => {
    state.playgroundAudience = playgroundAudience.value;
    renderPlayground();
    setPlaygroundStatus("Audience updated. Regenerate to retune the teaching response.", "neutral");
  });
  playgroundMode.addEventListener("change", () => {
    state.playgroundMode = playgroundMode.value;
    renderPlayground();
    setPlaygroundStatus("Mode updated. Regenerate to refresh the live AI response.", "neutral");
  });
  playgroundScope.addEventListener("change", () => {
    state.playgroundScope = playgroundScope.value;
    renderPlayground();
    setPlaygroundStatus("Scope updated. Regenerate to switch the AI focus.", "neutral");
  });
  playgroundDepth.addEventListener("change", () => {
    state.playgroundDepth = playgroundDepth.value;
    renderPlayground();
    setPlaygroundStatus("Depth updated. Regenerate to change explanation depth.", "neutral");
  });
  playgroundStyle.addEventListener("change", () => {
    state.playgroundStyle = playgroundStyle.value;
    renderPlayground();
    setPlaygroundStatus("Learning style updated. Regenerate to reshape the lesson.", "neutral");
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.isWorkflowFullscreen) {
      event.preventDefault();
      void setWorkflowFullscreen(false);
      return;
    }

    if (isTextEntryTarget(event.target)) {
      return;
    }

    const isSpaceKey = event.code === "Space";
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      clearAutoPlay();
      setCurrentStep(state.currentStep + 1);
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      clearAutoPlay();
      setCurrentStep(state.currentStep - 1);
      return;
    }

    if (isSpaceKey) {
      if (isActivationTarget(event.target)) return;
      event.preventDefault();
      toggleAutoPlay();
      return;
    }

    if (event.key.toLowerCase() === "t") {
      event.preventDefault();
      toggleTheme();
    }
  });
}

loadPreferences();
syncWorkflowFullscreenUi();
renderWorkflow();
mountEvents();
