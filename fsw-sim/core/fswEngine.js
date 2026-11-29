import { MODES, ModeStateMachine } from "./stateMachine.js";
import { AttitudePidController } from "./gncController.js";

export class SpacecraftFswEngine {
  constructor({ dt = 0.02, maxSafeRate = 85 } = {}) {
    this.dt = dt;
    this.maxSafeRate = maxSafeRate;
    this.bootDurationTicks = 25; // 50Hz 기준 0.5초

    this.sm = new ModeStateMachine(MODES.BOOT);
    this.pid = new AttitudePidController();

    this.tick = 0;
    this.bootElapsedTicks = 0;
    this.angleDeg = 0;
    this.rateDegPerSec = 0;
    this.targetAngleDeg = 45;
    this.thrusterCmd = 0;
    this.inertiaGain = 140; // 각가속도 스케일
    this.damping = 0.35;    // 자연 감쇠
  }

  commandSetTarget(deg, events) {
    this.targetAngleDeg = Math.max(-180, Math.min(180, deg));
    events.push(`[TC] 목표 각도 설정: ${this.targetAngleDeg.toFixed(1)}°`);
  }

  commandSetMode(nextMode, events) {
    if (nextMode === MODES.BOOT) {
      this.tick = 0;
      this.bootElapsedTicks = 0;
      this.angleDeg = 0;
      this.rateDegPerSec = 0;
      this.thrusterCmd = 0;
      this.pid.resetIntegral();
      this.sm.mode = MODES.BOOT;
      events.push("[TC] 시스템 BOOT 재시작");
      return;
    }

    if (nextMode === MODES.NOMINAL && this.sm.mode === MODES.FAULT) {
      events.push("[TC 거부] FAULT 상태에서는 NOMINAL 직접 전환 불가");
      return;
    }

    this.pid.resetIntegral();
    this.sm.transition(nextMode, "지상 명령 수신", events);
  }

  injectDisturbance(deltaRateDegPerSec, events) {
    this.rateDegPerSec += deltaRateDegPerSec;
    events.push(
      `[FAULT-INJ] 외란 충격 주입 (${deltaRateDegPerSec > 0 ? "+" : ""}${deltaRateDegPerSec} °/s)`
    );
  }

  injectHighRateFault(events) {
    this.rateDegPerSec = 105;
    events.push("[FAULT-INJ] 고각속도 결함 유발 (105.0 °/s)");
  }

  step() {
    const events = [];
    this.tick += 1;

    if (this.sm.mode === MODES.BOOT) {
      this.bootElapsedTicks += 1;
    }

    this.sm.step(
      {
        rateDegPerSec: this.rateDegPerSec,
        maxSafeRate: this.maxSafeRate,
        bootElapsedTicks: this.bootElapsedTicks,
        bootDurationTicks: this.bootDurationTicks,
      },
      events
    );

    if (this.sm.mode === MODES.NOMINAL) {
      this.thrusterCmd = this.pid.compute({
        targetAngleDeg: this.targetAngleDeg,
        currentAngleDeg: this.angleDeg,
        currentRateDegPerSec: this.rateDegPerSec,
        dt: this.dt,
      });
    } else if (this.sm.mode === MODES.SAFE || this.sm.mode === MODES.FAULT) {
      // SAFE / FAULT 모드: 회전 감쇠 및 0도 자세 안정화 우선
      this.thrusterCmd = this.pid.compute({
        targetAngleDeg: 0,
        currentAngleDeg: this.angleDeg,
        currentRateDegPerSec: this.rateDegPerSec,
        dt: this.dt,
      });
    } else {
      this.thrusterCmd = 0;
    }

    // 가상 물리 모델(Plant) 적분
    const angularAccel =
      this.thrusterCmd * this.inertiaGain - this.rateDegPerSec * this.damping;
    this.rateDegPerSec += angularAccel * this.dt;
    this.angleDeg += this.rateDegPerSec * this.dt;

    // 각도 범위 정규화 (-180 ~ 180)
    if (this.angleDeg > 180) this.angleDeg -= 360;
    if (this.angleDeg < -180) this.angleDeg += 360;

    return {
      telemetry: {
        tick: this.tick,
        mode: this.sm.mode,
        angleDeg: this.angleDeg,
        rateDegPerSec: this.rateDegPerSec,
        targetAngleDeg: this.sm.mode === MODES.NOMINAL ? this.targetAngleDeg : 0,
        thrusterCmd: this.thrusterCmd,
      },
      events,
    };
  }
}
