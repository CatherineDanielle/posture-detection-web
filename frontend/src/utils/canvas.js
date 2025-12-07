export function drawVideoToCanvas(video, canvas) {
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
}

export async function canvasToImageBitmap(canvas) {
  // faster transfer to Web Worker
  return await createImageBitmap(canvas);
}
