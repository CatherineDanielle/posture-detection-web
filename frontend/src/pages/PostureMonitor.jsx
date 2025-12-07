import React, { useRef, useEffect, useState } from "react";
import CameraFeed from "../components/CameraFeed";
import OverlayAlert from "../components/OverlayAlert";
import PipButton from "../components/PipButton";
import { drawVideoToCanvas, canvasToImageBitmap } from "../utils/canvas";

export default function PostureMonitor() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const workerRef = useRef(null);
  const rafRef = useRef(null);

  const [running, setRunning] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [opacity, setOpacity] = useState(0.7);
  const [message, setMessage] = useState("");
  const [confidence, setConfidence] = useState(0);

  useEffect(() => {
    // create offscreen canvas
    canvasRef.current = document.createElement("canvas");
    canvasRef.current.width = 640;
    canvasRef.current.height = 480;

    // init worker
    workerRef.current = new Worker(new URL("../workers/modelWorker.js", import.meta.url), { type: "module" });
    workerRef.current.postMessage({ type: "init" });
    workerRef.current.onmessage = (ev) => {
      const { type, result } = ev.data;
      if (type === "result") {
        setConfidence(Math.round(result.confidence * 100));
        if (result.bad) {
          setMessage(result.reason || "Posisi kurang bagus");
          setAlertVisible(true);
        } else {
          // hide alert after short time
          setTimeout(() => setAlertVisible(false), 700);
        }
      }
    };

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  async function startLoop() {
    setRunning(true);
    async function loop() {
      if (!videoRef.current || videoRef.current.readyState < 2) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      drawVideoToCanvas(videoRef.current, canvasRef.current);

      // send frame to worker
      const bitmap = await canvasToImageBitmap(canvasRef.current);
      workerRef.current.postMessage({ type: "frame", bitmap }, [bitmap]);

      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
  }

  function stopLoop() {
    setRunning(false);
    cancelAnimationFrame(rafRef.current);
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex gap-4">
        <div>
          <CameraFeed videoClass="w-[640px] h-[480px]" ref={videoRef} />
        </div>

        <div className="bg-white p-4 rounded shadow">
          <div className="mb-2">Status: {running ? "Running" : "Stopped"}</div>
          <div className="mb-2">Confidence: {confidence}%</div>
          <div className="flex gap-2">
            <button onClick={startLoop} className="px-3 py-2 bg-sky-600 text-white rounded">Start</button>
            <button onClick={stopLoop} className="px-3 py-2 border rounded">Stop</button>
            <PipButton videoRef={videoRef} />
          </div>

          <div className="mt-4">
            <label className="text-sm">Opacity: {Math.round(opacity * 100)}%</label>
            <input type="range" min="0.1" max="1" step="0.05" value={opacity} onChange={e => setOpacity(Number(e.target.value))} className="w-full mt-2" />
          </div>
        </div>
      </div>

      <OverlayAlert visible={alertVisible} opacity={opacity} message={message}
        onClose={() => setAlertVisible(false)} onSnooze={() => { setAlertVisible(false); /* TODO: implement snooze */ }} />
    </div>
  );
}
