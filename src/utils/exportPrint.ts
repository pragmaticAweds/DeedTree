import QRCode from 'qrcode';
import { TREE_SPECIES, getStageForPoints } from '../data/botanicalData';
import type { DeedTreeState } from '../types/deed';

export function buildShareUrl(handle?: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://deedtree.app';
  const cleanHandle = (handle || 'traveler').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return `${origin}/water/${encodeURIComponent(cleanHandle)}`;
}

export async function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 240,
    margin: 1,
    color: {
      dark: '#F3EFE6',
      light: '#0E241E',
    },
  });
}

/**
 * Exports a luminous Deep Emerald & Lantern Gold PNG "Seed Card" (1080x1350)
 * featuring the user's studio-illustrated living DeedTree stage artwork,
 * tree level name, current streak, Niyyah, and a scannable QR code + link.
 */
export async function downloadSeedCardPng(
  state: DeedTreeState,
  shareUrl: string
): Promise<void> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const species = TREE_SPECIES.olive;
  const totalPoints = state.deeds.reduce((sum, d) => sum + d.growthPoints, 0);
  const { current: stage } = getStageForPoints(totalPoints);

  // 1. Deep Velvet Emerald Sanctuary Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#071411');
  bgGrad.addColorStop(0.5, '#0C211C');
  bgGrad.addColorStop(1, '#071310');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient lantern gold halo
  const halo = ctx.createRadialGradient(width / 2, 540, 40, width / 2, 540, 480);
  halo.addColorStop(0, 'rgba(235, 191, 102, 0.14)');
  halo.addColorStop(1, 'rgba(8, 22, 19, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // 2. Refined Gold Hairline Frame
  ctx.strokeStyle = 'rgba(235, 191, 102, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // 3. Top Header
  ctx.fillStyle = '#EBBF66';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DEEDTREE  ·  SEED CARD', 84, 102);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9DB2A9';
  ctx.fillText(
    `STAGE 0${stage.level}  ·  ${stage.name.toUpperCase()}`,
    width - 84,
    102
  );

  ctx.strokeStyle = 'rgba(243, 239, 230, 0.1)';
  ctx.beginPath();
  ctx.moveTo(84, 122);
  ctx.lineTo(width - 84, 122);
  ctx.stroke();

  // 4. Title & Streak
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F3EFE6';
  ctx.font = '500 54px Georgia, serif';
  ctx.fillText(`${state.keeperName}’s ${species.name}`, width / 2, 196);

  ctx.fillStyle = '#EBBF66';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(
    `${stage.name}   ·   ${state.istiqamahDays}-Day Istiqamah Streak   ·   ${state.deeds.length} Deeds Rooted`,
    width / 2,
    238
  );

  // 5. Draw Studio-Illustrated Living Tree inside a sculptural Andalusian Arch
  const artworkSrc = `/trees/stage-${stage.level}.jpg`;
  await new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const fx = 210;
      const fy = 264;
      const fw = 660;
      const fh = 556;
      const archR = fw / 2;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fx, fy + fh);
      ctx.lineTo(fx, fy + archR);
      ctx.arc(fx + archR, fy + archR, archR, Math.PI, 0, false);
      ctx.lineTo(fx + fw, fy + fh);
      ctx.closePath();
      ctx.clip();

      // Cover crop 16:9 image neatly into the arch
      const drawH = fh;
      const drawW = (img.width / img.height) * drawH;
      const drawX = fx + (fw - drawW) / 2;
      ctx.drawImage(img, drawX, fy, drawW, drawH);
      ctx.restore();

      ctx.strokeStyle = 'rgba(232, 188, 100, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy + fh);
      ctx.lineTo(fx, fy + archR);
      ctx.arc(fx + archR, fy + archR, archR, Math.PI, 0, false);
      ctx.lineTo(fx + fw, fy + fh);
      ctx.closePath();
      ctx.stroke();
      resolve();
    };
    img.onerror = () => resolve();
    img.src = artworkSrc;
  });

  // 6. Quiet Niyyah Quote
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E6E0D3';
  ctx.font = 'italic 26px Georgia, serif';
  const trimmedNiyyah =
    state.dailyNiyyah.length > 72
      ? `${state.dailyNiyyah.slice(0, 72)}…`
      : state.dailyNiyyah;
  ctx.fillText(`“${trimmedNiyyah}”`, width / 2, 886);

  // 7. Divider
  ctx.strokeStyle = 'rgba(243, 239, 230, 0.12)';
  ctx.beginPath();
  ctx.moveTo(84, 948);
  ctx.lineTo(width - 84, 948);
  ctx.stroke();

  // 8. Left Footer Details
  ctx.textAlign = 'left';
  ctx.fillStyle = '#EBBF66';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PLANT YOUR LIVING SANCTUARY', 84, 1018);

  ctx.fillStyle = '#F3EFE6';
  ctx.font = '500 36px Georgia, serif';
  ctx.fillText(`${stage.name} · ${state.istiqamahDays}d Streak`, 84, 1068);

  ctx.fillStyle = '#9DB2A9';
  ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${species.name}  ·  ${state.dewdropsCollected} Wisdom Dewdrops collected`,
    84,
    1110
  );

  ctx.fillStyle = '#6CE0B3';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(shareUrl.replace(/^https?:\/\//, ''), 84, 1168);

  ctx.fillStyle = '#7E968D';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(
    '“A good word is like a good tree…” — Surah Ibrahim 14:24  ·  BuildGood × LaunchGood',
    84,
    1242
  );

  // 9. Right Scannable QR Code Seal
  try {
    const qrDataUrl = await generateQrDataUrl(shareUrl);
    await new Promise<void>((resolve) => {
      const qrImg = new Image();
      qrImg.onload = () => {
        const qSize = 186;
        const qx = width - 84 - qSize;
        const qy = 994;
        ctx.fillStyle = '#0E241E';
        ctx.fillRect(qx - 10, qy - 10, qSize + 20, qSize + 20);
        ctx.strokeStyle = 'rgba(235, 191, 102, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(qx - 10, qy - 10, qSize + 20, qSize + 20);
        ctx.drawImage(qrImg, qx, qy, qSize, qSize);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#EBBF66';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('SCAN TO GROW', qx + qSize / 2, qy + qSize + 30);
        resolve();
      };
      qrImg.onerror = () => resolve();
      qrImg.src = qrDataUrl;
    });
  } catch {
    // ignore
  }

  const link = document.createElement('a');
  link.download = `deedtree-seed-card-stage-${stage.level}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
