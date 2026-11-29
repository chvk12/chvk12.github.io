import { SpacecraftFswEngine } from "../core/fswEngine.js";
import { MODES } from "../core/stateMachine.js";
import { renderSpacecraft } from "./renderer.js";

const engine = new SpacecraftFswEngine({ dt: 0.02, maxSafeRate: 85 });

const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

const modeBadge = document.getElementById("modeBadge");
const angleVal = document.getElementById("angleVal");
const targetVal = document.getElementById("targetVal");
const rateVal = document.getElementById("rateVal");
const thrusterVal = document.getElementById("thrusterVal");
const tickVal = document.getElementById("tickVal");
const logEl = document.getElementById("log");

const targetSlider = document.getElementById("targetSlider");
const targetSliderLabel = document.getElementById("targetSliderLabel");
const kpSlider = document.getElementById("kpSlider");
const kpLabel = document.getElementById("kpLabel");

function appendLog(lines) {
  if (!lines.length) return;
  for (const line of lines) {
    const div = document.createElement("div");
    div.textContent = `[T+${String(engine.tick).padStart(5, "0")}] ${line}`;
    logEl.appendChild(div);
  }
  while (logEl.children.length > 120) {
    logEl.removeChild(logEl.firstChild);
  }
  logEl.scrollTop = logEl.scrollHeight;
}

function updateUi(telemetry) {
  modeBadge.textContent = telemetry.mode;
  modeBadge.className = `badge mode-${telemetry.mode}`;
  angleVal.textContent = `${telemetry.angleDeg.toFixed(1)}°`;
  targetVal.textContent = `${telemetry.targetAngleDeg.toFixed(1)}°`;
  rateVal.textContent = `${telemetry.rateDegPerSec.toFixed(1)} °/s`;
  thrusterVal.textContent = telemetry.thrusterCmd.toFixed(2);
  tickVal.textContent = String(telemetry.tick);
}

// 컨트롤 이벤트 바인딩
targetSlider.addEventListener("input", (e) => {
  const deg = Number(e.target.value);
  targetSliderLabel.textContent = `${deg}°`;
  const events = [];
  engine.commandSetTarget(deg, events);
  appendLog(events);
});

document.querySelectorAll("button[data-target]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const deg = Number(btn.dataset.target);
    targetSlider.value = String(deg);
    targetSliderLabel.textContent = `${deg}°`;
    const events = [];
    engine.commandSetTarget(deg, events);
    appendLog(events);
  });
});

kpSlider.addEventListener("input", (e) => {
  const kp = Number(e.target.value);
  kpLabel.textContent = kp.toFixed(1);
  engine.pid.kp = kp;
});

document.getElementById("btnNominal").addEventListener("click", () => {
  const events = [];
  engine.commandSetMode(MODES.NOMINAL, events);
  appendLog(events);
});

document.getElementById("btnSafe").addEventListener("click", () => {
  const events = [];
  engine.commandSetMode(MODES.SAFE, events);
  appendLog(events);
});

document.getElementById("btnReboot").addEventListener("click", () => {
  const events = [];
  engine.commandSetMode(MODES.BOOT, events);
  appendLog(events);
});

document.getElementById("btnDisturbance").addEventListener("click", () => {
  const events = [];
  engine.injectDisturbance(45, events);
  appendLog(events);
});

document.getElementById("btnFault").addEventListener("click", () => {
  const events = [];
  engine.injectHighRateFault(events);
  appendLog(events);
});

// 50Hz 고정 주기 제어 루프 (20ms)
let latestTelemetry = null;
setInterval(() => {
  const { telemetry, events } = engine.step();
  latestTelemetry = telemetry;
  appendLog(events);
}, 20);

// 화면 렌더링 루프
function frame() {
  if (latestTelemetry) {
    updateUi(latestTelemetry);
    renderSpacecraft(ctx, canvas.width, canvas.height, latestTelemetry);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
