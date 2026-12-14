# sg_vid

Pega un enlace (X, TikTok, Instagram…), elige MP4 o MP3 y la calidad, y descarga.

```
frontend/  React + Vite (JS) · react-router · componentes + Layout
backend/   Node + TypeScript + Express · yt-dlp + ffmpeg
```

## Correr en tu PC
Necesitas Node 20+, **yt-dlp** y **ffmpeg** instalados (`yt-dlp --version`, `ffmpeg -version`).

```bash
# terminal 1
cd backend && npm install && npm run dev      # http://localhost:3001

# terminal 2
cd frontend && npm install && npm run dev     # http://localhost:5173
```
En desarrollo, Vite redirige `/api` al backend, no hay que configurar nada más.

## Estructura del frontend
```
src/layouts/Layout.jsx      navbar + <Outlet/> (la página) + footer
src/components/             Navbar, Footer, Logo, ThemeToggle, PlatformPicker,
                            UrlInput, FormatSelector, ResultCard
src/pages/                  Home, Legal
src/lib/nav.js              links del navbar  → añade aquí una opción nueva
src/lib/platforms.js        plataformas y calidades
src/styles/tokens.css       colores y modo oscuro
```
**Agregar una página nueva:** crea `pages/Audio.jsx`, añade `<Route path="audio" …/>` en `App.jsx` y una línea en `lib/nav.js`.
**Agregar una plataforma:** una línea en `lib/platforms.js` y su dominio en `ALLOWED_HOSTS` del backend.

## Deploy
**Backend (Render / Fly.io / Railway):** usa el `backend/Dockerfile` (ya trae ffmpeg y yt-dlp).
Variables: copia `backend/.env.example` y pon `CORS_ORIGIN` con la URL de tu frontend.

**Frontend (Cloudflare Pages / Netlify / Vercel):** build `npm run build`, carpeta `dist`.
Variable: `VITE_API_URL` = URL pública de tu backend.

## Seguridad incluida
- Solo dominios de `ALLOWED_HOSTS` (evita que el servidor visite URLs arbitrarias).
- `yt-dlp` se ejecuta sin shell y con `--` antes de la URL (sin inyección de comandos).
- Límite por IP (20 req/min), trabajos simultáneos, duración máxima y tamaño máximo.
- Los archivos temporales se borran al terminar la descarga.
