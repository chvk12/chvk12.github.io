export class AttitudeCanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
  }

  render({ mode, angleDeg, targetAngleDeg, thrusterCmd }) {
    if (!this.canvas || !this.ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(240, Math.floor(rect.width || 360));
    const height = Math.max(240, Math.floor(rect.height || 360));

    if (
      this.canvas.width !== Math.floor(width * dpr) ||
      this.canvas.height !== Math.floor(height * dpr)
    ) {
      this.canvas.width = Math.floor(width * dpr);
      this.canvas.height = Math.floor(height * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // 배경 클리어
    ctx.fillStyle = "#060913";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2 + 12;
    const radius = Math.min(width, height) * 0.34;

    // 기준 원형 궤적 가이드
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 목표 각도(Target) 점선 가이드
    const targetRad = ((targetAngleDeg - 90) * Math.PI) / 180;
    const tx = cx + Math.cos(targetRad) * (radius + 18);
    const ty = cy + Math.sin(targetRad) * (radius + 18);

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.restore();

    // 우주선 기체(삼각형) 회전 렌더링
    const angleRad = (angleDeg * Math.PI) / 180;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);

    // 추력 명령(thrusterCmd) 표시
    if (Math.abs(thrusterCmd) > 0.03) {
      const flameLen = Math.min(36, Math.abs(thrusterCmd) * 34);
      ctx.fillStyle = thrusterCmd > 0 ? "#f97316" : "#a855f7";
      ctx.beginPath();
      if (thrusterCmd > 0) {
        // 좌측 추력기 분사 -> 우측 회전 토크
        ctx.moveTo(-14, 14);
        ctx.lineTo(-24 - flameLen, 18);
        ctx.lineTo(-10, 22);
      } else {
        // 우측 추력기 분사 -> 좌측 회전 토크
        ctx.moveTo(14, 14);
        ctx.lineTo(24 + flameLen, 18);
        ctx.lineTo(10, 22);
      }
      ctx.closePath();
      ctx.fill();
    }

    // 우주선 본체
    ctx.fillStyle = mode === "FAULT" ? "#ef4444" : "#e2e8f0";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(20, 22);
    ctx.lineTo(0, 12);
    ctx.lineTo(-20, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // 좌측 상단 상태 오버레이
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 12px monospace";
    ctx.fillText(`MODE: ${mode}`, 14, 24);
    ctx.fillText(`TARGET: ${Number(targetAngleDeg).toFixed(0)}°`, 14, 42);

    ctx.restore();
  }
}
