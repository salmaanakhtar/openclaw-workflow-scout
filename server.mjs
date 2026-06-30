import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

async function loadLocalEnv() {
  try {
    const envFile = await readFile(join(process.cwd(), ".env"), "utf8");
    for (const line of envFile.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // A missing .env is fine; the app will use the local sample response.
  }
}

await loadLocalEnv();

const PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = join(process.cwd(), "public");
const MODEL = process.env.OPENROUTER_MODEL || "qwen/qwen3.6-plus";

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

const departments = {
  engineering: "Engineering",
  infrastructure: "IT / Infrastructure",
  product: "Product",
  finance: "Finance",
  strategy: "Strategy",
  operations: "Operations"
};

function sendJson(res, status, payload) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  let data = "";
  for await (const chunk of req) {
    data += chunk;
    if (data.length > 20000) {
      throw new Error("Request body too large");
    }
  }
  return data ? JSON.parse(data) : {};
}

function buildPrompt(input) {
  const department = departments[input.department] || input.department || "Operations";
  const painPoint = String(input.painPoint || "manual workflow discovery").slice(0, 600);
  const sensitivity = String(input.sensitivity || "internal").slice(0, 80);
  const currentTools = String(input.currentTools || "email, spreadsheets, shared documents").slice(0, 200);

  return [
    {
      role: "system",
      content:
        "You are OpenClaw Workflow Scout, an AI research intern prototype for Elchai Group. " +
        "Return concise, practical business guidance for a limited internal AI pilot. " +
        "Use plain language, include human approval, and avoid claiming access to private company data. " +
        "Return valid JSON only."
    },
    {
      role: "user",
      content: JSON.stringify({
        task: "Recommend a safe AI-agent workflow pilot using Qwen3.6 Plus through OpenRouter.",
        department,
        painPoint,
        dataSensitivity: sensitivity,
        currentTools,
        requiredJsonShape: {
          summary: "one sentence",
          workflow: "short workflow title",
          departments: ["department names"],
          automationSteps: ["3 to 5 short steps"],
          benefits: ["3 benefits"],
          riskControls: ["4 to 6 risks or controls"],
          recommendation: "test / limited internal testing / avoid",
          pilotMetrics: ["3 measurable success metrics"]
        }
      })
    }
  ];
}

function mockRecommendation(input) {
  const department = departments[input.department] || "Operations";
  const painPoint = input.painPoint || "manual workflow discovery and repeated status updates";

  return {
    live: false,
    model: MODEL,
    summary: `A Qwen3.6 Plus assistant can help ${department} turn "${painPoint}" into a reviewed automation brief before any build work begins.`,
    workflow: "Automation Intake and Risk Triage",
    departments: [department, "IT / Infrastructure", "Strategy"],
    automationSteps: [
      "Collect the workflow problem, current tools, expected output, and data sensitivity.",
      "Use Qwen3.6 Plus through OpenRouter to draft an automation brief and implementation checklist.",
      "Score the idea for value, privacy risk, integration effort, and reliability risk.",
      "Send the brief to a human owner for approval before any internal rollout."
    ],
    benefits: [
      "Reduces time spent turning rough workflow issues into clear technical briefs.",
      "Helps teams compare automation ideas with consistent criteria.",
      "Creates documentation that Engineering and Operations can review quickly."
    ],
    riskControls: [
      "Do not send client confidential data, credentials, contracts, or financial records to the model.",
      "Require human approval before acting on generated recommendations.",
      "Validate factual claims because model output can be inaccurate or incomplete.",
      "Start with non-sensitive sample workflows before connecting internal systems.",
      "Track cost, latency, and failure rate before expanding usage."
    ],
    recommendation: "Use only for limited internal testing with non-sensitive data and human review.",
    pilotMetrics: [
      "Time saved per automation brief",
      "Percentage of AI drafts accepted after human review",
      "Number of risks caught before implementation"
    ]
  };
}

function parseModelPayload(content, input) {
  try {
    const parsed = JSON.parse(content);
    return { live: true, model: MODEL, ...parsed };
  } catch {
    return {
      ...mockRecommendation(input),
      live: true,
      model: MODEL,
      summary: content.slice(0, 500),
      recommendation: "Use only for limited internal testing after human review."
    };
  }
}

async function callOpenRouter(input) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return mockRecommendation(input);
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
      "http-referer": process.env.OPENROUTER_SITE_URL || `http://localhost:${PORT}`,
      "x-openrouter-title": process.env.APP_TITLE || "OpenClaw Workflow Scout"
    },
    body: JSON.stringify({
      model: MODEL,
      messages: buildPrompt(input),
      temperature: 0.3,
      max_tokens: 900
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter ${response.status}: ${errorText.slice(0, 300)}`);
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content || "";
  return parseModelPayload(content, input);
}

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const requested = url.pathname === "/" ? "/index.html" : url.pathname;
  const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(PUBLIC_DIR, safePath);
  const type = contentTypes[extname(filePath)] || "application/octet-stream";

  try {
    const file = await readFile(filePath);
    res.writeHead(200, { "content-type": type });
    res.end(file);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/analyze") {
    try {
      const input = await readBody(req);
      const result = await callOpenRouter(input);
      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 502, {
        ...mockRecommendation({}),
        error: error.message,
        recommendation: "Use the mock output for review, then retry the live model after checking the API key."
      });
    }
    return;
  }

  if (req.method === "GET") {
    await serveStatic(req, res);
    return;
  }

  res.writeHead(405, { "content-type": "text/plain; charset=utf-8" });
  res.end("Method not allowed");
});

server.listen(PORT, () => {
  console.log(`OpenClaw Workflow Scout running at http://localhost:${PORT}`);
});
