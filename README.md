# EstudioWeb — Landing Page de Venta de Páginas Web

Página web estilo Shopify para ofrecer servicios de desarrollo web.  
Incluye galería de plantillas, cotizador dinámico en pesos colombianos (COP) y formulario de contacto.

---

## Estructura del proyecto

```
shopweb/
├── index.html          # Estructura HTML principal
├── styles.css          # Estilos (paleta elegante/minimalista)
├── script.js           # Lógica: cotizador, filtros, animaciones
├── cloudflared.exe     # Binario portable de Cloudflare Tunnel (túnel público)
└── README.md           # Este archivo
```

---

## Requisitos previos

| Herramienta | Versión mínima | Para qué se usa |
|---|---|---|
| **Node.js** | v18+ | Servidor de desarrollo local |
| **npm** | v9+ | Instalar `serve` vía npx |
| **Navegador moderno** | Chrome 90+ / Firefox 88+ / Edge 90+ | Ver la página |

> El proyecto **no tiene framework ni bundler**. Es HTML + CSS + JS vanilla puro.  
> No se necesita `npm install` para el proyecto en sí.

---

## Dependencias externas (CDN — solo requieren internet)

Cargadas directamente en `index.html`, sin instalación local:

| Librería | Versión | URL |
|---|---|---|
| **Google Fonts** — Cormorant Garamond + Inter | latest | `fonts.googleapis.com` |
| **Font Awesome** | 6.5.0 | `cdnjs.cloudflare.com` |

No hay `package.json` ni `node_modules`. Todo el CSS y JS es propio.

---

## Cómo ejecutar localmente

### Opción A — npx serve (recomendado, sin instalar nada)

```bash
# Desde la carpeta shopweb/
npx serve . -p 3000
```

Abre en el navegador: **http://localhost:3000**

---

### Opción B — serve instalado globalmente

```bash
# Instalar una sola vez
npm install -g serve

# Ejecutar
serve . -p 3000
```

---

### Opción C — Python (si no tienes Node)

```bash
# Python 3
python -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

---

## Exponer al equipo con URL pública (Cloudflare Tunnel)

El archivo `cloudflared.exe` ya está incluido en la carpeta. No requiere cuenta ni token.

**Paso 1** — Asegúrate de que el servidor local esté corriendo (ver sección anterior).

**Paso 2** — En una segunda terminal, desde `shopweb/`:

```bash
# Windows
.\cloudflared.exe tunnel --url http://localhost:3000
```

**Paso 3** — Cloudflare imprime una URL como:

```
https://xxxx-xxxx-xxxx.trycloudflare.com
```

Comparte ese link. Abre directo, sin verificaciones, desde cualquier dispositivo.

> El túnel vive mientras la terminal esté abierta y tu PC encendida.

---

## Cómo detener el servidor

- Servidor local: `Ctrl + C` en la terminal donde corre `serve`
- Túnel Cloudflare: `Ctrl + C` en la terminal donde corre `cloudflared`

---

## Lógica del cotizador (COP)

El cotizador calcula precios en tiempo real basado en la tarifa real del equipo:

```
Tarifa diaria por persona  = $820.000 ÷ 3 días     = $273.333
Tarifa diaria del equipo   = $273.333 × 2 personas = $546.667

Precio base = Tarifa diaria equipo × Días del tipo de proyecto
```

| Tipo | Días | Precio base |
|---|---|---|
| Landing Page | 2 días | $1.093.333 |
| Sitio Corporativo | 3 días | $1.640.000 |
| Tienda en Línea | 6 días | $3.280.000 |
| App Web (PWA) | 10 días | $5.466.667 |

**Sobre el precio base se suman:**
- Páginas adicionales: `+$80.000` c/u sobre las incluidas en el paquete
- Extras (blog, pasarela de pago, SEO, etc.): precio fijo por módulo
- Urgencia normal: ×1.0 (sin recargo)
- Urgencia urgente: ×1.25 (+25%)
- Urgencia exprés: ×1.50 (+50%)

---

## Personalización rápida

| Qué cambiar | Dónde |
|---|---|
| Nombre de la agencia | `index.html` → `.logo` y `<title>` |
| Número de WhatsApp | `index.html` → `.whatsapp-float` href y sección contacto |
| Correo de contacto | `index.html` → sección `#contacto` |
| Tarifas / salarios | `script.js` → constantes `TARIFA_DIA_PERSONA` y `PRECIO_PAG_EXTRA` |
| Colores | `styles.css` → bloque `:root { --gold, --text, --bg... }` |
| Plantillas | `index.html` → sección `#plantillas` (cada `.template-card`) |

---

## Soporte de navegadores

| Navegador | Soporte |
|---|---|
| Chrome 90+ | ✅ Completo |
| Firefox 88+ | ✅ Completo |
| Edge 90+ | ✅ Completo |
| Safari 14+ | ✅ Completo |
| IE 11 | ❌ No soportado |

> Se usan `CSS Custom Properties`, `IntersectionObserver`, `grid`, `:has()` y `backdrop-filter`.

---

## Autores

Desarrollado por **EstudioWeb** — 2 desarrolladores, Colombia 🇨🇴  
Tiempo de desarrollo: 3 días hábiles
