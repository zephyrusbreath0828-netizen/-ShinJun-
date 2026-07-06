/**
 * Utility to generate a highly polished, authentic-looking Japanese Goshuin (sacred seal stamp)
 * dynamically on an HTML5 canvas as a robust client-side fallback.
 */
export function drawFallbackGoshuin(
  shrineName: string,
  lineage: string,
  dateString: string
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Draw Washi (Japanese Paper) Background with subtle textures
  ctx.fillStyle = '#fbf9f3'; // Rich off-white cream
  ctx.fillRect(0, 0, 600, 600);

  // Add subtle paper grain/fiber texture
  ctx.strokeStyle = 'rgba(210, 195, 175, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    const sx = Math.random() * 600;
    const sy = Math.random() * 600;
    const len = 10 + Math.random() * 30;
    const angle = Math.random() * Math.PI * 2;
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(angle) * len, sy + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Draw delicate outer charcoal frame
  ctx.strokeStyle = 'rgba(60, 50, 40, 0.08)';
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, 560, 560);

  // 2. Draw Vermilion Seals (朱印)
  const drawSeal = (
    cx: number,
    cy: number,
    size: number,
    text: string,
    isCircle: boolean = false
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    // Add micro-rotation for organic, hand-pressed look
    ctx.rotate((Math.random() - 0.5) * 0.04);

    const vermilion = '#d3381c'; // Traditional Vermilion Red
    ctx.strokeStyle = vermilion;
    ctx.fillStyle = vermilion;

    // Distressed stamp effect using clip and noise
    ctx.lineWidth = Math.max(3, size * 0.04);
    
    // Draw outer boundary with slight imperfections
    ctx.beginPath();
    if (isCircle) {
      const radius = size / 2;
      for (let angle = 0; angle < Math.PI * 2; angle += 0.05) {
        const jitter = (Math.random() - 0.5) * (size * 0.012);
        const r = radius + jitter;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (angle === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    } else {
      const half = size / 2;
      ctx.beginPath();
      // Draw distressed square borders
      const drawDistressedLine = (x1: number, y1: number, x2: number, y2: number) => {
        const steps = 15;
        ctx.moveTo(x1, y1);
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const lx = x1 + (x2 - x1) * t;
          const ly = y1 + (y2 - y1) * t;
          const jx = (Math.random() - 0.5) * (size * 0.008);
          const jy = (Math.random() - 0.5) * (size * 0.008);
          ctx.lineTo(lx + jx, ly + jy);
        }
      };
      drawDistressedLine(-half, -half, half, -half);
      drawDistressedLine(half, -half, half, half);
      drawDistressedLine(half, half, -half, half);
      drawDistressedLine(-half, half, -half, -half);
      ctx.stroke();
    }

    // Draw seal script/traditional text inside the stamp
    ctx.font = `bold ${size * 0.28}px "Yu Mincho", "MS Mincho", "Hiragino Mincho ProN", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Add ink fading/roughness by using transparency and light scratching
    ctx.globalAlpha = 0.85 + Math.random() * 0.1;
    
    if (text.length === 2) {
      ctx.fillText(text[0], -size * 0.22, -size * 0.1);
      ctx.fillText(text[1], size * 0.22, size * 0.1);
    } else if (text.length === 4) {
      // Quad split (read right-to-left, top-to-bottom vertically)
      ctx.fillText(text[0], size * 0.2, -size * 0.2); // Right Top
      ctx.fillText(text[1], size * 0.2, size * 0.2);  // Right Bottom
      ctx.fillText(text[2], -size * 0.2, -size * 0.2); // Left Top
      ctx.fillText(text[3], -size * 0.2, size * 0.2);  // Left Bottom
    } else {
      ctx.fillText(text.substring(0, 3), 0, 0);
    }

    // Sprinkle micro specks of un-inked washi inside the stamp
    ctx.fillStyle = '#fbf9f3';
    for (let i = 0; i < size * 0.4; i++) {
      const rx = (Math.random() - 0.5) * size * 0.85;
      const ry = (Math.random() - 0.5) * size * 0.85;
      const rSize = 1 + Math.random() * 3;
      ctx.fillRect(rx, ry, rSize, rSize);
    }

    ctx.restore();
  };

  // Center Main Seal: Reflects Shrine Lineage
  let mainSealText = '神璽印章'; // Default "Seal of the Deity"
  if (lineage.includes('稲荷')) mainSealText = '稲荷神璽';
  else if (lineage.includes('八幡')) mainSealText = '八幡大神';
  else if (lineage.includes('天神')) mainSealText = '天満宮印';
  else if (lineage.includes('伊勢')) mainSealText = '神宮司印';
  else if (lineage.includes('出雲')) mainSealText = '出雲神璽';
  else if (lineage.includes('宗像')) mainSealText = '厳島社印';

  // Main Seal: Size 220, centered slightly shifted
  drawSeal(300, 320, 210, mainSealText, false);

  // Top Right Sub-Seal (Small Circular Seal): "奉拝" (Hohai) or shrine symbol
  drawSeal(470, 110, 80, '奉拝印', true);

  // Bottom Left Sub-Seal (Small Square Seal): "参拝" (Sanpai)
  drawSeal(120, 480, 75, '参拝記念', false);


  // 3. Draw Calligraphy Callout (墨書き)
  const drawCalligraphy = (
    text: string,
    x: number,
    y: number,
    fontSize: number,
    isVertical: boolean = true,
    letterSpacing: number = 10
  ) => {
    ctx.save();
    // Soft blur to simulate brush bleeding on Washi paper
    ctx.shadowColor = 'rgba(26, 26, 26, 0.4)';
    ctx.shadowBlur = 1.5;
    ctx.fillStyle = '#1e1c1a'; // Charcoal grey black (Sumie style)

    ctx.font = `bold ${fontSize}px "Yu Mincho", "MS Mincho", "Hiragino Mincho ProN", "HG 行書体", serif`;

    if (isVertical) {
      ctx.textAlign = 'center';
      let currentY = y;
      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        ctx.fillText(char, x, currentY);
        currentY += fontSize + letterSpacing;
      }
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(text, x, y);
    }
    ctx.restore();
  };

  // Calligraphy 1: "奉拝" (Hohai - "Worshipped with reverence")
  drawCalligraphy('奉拝', 470, 200, 36, true, 16);

  // Calligraphy 2: Shrine Name (Vertical Center-Left)
  // Split the shrine name to fit beautifully
  let displayShrineName = shrineName;
  if (displayShrineName.endsWith('（シミュレーション）')) {
    displayShrineName = displayShrineName.replace('（シミュレーション）', '');
  }
  if (displayShrineName.length > 8) {
    // If very long, draw with slightly smaller size
    drawCalligraphy(displayShrineName, 300, 110, Math.max(30, 440 / displayShrineName.length), true, 10);
  } else {
    drawCalligraphy(displayShrineName, 300, 120, 48, true, 14);
  }

  // Calligraphy 3: Date (Left side)
  // Format Japanese date: e.g. "令和八年七月一日" or converted standard format
  let displayDate = dateString;
  try {
    const d = new Date(dateString);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const day = d.getDate();
      // Simple format
      displayDate = `令和八年 参拝 ${month}月 ${day}日`;
    }
  } catch (e) {
    // fallback
  }
  
  drawCalligraphy(displayDate, 120, 140, 22, true, 8);

  return canvas.toDataURL('image/png');
}
