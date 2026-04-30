import { invoke } from "@tauri-apps/api/core";
import { useEffect, useRef, useState } from "react";

export default function CanvasItem({ path }: { path: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
useEffect(() => {
    const loadTexture = async () => {
      if (!canvasRef.current) return;
      
      setLoading(true);
      setError(null);

      try {
        // 1. Call your Rust command
        const rawData: Uint8Array = await invoke('get_deswizzled_image', {
          path: path,
          width: 256,
          height: 256,
          bytesPerPixel: 8
        });

        // 2. Prepare the Canvas
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          // Uint8ClampedArray is required for ImageData
          const clampedArray = new Uint8ClampedArray(rawData);
          const imageData = new ImageData(clampedArray, 256, 256);
          
          // 3. Draw to screen
          ctx.putImageData(imageData, 0, 0);
        }
      } catch (err) {
        console.error(err);
        setError(String(err));
      } finally {
        setLoading(false);
      }
    };

    loadTexture();
  }, [path]); // Re-run if path or size changes

  return (
    <canvas
      ref={canvasRef}
      width={256}
      height={256}
      style={{ maxWidth: "256px", height: "auto" }}
    />
  );
}
