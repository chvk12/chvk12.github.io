import { SpacecraftFswEngine } from "../core/fswEngine.js";
import { MODES } from "../core/stateMachine.js";
import { AttitudeCanvasRenderer } from "./renderer.js";

const canvas = document.getElementById("simCanvas");
const renderer = new AttitudeCanvasRenderer(canvas);
const engine = new SpacecraftFswEngine({ dt: 0.02, maxSafeRate: 85 });

const els = {
  modeBadge: document.getElementById("modeBadge"),
  angleVal: document.getElementById("angleVal"),
  rateVal: document.getElementById("rateVal"),
  cmdTickVal: document.getElementById("cmdTickVal"),
  propellantVal: document.getElementById("propellantVal"),
  propellantBar: document.getElementById("propellantBar"),
  targetSlider: document.getElementById("targetSlider"),
  targetLabel: document.getElementById("targetLabel"),
  kpSlider: document.getElementById("kpSlider"),
  kpLabel: document.getElementById("kpLabel"),
  logBox: document.getElementById("logBox"),
  btnNominal: document.getElementById("btnNominal"),
  btnSafe: document.getElementById("btnSafe"),
  btnBoot: document.getElementById("btnBoot"),
  btnDisturb: document.getElementById("btnDisturb"),
  btnFault: document.getElementById("btnFault"),
};

const eventQueue = [];

function pushEvents(events) {
  for (const msg of events) {
    const line = `[T+${String(engine.tick).padStart(4, "0")}] ${msg}`;
    eventQueue.unshift(line);
  }
  if (eventQueue.length > 80) {
    eventQueue.length = 80;
  }
  if (els.logBox) {
    els.logBox.textContent = eventQueue.join("\n");
  }
}

function syncTargetUi(deg) {
  if (els.targetSlider) els.targetSlider.value = String(deg);
  if (els.targetLabel) els.targetLabel.textContent = `${deg}°`;
}

function updateTelemetryUi(telemetry) {
  if (els.modeBadge) {
    els.modeBadge.textContent = telemetry.mode;
    els.modeBadge.className = `badge mode-${telemetry.mode}`;
  }
  if (els.angleVal) {
    els.angleVal.textContent = `${telemetry.angleDeg.toFixed(1)}° / ${telemetry.targetAngleDeg.toFixed(1)}°`;
  }
  if (els.rateVal) {
    els.rateVal.textContent = `${telemetry.rateDegPerSec.toFixed(1)} °/s`;
  }
  if (els.cmdTickVal) {
    els.cmdTickVal.textContent = `${telemetry.thrusterCmd.toFixed(2)} / ${telemetry.tick}`;
  }
  if (els.propellantVal) {
    els.propellantVal.textContent = `${telemetry.propellantPct.toFixed(1)}%`;
  }
  if (els.propellantBar) {
    const pct = Math.max(0, Math.min(100, telemetry.propellantPct));
    els.propellantBar.style.width = `${pct.toFixed(1)}%`;
    if (pct <= 15) {
      els.propellantBar.style.backgroundColor = "#ef4444";
    } else if (pct <= 35) {
      els.propellantBar.style.backgroundColor = "#f59e0b";
    } else {
      els.propellantBar.style.backgroundColor = "#38bdf8";
    }
  }
}

function bindEvents() {
  els.targetSlider?.addEventListener("input", (e) => {
    const deg = Number(e.target.value);
    syncTargetUi(deg);
    const events = [];
    engine.commandSetTarget(deg, events);
    pushEvents(events);
  });

  document.querySelectorAll("[data-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const deg = Number(btn.dataset.target);
      syncTargetUi(deg);
      const events = [];
      engine.commandSetTarget(deg, events);
      pushEvents(events);
    });
  });

  els.kpSlider?.addEventListener("input", (e) => {
    const kp = Number(e.target.value);
    engine.pid.kp = kp;
    if (els.kpLabel) els.kpLabel.textContent = kp.toFixed(1);
  });

  els.btnNominal?.addEventListener("click", () => {
    const events = [];
    engine.commandSetMode(MODES.NOMINAL, events);
    pushEvents(events);
  });

  els.btnSafe?.addEventListener("click", () => {
    const events = [];
    engine.commandSetMode(MODES.SAFE, events);
    pushEvents(events);
  });

  els.btnBoot?.addEventListener("click", () => {
    const events = [];
    engine.commandSetMode(MODES.BOOT, events);
    syncTargetUi(engine.targetAngleDeg);
    pushEvents(events);
  });

  els.btnDisturb?.addEventListener("click", () => {
    const events = [];
    engine.injectDisturbance(45, events);
    pushEvents(events);
  });

  els.btnFault?.addEventListener("click", () => {
    const events = [];
    engine.injectHighRateFault(events);
    pushEvents(events);
  });
}

let lastTime = performance.now();
let accumulator = 0;

function loop(now) {
  const frameDt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  accumulator += frameDt;

  while (accumulator >= engine.dt) {
    const { telemetry, events } = engine.step();
    pushEvents(events);
    updateTelemetryUi(telemetry);
    accumulator -= engine.dt;
  }

  renderer.render({
    mode: engine.sm.mode,
    angleDeg: engine.angleDeg,
    targetAngleDeg: engine.sm.mode === MODES.NOMINAL ? engine.targetAngleDeg : 0,
    thrusterCmd: engine.thrusterCmd,
  });

  requestAnimationFrame(loop);
}

syncTargetUi(engine.targetAngleDeg);
if (els.kpSlider && els.kpLabel) {
  els.kpSlider.value = String(engine.pid.kp);
  els.kpLabel.textContent = engine.pid.kp.toFixed(1);
}
bindEvents();
requestAnimationFrame(loop);
