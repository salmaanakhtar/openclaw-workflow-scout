const form = document.querySelector("#scout-form");
const statusEl = document.querySelector("#status");
const titleEl = document.querySelector("#result-title");
const summaryEl = document.querySelector("#result-summary");
const stepsEl = document.querySelector("#steps");
const controlsEl = document.querySelector("#controls");
const finalEl = document.querySelector("#final-recommendation");

function setList(element, items = []) {
  element.innerHTML = "";
  for (const item of items) {
    const li = document.createElement("li");
    li.textContent = item;
    element.append(li);
  }
}

function renderResult(result) {
  statusEl.textContent = result.live ? `Live: ${result.model}` : `Sample: ${result.model}`;
  titleEl.textContent = result.workflow || "Workflow recommendation";
  summaryEl.textContent = result.summary || "No summary returned.";
  setList(stepsEl, result.automationSteps || []);
  setList(controlsEl, result.riskControls || []);
  finalEl.textContent = result.recommendation || "Use only for limited internal testing after human review.";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  statusEl.textContent = "Analyzing...";
  form.querySelector("button").disabled = true;

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    renderResult(result);
  } catch (error) {
    statusEl.textContent = "Local fallback";
    summaryEl.textContent = `Unable to reach the analyzer: ${error.message}`;
  } finally {
    form.querySelector("button").disabled = false;
  }
});
