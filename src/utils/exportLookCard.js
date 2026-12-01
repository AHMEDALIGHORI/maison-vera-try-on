import { formatPrice } from '../data/bags';

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Composites an editorial 1080x1350 magazine poster PNG combining:
 * - The model wearing the selected bag
 * - Product inset shot
 * - Custom hot-foil monogram preview
 * - Hardware finish, price & atelier provenance
 */
export async function exportLookCard({
  bag,
  currency,
  monogramText,
  monogramFoil,
  hardwareFinish,
}) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Editorial alabaster background
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#FAFAF7');
  grad.addColorStop(1, '#EFECE4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Architectural outer hairline frame
  ctx.strokeStyle = 'rgba(14,14,14,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Header brand & issue number
  ctx.fillStyle = '#0E0E0E';
  ctx.font = '600 34px Georgia, serif';
  ctx.fillText('MAISON VÉRA.', 74, 102);

  ctx.fillStyle = '#6E6B65';
  ctx.font = '500 16px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('PRIVATE LOOKBOOK · EDITION 09', W - 74, 96);
  ctx.textAlign = 'left';

  // Behind-head magazine title
  ctx.fillStyle = 'rgba(14,14,14,0.12)';
  ctx.font = 'italic 400 118px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('One model.', W / 2, 240);
  ctx.fillText('Every bag.', W / 2, 345);
  ctx.textAlign = 'left';

  // Draw model wearing the bag
  try {
    const modelImg = await loadImg(bag.modelImage);
    const mh = 1060;
    const mw = (modelImg.naturalWidth / modelImg.naturalHeight) * mh;
    ctx.drawImage(modelImg, (W - mw) / 2, H - mh - 36, mw, mh);
  } catch {
    // ignore if image load fails
  }

  // Right-side floating product card
  const cardX = W - 310;
  const cardY = 180;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, 236, 280, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(14,14,14,0.1)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  try {
    const prodImg = await loadImg(bag.productImage);
    ctx.drawImage(prodImg, cardX + 26, cardY + 22, 184, 184);
  } catch {
    // ignore
  }

  ctx.fillStyle = '#6E6B65';
  ctx.font = '500 13px monospace';
  ctx.fillText(bag.carryStyle.toUpperCase(), cardX + 22, cardY + 236);
  ctx.fillStyle = '#0E0E0E';
  ctx.font = '600 18px monospace';
  ctx.fillText(formatPrice(bag.priceInr, currency), cardX + 22, cardY + 262);

  // Bottom-left editorial caption card
  const boxX = 72;
  const boxY = H - 300;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, 450, 224, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(14,14,14,0.12)';
  ctx.stroke();

  ctx.fillStyle = '#6E6B65';
  ctx.font = '500 14px monospace';
  ctx.fillText(`${bag.color.toUpperCase()} · ${hardwareFinish.toUpperCase()}`, boxX + 28, boxY + 42);

  ctx.fillStyle = '#0E0E0E';
  ctx.font = '500 40px Georgia, serif';
  ctx.fillText(bag.name, boxX + 28, boxY + 92);

  ctx.fillStyle = '#55524C';
  ctx.font = '400 17px sans-serif';
  ctx.fillText(bag.subtitle, boxX + 28, boxY + 124);

  ctx.fillStyle = '#0E0E0E';
  ctx.font = '600 22px monospace';
  ctx.fillText(formatPrice(bag.priceInr, currency), boxX + 28, boxY + 168);

  // Monogram leather tag pill inside caption card
  const tagText = monogramText || 'M.V';
  ctx.fillStyle = '#191614';
  ctx.beginPath();
  ctx.roundRect(boxX + 268, boxY + 144, 152, 50, 10);
  ctx.fill();
  ctx.fillStyle =
    monogramFoil === 'Gold' ? '#E8C36C' : monogramFoil === 'Silver' ? '#DCE2EC' : '#6A625B';
  ctx.font = '500 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(tagText, boxX + 344, boxY + 177);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#6E6B65';
  ctx.font = '400 13px monospace';
  ctx.fillText(bag.origin.toUpperCase(), boxX + 28, boxY + 202);

  // Trigger download
  const link = document.createElement('a');
  link.download = `maison-vera-${bag.id}-look-card.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
