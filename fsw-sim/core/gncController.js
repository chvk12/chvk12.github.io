export class AttitudePidController {
  constructor({ kp = 0.7, ki = 0.01, kd = 1.6, maxCmd = 1.0 } = {}) {
    this.kp = kp;
    this.ki = ki;
    this.kd = kd;
    this.maxCmd = maxCmd;
    this.integral = 0;
  }

  resetIntegral() {
    this.integral = 0;
  }

  compute({ targetAngleDeg, currentAngleDeg, currentRateDegPerSec, dt }) {
    const error = targetAngleDeg - currentAngleDeg;
    this.integral = Math.max(-50, Math.min(50, this.integral + error * dt));
    const derivative = -currentRateDegPerSec;

    const rawCmd = this.kp * error + this.ki * this.integral + this.kd * derivative;
    return Math.max(-this.maxCmd, Math.min(this.maxCmd, rawCmd));
  }
}
