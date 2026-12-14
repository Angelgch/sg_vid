import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>Descarga solo contenido propio o con permiso de su autor.</p>
        <Link to="/aviso">Aviso legal</Link>
      </div>
    </footer>
  );
}
