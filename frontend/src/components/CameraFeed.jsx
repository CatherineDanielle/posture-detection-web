import React, { useRef, useEffect } from "react";
import useCamera from "../hooks/useCamera";

export default function CameraFeed({ width = 640, height = 480, videoClass = "" }) {
  const videoRef = useRef(null);
  useCamera(videoRef);

  return (
    <div className="bg-black rounded-md overflow-hidden">
      <video ref={videoRef} width={width} height={height} className={`object-cover ${videoClass}`} muted playsInline />
    </div>
  );
}
