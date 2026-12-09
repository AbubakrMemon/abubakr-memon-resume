import { useEffect, useRef } from "react";
import "./neural-scene.css";

export default function NeuralScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const points = Array.from({ length: 38 }, (_, index) => {
      const angle = index * 2.399;
      const radius = 0.18 + (index % 9) * 0.075;
      return {
        x: 0.5 + Math.cos(angle) * radius,
        y: 0.5 + Math.sin(angle * 1.3) * radius * 0.75,
        z: Math.sin(angle) * radius,
        size: index % 6 === 0 ? 2.7 : 1.6,
      };
    });
    let frame = 0;
    let animation = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let pointerX = 0;
    let pointerY = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };
    const move = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 18;
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 14;
    };
    const leave = () => { pointerX = 0; pointerY = 0; };

    const draw = () => {
      frame += 0.002;
      context.clearRect(0, 0, width, height);
      const projected = points.map((point) => {
        const rotation = frame + point.z * 0.8;
        const x = (point.x - 0.5) * Math.cos(rotation) - point.z * Math.sin(rotation);
        const depth = (point.x - 0.5) * Math.sin(rotation) + point.z * Math.cos(rotation);
        const perspective = 1 + depth * 0.6;
        return {
          x: width * (0.5 + x * perspective) + pointerX,
          y: height * (0.5 + (point.y - 0.5) * perspective) + pointerY,
          size: point.size * perspective,
          depth,
        };
      });

      projected.forEach((point, index) => {
        [index + 1, index + 5, index + 9].forEach((targetIndex) => {
          const target = projected[targetIndex % projected.length];
          const distance = Math.hypot(point.x - target.x, point.y - target.y);
          if (distance > Math.min(width, height) * 0.28) return;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(target.x, target.y);
          context.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.05, 0.24 - distance / 1400)})`;
          context.lineWidth = 0.8;
          context.stroke();
        });
      });

      projected.forEach((point, index) => {
        context.beginPath();
        context.arc(point.x, point.y, point.size, 0, Math.PI * 2);
        context.fillStyle = index % 6 === 0 ? "#a7efff" : "#38bdf8";
        context.shadowBlur = index % 6 === 0 ? 16 : 8;
        context.shadowColor = "#38bdf8";
        context.fill();
      });
      context.shadowBlur = 0;
      animation = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div className="scene-canvas" aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
