import "./Logo.css";

// spin="hover" gira al pasar el cursor · spin="always" gira siempre (cargando)
export default function Logo({ size = 32, spin = "hover" }) {
  return (
    <img
      className={`logo logo--${spin}`}
      src="/logo.png"
      width={size}
      height={size}
      alt=""
      draggable="false"
    />
  );
}
