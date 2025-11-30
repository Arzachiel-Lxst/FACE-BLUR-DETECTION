import { useState, useEffect } from "react";
import * as faceapi from 'face-api.js';

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:3000";

let modelsLoaded = false;

export const useImageProcessor = () => {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [modelReady, setModelReady] = useState(false);

  const [blurIntensity, setBlurIntensity] = useState(20);
  const defaultThreads = typeof navigator !== "undefined" && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 4;
  const [threadCount] = useState(Math.min(8, Math.max(1, defaultThreads)));

  const [stats, setStats] = useState({
    processingTime: 0,
    facesDetected: 0,
    threadsUsed: 0,
    status: "waiting",
  });

  useEffect(() => {
    const loadModels = async () => {
      if (!modelsLoaded) {
        try {
          console.log("Loading face-api.js models...");
          await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
          modelsLoaded = true;
          setModelReady(true);
          console.log("✓ Models loaded successfully!");
        } catch (err) {
          console.error("Failed to load models:", err);
        }
      } else {
        setModelReady(true);
      }
    };
    loadModels();
  }, []);

  const handleImageUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target.result);
      setProcessedImage(null);
      resetStats();
    };
    reader.readAsDataURL(file);
  };

  const handleProcess = async () => {
    if (!uploadedImage || !modelReady) {
      console.error("Model belum ready atau tidak ada gambar");
      return;
    }
    
    setIsProcessing(true);
    updateStats("processing");
    
    try {
      const start = performance.now();

      // Load image
      const img = new Image();
      img.src = uploadedImage;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      console.log("Detecting faces with face-api.js...");
      
      // Detect faces menggunakan face-api.js
      const detections = await faceapi.detectAllFaces(
        img, 
        new faceapi.TinyFaceDetectorOptions({ 
          inputSize: 320,
          scoreThreshold: 0.3 
        })
      );
      
      console.log(`✓ Terdeteksi ${detections.length} wajah:`, detections);

      // Buat canvas untuk blur
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      // Blur setiap wajah
      if (detections.length > 0) {
        console.log(`Memblur ${detections.length} wajah...`);
        
        detections.forEach((detection, idx) => {
          const box = detection.box;
          const x = Math.floor(Math.max(0, box.x));
          const y = Math.floor(Math.max(0, box.y));
          const w = Math.floor(Math.min(canvas.width - x, box.width));
          const h = Math.floor(Math.min(canvas.height - y, box.height));
          
          console.log(`  Wajah ${idx + 1}: x=${x}, y=${y}, w=${w}, h=${h}, score=${detection.score.toFixed(2)}`);
          
          if (w > 10 && h > 10) {
            // Extract region
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = w;
            tempCanvas.height = h;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(canvas, x, y, w, h, 0, 0, w, h);
            
            // Blur multiple pass
            const blurAmount = Math.max(20, blurIntensity);
            for (let i = 0; i < 4; i++) {
              tempCtx.filter = `blur(${blurAmount}px)`;
              tempCtx.drawImage(tempCanvas, 0, 0);
              tempCtx.filter = 'none';
            }
            
            // Paste back
            ctx.drawImage(tempCanvas, x, y);
            console.log(`  ✓ Wajah ${idx + 1} berhasil diblur`);
          }
        });
      } else {
        console.warn("⚠ TIDAK ADA WAJAH TERDETEKSI!");
      }

      const out = canvas.toDataURL("image/jpeg", 0.92);
      const elapsed = Math.round(performance.now() - start);
      setProcessedImage(out);
      setStats({
        processingTime: elapsed,
        facesDetected: detections.length,
        threadsUsed: threadCount,
        status: detections.length > 0 ? "completed" : "no_faces",
      });
    } catch (e) {
      console.error("Processing error:", e);
      setStats((prev) => ({ ...prev, status: "error" }));
      setProcessedImage(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setProcessedImage(null);
    resetStats();
  };

  const updateStats = (status) => {
    setStats((prev) => ({ ...prev, status }));
  };

  const resetStats = () => {
    setStats({
      processingTime: 0,
      facesDetected: 0,
      threadsUsed: threadCount,
      status: "waiting",
    });
  };

  return {
    uploadedImage,
    processedImage,
    isProcessing,

    blurIntensity,
    threadCount,
    stats,

    handleImageUpload,
    handleProcess,
    handleReset,

    setBlurIntensity,
  };
};
