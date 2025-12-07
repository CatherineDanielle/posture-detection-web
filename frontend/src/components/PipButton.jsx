import React from "react";

export default function PipButton({ videoRef }) {
  async function togglePiP() {
    const vid = videoRef.current;
    if (!vid) return;
    try {
      if (!document.pictureInPictureElement) {
        await vid.requestPictureInPicture();
      } else {
        await document.exitPictureInPicture();
      }
    } catch (e) {
      alert("PiP tidak tersedia di browser ini.");
    }
  }

  return <button onClick={togglePiP} className="px-3 py-2 border rounded">Toggle PiP</button>;
}
