import { MODES, ModeStateMachine } from "./stateMachine.js";
import { AttitudePidController } from "./gncController.js";

function normalizeAngleDeg(deg) {
  let wrapped = deg % 360;
  if (wrapped > 180) wrapped -= 360;
  if (wrapped < -180) wrapped += 360;
  return wrapped;
}

export class SpacecraftFswEngine {
  constructor({ dt = 0.02, maxSafeRate = 85 } = {}) {
    this.dt = dt;
    this.maxSafeRate = maxSafeRate;
    this.bootDurationTicks = 25;

    this.sm = new ModeStateMachine(MODES.BOOT);
    this.pid = new AttitudePidController();

    this.tick = 0;
    this.bootElapsedTicks = 0;
    this.angleDeg = 0;
    this.rateDegPerSec = 0;
    this.targetAngleDeg = 45;
    this.thrusterCmd = 0;

    // 기체 동역학, 데드밴드 및 추진제 파라미터
    this.inertiaGain = 60;
    this.damping = 0.9;
    this.angleDeadbandDeg = 0.5;
    this.rateDeadbandDegPerSec = 0.8;
    this.propellantPct = 100.0;
    this.propellantBurnRatePerSec = 0.35;
    this.propellantDepletedLogged = false;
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
      this.propellantPct = 100.0;
      this.propellantDepletedLogged = false;
      this.pid.resetIntegral();
      this.sm.mode = MODES.BOOT;
      events.push("[TC] 시스템 BOOT 재시작 (추진제 100.0% 충전)");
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

    const activeTarget = this.sm.mode === MODES.NOMINAL ? this.targetAngleDeg : 0;
    const angleError = normalizeAngleDeg(activeTarget - this.angleDeg);

    if (this.propellantPct <= 0) {
      this.thrusterCmd = 0;
      if (!this.propellantDepletedLogged) {
        this.propellantDepletedLogged = true;
        events.push("[WARN] 추진제 고갈 - 추력기 비활성화");
      }
    } else if (this.sm.mode === MODES.NOMINAL) {
      this.thrusterCmd = this.pid.compute({
        targetAngleDeg: this.angleDeg + angleError,
        currentAngleDeg: this.angleDeg,
        currentRateDegPerSec: this.rateDegPerSec,
        dt: this.dt,
      });
    } else if (this.sm.mode === MODES.SAFE || this.sm.mode === MODES.FAULT) {
      this.thrusterCmd = this.pid.compute({
        targetAngleDeg: this.angleDeg + angleError,
        currentAngleDeg: this.angleDeg,
        currentRateDegPerSec: this.rateDegPerSec,
        dt: this.dt,
      });
    } else {
      this.thrusterCmd = 0;
    }

    if (
      this.propellantPct > 0 &&
      (this.sm.mode === MODES.NOMINAL || this.sm.mode === MODES.SAFE) &&
      Math.abs(angleError) <= this.angleDeadbandDeg &&
      Math.abs(this.rateDegPerSec) <= this.rateDeadbandDegPerSec
    ) {
      this.thrusterCmd = 0;
      this.pid.resetIntegral();
    }

    const burnAmount =
      Math.abs(this.thrusterCmd) * this.propellantBurnRatePerSec * this.dt;
    this.propellantPct = Math.max(0, this.propellantPct - burnAmount);

    if (this.propellantPct <= 0) {
      this.thrusterCmd = 0;
      if (!this.propellantDepletedLogged) {
        this.propellantDepletedLogged = true;
        events.push("[WARN] 추진제 고갈 - 추력기 비활성화");
      }
    }

    const angularAccel =
      this.thrusterCmd * this.inertiaGain - this.rateDegPerSec * this.damping;
    this.rateDegPerSec += angularAccel * this.dt;
    this.angleDeg = normalizeAngleDeg(this.angleDeg + this.rateDegPerSec * this.dt);

    return {
      telemetry: {
        tick: this.tick,
        mode: this.sm.mode,
        angleDeg: this.angleDeg,
        rateDegPerSec: this.rateDegPerSec,
        targetAngleDeg: activeTarget,
        thrusterCmd: this.thrusterCmd,
        propellantPct: this.propellantPct,
      },
      events,
    };
  }
}
