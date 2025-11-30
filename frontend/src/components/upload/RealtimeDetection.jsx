import { useEffect, useRef, useState } from "react";
import { Camera, PauseCircle, PlayCircle } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:3000";

const RealtimeDetection = ({ onFrame }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [running, setRunning] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      videoRef.current.srcObject = stream;
      setRunning(true);
    } catch (error) {
      console.error("Camera Error:", error);
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    stream?.getTracks().forEach((t) => t.stop());
    setRunning(false);
  };

  useEffect(() => {
    let animationFrame;

    const renderFrame = () => {
      if (!running || !videoRef.current || !canvasRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Kirim permintaan deteksi tiap N frame (misal tiap ~500ms) menggunakan webcam server-side
      // Di masa depan bisa kirim frame ini (canvas) ke backend via POST base64.
      if (onFrame) onFrame(ctx, canvas);

      animationFrame = requestAnimationFrame(renderFrame);
    };

    if (running) {
      renderFrame();
      const interval = setInterval(async () => {
        try {
          const res = await fetch(`${API_BASE}/api/detect`);
          const data = await res.json();
          if (data.success && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");
            const video = videoRef.current;

            // Redraw base frame
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Blur each detection region
            if (Array.isArray(data.detections)) {
              data.detections.forEach((det) => {
                const [x1, y1, x2, y2] = det.bbox;
                const w = Math.max(0, x2 - x1);
                const h = Math.max(0, y2 - y1);
                if (w > 0 && h > 0) {
                  ctx.save();
                  ctx.beginPath();
                  ctx.rect(x1, y1, w, h);
                  ctx.clip();
                  ctx.filter = "blur(14px)";
                  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                  ctx.filter = "none";
                  ctx.restore();

                  // Optional: outline box
                  ctx.strokeStyle = "rgba(0,255,136,0.8)";
                  ctx.lineWidth = 2;
                  ctx.strokeRect(x1, y1, w, h);
                }
              });
            }

            // HUD: face count
            ctx.font = "14px Arial";
            ctx.fillStyle = "rgba(0,0,0,0.4)";
            ctx.fillRect(0,0,160,30);
            ctx.fillStyle = "#00ff88";
            ctx.fillText(`Faces: ${data.num_faces ?? (data.detections?.length || 0)}`, 10, 20);
          }
        } catch (e) {
          // ignore for now
        }
      }, 500);
      return () => { cancelAnimationFrame(animationFrame); clearInterval(interval); };
    }
    return () => cancelAnimationFrame(animationFrame);
  }, [running, onFrame]);

  return (
    <div className="w-full max-w-xl mx-auto p-6 bg-white rounded-2xl shadow-md">
      <h2 className="text-2xl font-bold mb-2 text-gray-800 flex items-center gap-2">
        <Camera className="w-6 h-6" /> Realtime Detection
      </h2>
      <p className="text-gray-500 mb-4">
        Sistem mendeteksi wajah secara realtime melalui kamera Anda.
      </p>

      <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        ></video>
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        ></canvas>
      </div>

      <div className="flex justify-center mt-6 gap-4">
        {!running ? (
          <button
            onClick={startCamera}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white flex items-center gap-2 hover:bg-blue-700 transition"
          >
            <PlayCircle className="w-5 h-5" /> Start Detection
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="px-5 py-2.5 rounded-xl bg-red-600 text-white flex items-center gap-2 hover:bg-red-700 transition"
          >
            <PauseCircle className="w-5 h-5" /> Stop
          </button>
        )}
      </div>
    </div>
  );
};

export default RealtimeDetection;
