import React from "react";

export default function OverlayAlert({ visible, opacity = 0.75, message = "", onClose = () => {}, onSnooze = () => {} }) {
  if (!visible) return null;
  return (
    <div
      style={{ opacity }}
      className="fixed right-6 bottom-6 max-w-xs bg-white/95 backdrop-blur rounded-lg shadow-lg p-4 border"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center font-bold">!</div>
        <div>
          <div className="font-semibold">Perbaiki posisi</div>
          <div className="text-sm text-gray-600">{message}</div>
          <div className="mt-2 flex gap-2">
            <button onClick={onSnooze} className="px-2 py-1 border rounded text-sm">Snooze</button>
            <button onClick={onClose} className="px-2 py-1 bg-sky-600 text-white rounded text-sm">OK</button>
          </div>
        </div>
      </div>
    </div>
  );
}
