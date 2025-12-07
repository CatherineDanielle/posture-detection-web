// src/workers/modelWorker.js
importScripts("https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/ort.min.js");

let session = null;

self.onmessage = async (ev) => {
  const { type, bitmap } = ev.data;

  // Load model dulu (sekali di awal)
  if (type === "init") {
    session = await ort.InferenceSession.create("/src/ai/models/best.onnx", {
      executionProviders: ["wasm"], // atau ["webgl"] kalau mau GPU browser
    });
    self.postMessage({ type: "loaded" });
    return;
  }

  // Terima frame dari React (bitmap)
  if (type === "frame") {
    // Convert dari ImageBitmap → Float32Array Tensor
    const tensor = await convertToTensor(bitmap);

    // Jalankan inference
    const outputs = await session.run({ images: tensor });

    bitmap.close();

    // Ambil output YOLO (biasanya outputs["output0"])
    const result = outputs[Object.keys(outputs)[0]]; 

    // kirim hasil ke frontend
    self.postMessage({ type: "result", result });
  }
};

// Convert frame ke Tensor (sesuai YOLOv8 ONNX input)
async function convertToTensor(bitmap) {
  const w = bitmap.width;
  const h = bitmap.height;

  // Convert ke ImageData
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  const img = ctx.getImageData(0, 0, w, h).data;

  // YOLO expects float32 RGB normalized 0–1
  const tensor = new Float32Array(w * h * 3);

  let idx = 0;
  for (let i = 0; i < img.length; i += 4) {
    tensor[idx++] = img[i] / 255;     // R
    tensor[idx++] = img[i + 1] / 255; // G
    tensor[idx++] = img[i + 2] / 255; // B
  }

  return new ort.Tensor("float32", tensor, [1, 3, h, w]);
}
