export interface ResultCardPngParams {
  fullName: string;
  participantCode: string;
  rollNumber: string;
  language: string;
  score: number;
  maxScore: number;
  roundsCompleted: number;
  timeTakenFormatted: string;
  hintsUsed: number;
  treasureWord: string;
  status: string;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function downloadResultCardPng(params: ResultCardPngParams): Promise<void> {
  const width = 1200;
  const height = 700;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#09090A');
  bg.addColorStop(0.5, '#191512');
  bg.addColorStop(1, '#09090A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle futuristic grid
  ctx.strokeStyle = 'rgba(255, 130, 57, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Radial orange spotlight
  const glow = ctx.createRadialGradient(width / 2, 180, 20, width / 2, 220, 480);
  glow.addColorStop(0, 'rgba(255, 130, 57, 0.24)');
  glow.addColorStop(1, 'rgba(255, 130, 57, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer glowing border card
  drawRoundedRect(ctx, 32, 32, width - 64, height - 64, 24);
  ctx.fillStyle = 'rgba(16, 13, 11, 0.86)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#FF8239';
  ctx.stroke();

  // Load official logos cleanly
  const [vviscImg, vvitImg] = await Promise.all([
    loadImage('/assets/logos/vvisc-logo.png'),
    loadImage('/assets/logos/vvit-logo.png'),
  ]);

  if (vviscImg) {
    ctx.drawImage(vviscImg, 72, 56, 76, 76);
  }
  if (vvitImg) {
    ctx.drawImage(vvitImg, width - 210, 62, 138, 64);
  }

  // Top Header Text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFAB69';
  ctx.font = 'bold 18px "Orbitron", "Segoe UI", sans-serif';
  ctx.fillText('VVISC × VVIT UNIVERSITY', width / 2, 84);

  ctx.fillStyle = '#FFF4EA';
  ctx.font = 'bold 34px "Orbitron", "Segoe UI", sans-serif';
  ctx.fillText('HACK THE CODE — TREASURE UNLOCKED', width / 2, 126);

  // Divider line
  ctx.strokeStyle = 'rgba(255, 130, 57, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 152);
  ctx.lineTo(width - 72, 152);
  ctx.stroke();

  // Winner Name Banner
  ctx.fillStyle = '#FF8239';
  ctx.font = 'bold 16px "JetBrains Mono", monospace';
  ctx.fillText('MISSION ACCOMPLISHED • CONGRATULATIONS', width / 2, 192);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px "Space Grotesk", "Segoe UI", sans-serif';
  ctx.fillText(params.fullName.toUpperCase(), width / 2, 244);

  ctx.fillStyle = '#C8BDB5';
  ctx.font = '18px "Space Grotesk", "Segoe UI", sans-serif';
  ctx.fillText(
    'Successfully cracked all three rounds, fixed the final bug, and unlocked the vault.',
    width / 2,
    280,
  );

  // Stats grid (2 rows x 4 columns)
  const cells = [
    { label: 'PARTICIPANT ID', value: params.participantCode },
    { label: 'ROLL NUMBER', value: params.rollNumber },
    { label: 'LANGUAGE', value: params.language },
    { label: 'TREASURE WORD', value: params.treasureWord || 'VERIFIED' },
    { label: 'FINAL SCORE', value: `${params.score} / ${params.maxScore}` },
    { label: 'ROUNDS COMPLETED', value: `${params.roundsCompleted} / 3` },
    { label: 'TIME TAKEN', value: params.timeTakenFormatted },
    { label: 'HINTS USED', value: `${params.hintsUsed} • ${params.status}` },
  ];

  const startX = 72;
  const startY = 318;
  const gapX = 20;
  const gapY = 20;
  const cellW = (width - 144 - gapX * 3) / 4;
  const cellH = 116;

  cells.forEach((cell, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = startX + col * (cellW + gapX);
    const y = startY + row * (cellH + gapY);

    drawRoundedRect(ctx, x, y, cellW, cellH, 16);
    ctx.fillStyle = '#191512';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 130, 57, 0.42)';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#C8BDB5';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText(cell.label, x + 18, y + 36);

    ctx.fillStyle = idx === 3 || idx === 4 ? '#FFAB69' : '#FFF4EA';
    ctx.font = 'bold 24px "Orbitron", "Segoe UI", sans-serif';
    const textVal = cell.value.length > 15 ? `${cell.value.slice(0, 14)}…` : cell.value;
    ctx.fillText(textVal, x + 18, y + 82);
  });

  // Footer verification line
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFAB69';
  ctx.font = 'bold 15px "JetBrains Mono", monospace';
  ctx.fillText(
    'Show this completion card to the event coordinator for verification • © 2026 VVISC | VVIT University',
    width / 2,
    height - 56,
  );

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const safeRoll = params.rollNumber.replace(/[^A-Za-z0-9_-]/g, '') || 'PARTICIPANT';
  link.download = `HACK-THE-CODE-${safeRoll}-Result.png`;
  link.href = dataUrl;
  link.click();
}
