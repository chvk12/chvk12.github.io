export const MODES = Object.freeze({
  BOOT: "BOOT",
  SAFE: "SAFE",
  NOMINAL: "NOMINAL",
  FAULT: "FAULT",
});

export class ModeStateMachine {
  constructor(initialMode = MODES.BOOT) {
    this.mode = initialMode;
    this.faultTicks = 0;
  }

  transition(nextMode, reason, events) {
    if (this.mode === nextMode) return false;
    const prev = this.mode;
    this.mode = nextMode;
    if (nextMode === MODES.FAULT) {
      this.faultTicks = 0;
    }
    events.push(`[MODE] ${prev} -> ${nextMode} (${reason})`);
    return true;
  }

  step({ rateDegPerSec, maxSafeRate, bootElapsedTicks, bootDurationTicks }, events) {
    if (this.mode === MODES.BOOT) {
      if (bootElapsedTicks >= bootDurationTicks) {
        this.transition(MODES.SAFE, "부팅 자가점검 완료", events);
      }
      return;
    }

    if (Math.abs(rateDegPerSec) > maxSafeRate && this.mode !== MODES.FAULT) {
      this.transition(
        MODES.FAULT,
        `각속도 한계 초과 (${rateDegPerSec.toFixed(1)} °/s)`,
        events
      );
      return;
    }

    if (this.mode === MODES.FAULT) {
      this.faultTicks += 1;
      if (this.faultTicks >= 15 && Math.abs(rateDegPerSec) <= maxSafeRate * 0.7) {
        this.transition(MODES.SAFE, "결함 격리 및 안정화 진입", events);
      }
    }
  }
}
