export function renderSpacecraft(ctx, width, height, telemetry) {
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2 + 12;
  const radius = 115;

  // 기준 원 및 0도 상단 마커
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // 목표 각도 가이드 선
  const targetRad = ((telemetry.targetAngleDeg - 90) * Math.PI) / 180;
  ctx.save();
  ctx.strokeStyle = "#38bdf8";
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(targetRad) * (radius + 14), cy + Math.sin(targetRad) * (radius + 14));
  ctx.stroke();
  ctx.restore();

  // 우주선 본체 회전
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((telemetry.angleDeg * Math.PI) / 180);

  // 선체 삼각형
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(28, 32);
  ctx.lineTo(0, 20);
  ctx.lineTo(-28, 32);
  ctx.closePath();
  ctx.fill();

  // 추력기 분사 표시
  if (Math.abs(telemetry.thrusterCmd) > 0.05) {
    ctx.fillStyle = telemetry.thrusterCmd > 0 ? "#fb923c" : "#facc15";
    const flameLen = Math.min(36, Math.abs(telemetry.thrusterCmd) * 36);
    if (telemetry.thrusterCmd > 0) {
      // 시계 방향 회전용 좌측 후방/측면 분사 표시
      ctx.beginPath();
      ctx.moveTo(-24, 18);
      ctx.lineTo(-24 - flameLen * 0.6, 28 + flameLen * 0.4);
      ctx.lineTo(-14, 24);
      ctx.closePath();
      ctx.fill();
    } else {
      // 반시계 방향 회전용 우측 분사 표시
      ctx.beginPath();
      ctx.moveTo(24, 18);
      ctx.lineTo(24 + flameLen * 0.6, 28 + flameLen * 0.4);
      ctx.lineTo(14, 24);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();

  // 상단 HUD 텍스트
  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText(`MODE: ${telemetry.mode}`, 14, 24);
  ctx.fillText(`TARGET: ${telemetry.targetAngleDeg.toFixed(0)}°`, 14, 42);
}
