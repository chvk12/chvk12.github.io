export const MODES = Object.freeze({
  BOOT: "BOOT",
  SAFE: "SAFE",
  NOMINAL: "NOMINAL",
  FAULT: "FAULT",
});

export class ModeStateMachine {
  constructor(initialMode = MODES.BOOT) {
    this.mode = initialMode;
  }

  transition(nextMode, reason, events) {
    if (this.mode === nextMode) return;
    const prev = this.mode;
    this.mode = nextMode;
    events.push(`[MODE] ${prev} -> ${nextMode} (${reason})`);
  }

  step({ rateDegPerSec, maxSafeRate, bootElapsedTicks, bootDurationTicks }, events) {
    if (this.mode === MODES.BOOT && bootElapsedTicks >= bootDurationTicks) {
      this.transition(MODES.SAFE, "초기 부팅 시퀀스 완료", events);
      return;
    }

    if (Math.abs(rateDegPerSec) > maxSafeRate && this.mode !== MODES.FAULT) {
      this.transition(
        MODES.FAULT,
        `허용 각속도(${maxSafeRate} °/s) 초과 (${rateDegPerSec.toFixed(1)} °/s)`,
        events
      );
      return;
    }

    if (this.mode === MODES.FAULT && Math.abs(rateDegPerSec) <= maxSafeRate * 0.45) {
      this.transition(MODES.SAFE, "각속도 안정화 -> SAFE 복귀", events);
    }
  }
}
