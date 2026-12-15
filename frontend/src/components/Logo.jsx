import { useEffect, useRef, useState } from "react";
import "./Logo.css";

// spin="hover":  da una vuelta completa (de lado a lado) al pasar el cursor por el enlace/botón donde está
// spin="always": gira sin parar (por ejemplo, mientras analiza). Al terminar, completa la vuelta y se detiene.
export default function Logo({ size = 32, spin = "hover" }) {
  const ref = useRef(null);
  const [turning, setTurning] = useState(false); // una vuelta (hover)
  const [looping, setLooping] = useState(false); // vueltas sin parar

  useEffect(() => {
    if (spin !== "hover") return;
    const host = ref.current?.closest("a, button") ?? ref.current;
    const start = () => setTurning(true);
    host.addEventListener("mouseenter", start);
    return () => host.removeEventListener("mouseenter", start);
  }, [spin]);

  useEffect(() => {
    if (spin === "always") setLooping(true);
  }, [spin]);

  // Si ya no debe girar, se detiene recién al cerrar la vuelta (sin saltos)
  const onIteration = () => {
    if (spin !== "always") setLooping(false);
  };

  const state = looping ? "is-looping" : turning ? "is-turning" : "";

  return (
    <div ref={ref} className="logo" style={{ "--s": `${size}px` }}>
      <img
        className={`logo__img ${state}`}
        src="/logo.svg"
        alt=""
        draggable="false"
        onAnimationIteration={onIteration}
        onAnimationEnd={() => setTurning(false)}
      />
    </div>
  );
}