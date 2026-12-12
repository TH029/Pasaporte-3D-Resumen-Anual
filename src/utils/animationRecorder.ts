import html2canvas from 'html2canvas-pro';
import { LeatherColor, SpreadIndex, getLeatherTheme } from './passportModel';

export interface VideoMimeChoice {
  mimeType: string;
  extension: 'webm' | 'mp4';
}

export function pickSupportedVideoMimeType(): VideoMimeChoice | null {
  if (typeof MediaRecorder === 'undefined') return null;

  const candidates: Array<VideoMimeChoice> = [
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
    { mimeType: 'video/mp4', extension: 'mp4' },
  ];

  for (const choice of candidates) {
    if (
      typeof MediaRecorder.isTypeSupported !== 'function' ||
      MediaRecorder.isTypeSupported(choice.mimeType)
    ) {
      return choice;
    }
  }
  return { mimeType: '', extension: 'webm' };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function drawStudioDesk(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#DBE8DE';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(24, 58, 38, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Soft sunlit window gradient
  const grad = ctx.createRadialGradient(width * 0.35, height * 0.15, 20, width * 0.45, height * 0.4, width * 0.75);
  grad.addColorStop(0, 'rgba(255, 255, 245, 0.48)');
  grad.addColorStop(1, 'rgba(16, 40, 26, 0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function createBackCoverCanvas(leatherColor: LeatherColor, width: number, height: number): HTMLCanvasElement {
  const theme = getLeatherTheme(leatherColor);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, theme.highlightHex);
  grad.addColorStop(0.6, theme.baseHex);
  grad.addColorStop(1, theme.shadowHex);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, [18, 4, 4, 18]);
  ctx.fill();

  // Stitched inner border
  ctx.strokeStyle = theme.stitchHex;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.roundRect(16, 16, width - 32, height - 32, [12, 2, 2, 12]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle debossed back emblem
  ctx.fillStyle = theme.foilHex;
  ctx.globalAlpha = 0.72;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARCHIVO DE FIN DE AÑO', width / 2, height / 2 - 8);
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText('EDICIÓN ENCUADERNADA EN CUERO', width / 2, height / 2 + 16);
  ctx.globalAlpha = 1;

  return canvas;
}

export interface RecordPassportVideoOptions {
  spreadElements: Array<HTMLDivElement | null>;
  leatherColor: LeatherColor;
  onSpreadChange: (spread: SpreadIndex) => void;
  onCountdownSecond?: (secondsLeft: number) => void;
}

export async function recordPassportFlipVideo({
  spreadElements,
  leatherColor,
  onSpreadChange,
  onCountdownSecond,
}: RecordPassportVideoOptions): Promise<{
  blob: Blob;
  extension: 'webm' | 'mp4';
}> {
  const mimeChoice = pickSupportedVideoMimeType();
  if (!mimeChoice) {
    throw new Error('Tu navegador no soporta MediaRecorder para grabar video.');
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Capture Cover (0) + Hoja 1..4 (1..4) flat high-res canvases
  const capturedSpreads: HTMLCanvasElement[] = [];
  for (let i = 0; i < 5; i++) {
    const el = spreadElements[i];
    if (!el) {
      throw new Error('No se encontraron las hojas para grabar la animación.');
    }
    const shot = await html2canvas(el, {
      scale: 1.5,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    });
    capturedSpreads.push(shot);
  }

  const coverCanvas = capturedSpreads[0];
  const spreadCanvases = capturedSpreads.slice(1); // 4 double-page spreads
  const backCoverCanvas = createBackCoverCanvas(
    leatherColor,
    coverCanvas.width,
    coverCanvas.height
  );

  // Offscreen recording stage
  const stageCanvas = document.createElement('canvas');
  stageCanvas.width = 1200;
  stageCanvas.height = 760;
  const ctx = stageCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo de grabación.');
  }

  const stream = stageCanvas.captureStream(30);
  const recorderOptions: MediaRecorderOptions = mimeChoice.mimeType
    ? { mimeType: mimeChoice.mimeType, videoBitsPerSecond: 3_500_000 }
    : { videoBitsPerSecond: 3_500_000 };

  const recorder = new MediaRecorder(stream, recorderOptions);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      const type = mimeChoice.mimeType || 'video/webm';
      resolve(new Blob(chunks, { type }));
    };
    recorder.onerror = () => {
      reject(new Error('Error durante la grabación de video.'));
    };
  });

  // Geometry on 1200x760 stage
  const bookW = 860;
  const bookH = 566;
  const halfW = bookW / 2;
  const bookX = (stageCanvas.width - bookW) / 2;
  const bookY = (stageCanvas.height - bookH) / 2;
  const spineX = bookX + halfW;

  const drawHalfFromSpread = (
    spreadCanvas: HTMLCanvasElement,
    half: 'left' | 'right',
    dx: number,
    dy: number,
    dw: number,
    dh: number
  ) => {
    const sx = half === 'left' ? 0 : spreadCanvas.width / 2;
    const sw = spreadCanvas.width / 2;
    ctx.drawImage(spreadCanvas, sx, 0, sw, spreadCanvas.height, dx, dy, dw, dh);
  };

  const TOTAL_DURATION_MS = 5000;
  // 5 transitions across 5000ms:
  // 0->1 (Portada -> Hoja 1): 300..1150ms
  // 1->2 (Hoja 1 -> Hoja 2): 1250..2100ms
  // 2->3 (Hoja 2 -> Hoja 3): 2200..3050ms
  // 3->4 (Hoja 3 -> Hoja 4): 3150..4000ms
  // 4->5 (Hoja 4 -> Contraportada): 4100..4850ms
  const phases = [
    { start: 250, end: 1100, from: 0, to: 1 },
    { start: 1200, end: 2050, from: 1, to: 2 },
    { start: 2150, end: 3000, from: 2, to: 3 },
    { start: 3100, end: 3950, from: 3, to: 4 },
    { start: 4050, end: 4850, from: 4, to: 5 },
  ];

  // Reset live book to Portada at start
  onSpreadChange(0);
  let lastLiveSpread: SpreadIndex = 0;
  let lastCountdown = 5;
  onCountdownSecond?.(5);

  recorder.start(200);
  const startTime = performance.now();

  await new Promise<void>((resolve) => {
    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      const secsLeft = Math.max(1, Math.ceil((TOTAL_DURATION_MS - elapsed) / 1000));
      if (secsLeft !== lastCountdown) {
        lastCountdown = secsLeft;
        onCountdownSecond?.(secsLeft);
      }

      drawStudioDesk(ctx, stageCanvas.width, stageCanvas.height);

      // Determine current state & active flip phase
      let activePhase: (typeof phases)[number] | null = null;
      let completedIndex = 0;

      for (const phase of phases) {
        if (elapsed >= phase.start && elapsed <= phase.end) {
          activePhase = phase;
          completedIndex = phase.from;
          break;
        }
        if (elapsed > phase.end) {
          completedIndex = phase.to;
        }
      }

      // Sync live 3D DOM book with recording phase
      const targetLiveSpread = Math.min(4, activePhase ? activePhase.to : completedIndex) as SpreadIndex;
      if (targetLiveSpread !== lastLiveSpread) {
        lastLiveSpread = targetLiveSpread;
        onSpreadChange(targetLiveSpread);
      }

      // Draw book shadow
      ctx.save();
      ctx.fillStyle = 'rgba(10, 26, 16, 0.28)';
      ctx.filter = 'blur(18px)';
      if (!activePhase && completedIndex === 0) {
        ctx.fillRect(spineX - halfW / 2 + 6, bookY + 14, halfW, bookH);
      } else if (!activePhase && completedIndex === 5) {
        ctx.fillRect(spineX - halfW / 2 + 6, bookY + 14, halfW, bookH);
      } else {
        ctx.fillRect(bookX + 6, bookY + 14, bookW, bookH);
      }
      ctx.restore();

      if (!activePhase) {
        if (completedIndex === 0) {
          // Closed Front Cover centered
          ctx.drawImage(coverCanvas, spineX - halfW / 2, bookY, halfW, bookH);
        } else if (completedIndex === 5) {
          // Closed Back Cover centered
          ctx.drawImage(backCoverCanvas, spineX - halfW / 2, bookY, halfW, bookH);
        } else {
          // Open double-page spread
          ctx.drawImage(spreadCanvases[completedIndex - 1], bookX, bookY, bookW, bookH);
        }
      } else {
        const rawT = (elapsed - activePhase.start) / (activePhase.end - activePhase.start);
        const t = easeInOutCubic(Math.min(1, Math.max(0, rawT)));
        const angle = t * Math.PI; // 0 -> PI
        const cosA = Math.cos(angle);

        // Shift center smoothly when opening (0->1) or closing (4->5)
        let offsetX = 0;
        if (activePhase.from === 0) offsetX = -halfW / 2 * (1 - t);
        if (activePhase.to === 5) offsetX = -halfW / 2 * t;

        const curSpineX = spineX + offsetX;
        const curLeftX = curSpineX - halfW;

        // Draw static Left base (if from >= 1)
        if (activePhase.from >= 1) {
          drawHalfFromSpread(
            spreadCanvases[activePhase.from - 1],
            'left',
            curLeftX,
            bookY,
            halfW,
            bookH
          );
        }

        // Draw static Right base (if to <= 4)
        if (activePhase.to <= 4) {
          drawHalfFromSpread(
            spreadCanvases[activePhase.to - 1],
            'right',
            curSpineX,
            bookY,
            halfW,
            bookH
          );
        }

        // Draw turning 3D leaf
        const flipWidth = Math.max(2, Math.abs(cosA) * halfW);
        const lift = Math.sin(angle) * 18; // subtle vertical 3D lift

        ctx.save();
        // Cast shadow under turning leaf
        ctx.fillStyle = `rgba(0, 0, 0, ${0.22 * Math.sin(angle)})`;
        if (cosA >= 0) {
          ctx.fillRect(curSpineX, bookY, flipWidth + 14, bookH);
        } else {
          ctx.fillRect(curSpineX - flipWidth - 14, bookY, flipWidth + 14, bookH);
        }

        if (cosA >= 0) {
          // First half of flip: showing Front of turning leaf on Right side
          if (activePhase.from === 0) {
            ctx.drawImage(coverCanvas, curSpineX, bookY - lift * 0.25, flipWidth, bookH + lift * 0.5);
          } else {
            drawHalfFromSpread(
              spreadCanvases[activePhase.from - 1],
              'right',
              curSpineX,
              bookY - lift * 0.25,
              flipWidth,
              bookH + lift * 0.5
            );
          }
          // Specular highlight / shadow gradient on turning leaf
          const shade = ctx.createLinearGradient(curSpineX, 0, curSpineX + flipWidth, 0);
          shade.addColorStop(0, `rgba(0,0,0,${0.18 * (1 - cosA)})`);
          shade.addColorStop(1, 'rgba(255,255,255,0.08)');
          ctx.fillStyle = shade;
          ctx.fillRect(curSpineX, bookY - lift * 0.25, flipWidth, bookH + lift * 0.5);
        } else {
          // Second half of flip: showing Back of turning leaf on Left side
          const xPos = curSpineX - flipWidth;
          if (activePhase.to <= 4) {
            drawHalfFromSpread(
              spreadCanvases[activePhase.to - 1],
              'left',
              xPos,
              bookY - lift * 0.25,
              flipWidth,
              bookH + lift * 0.5
            );
          } else {
            ctx.drawImage(backCoverCanvas, xPos, bookY - lift * 0.25, flipWidth, bookH + lift * 0.5);
          }
          const shade = ctx.createLinearGradient(xPos, 0, curSpineX, 0);
          shade.addColorStop(0, 'rgba(255,255,255,0.08)');
          shade.addColorStop(1, `rgba(0,0,0,${0.18 * (1 + cosA)})`);
          ctx.fillStyle = shade;
          ctx.fillRect(xPos, bookY - lift * 0.25, flipWidth, bookH + lift * 0.5);
        }
        ctx.restore();
      }

      if (elapsed < TOTAL_DURATION_MS) {
        requestAnimationFrame(renderFrame);
      } else {
        resolve();
      }
    };

    requestAnimationFrame(renderFrame);
  });

  if (recorder.state !== 'inactive') {
    recorder.stop();
  }
  const blob = await stopPromise;
  stream.getTracks().forEach((track) => track.stop());

  return { blob, extension: mimeChoice.extension };
}
