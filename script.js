/* ============================================================
   ESTUDIO WEB — Script principal
   Cotizador COP · Filtros · Navbar · Animaciones · Formulario
   ============================================================ */

'use strict';

/* ── Constantes de negocio ───────────────────────────────────
   Base de cálculo:
   - 2 desarrolladores × $820.000 COP = $1.640.000 / proyecto de 3 días
   - Tarifa diaria por persona: $820.000 / 3 = $273.333
   - Tarifa diaria del equipo:  $273.333 × 2 = $546.666
   ─────────────────────────────────────────────────────────── */
const TARIFA_DIA_PERSONA = 820000 / 3;          // $273.333
const TARIFA_DIA_EQUIPO  = TARIFA_DIA_PERSONA * 2; // $546.666
const PRECIO_PAG_EXTRA   = 80000;               // cada página adicional sobre base

const TIPOS = {
  landing:     { label: 'Landing Page',        dias: 2,  paginasBase: 1  },
  corporativo: { label: 'Sitio Corporativo',   dias: 3,  paginasBase: 3  },
  ecommerce:   { label: 'Tienda en Línea',     dias: 6,  paginasBase: 5  },
  app:         { label: 'App Web (PWA)',        dias: 10, paginasBase: 6  },
};

/* ── Estado del cotizador ───────────────────────────────────── */
const estado = {
  tipo:      'landing',
  paginas:   3,
  extras:    0,
  urgencia:  1,
};

/* ── Helpers de formato ─────────────────────────────────────── */
const formatCOP = (n) =>
  '$' + Math.round(n).toLocaleString('es-CO');

/* ── Lógica de cotización ───────────────────────────────────── */
function calcularCotizacion() {
  const t = TIPOS[estado.tipo];

  // Costo base = tarifa diaria del equipo × días del tipo
  const base = TARIFA_DIA_EQUIPO * t.dias;

  // Páginas extra sobre las incluidas en el tipo
  const paginasExtra = Math.max(0, estado.paginas - t.paginasBase);
  const costoPaginasExtra = paginasExtra * PRECIO_PAG_EXTRA;

  // Subtotal antes de urgencia
  const subtotal = base + costoPaginasExtra + estado.extras;

  // Aplicar multiplicador de urgencia
  const total = subtotal * estado.urgencia;

  // Recargo urgencia (monto adicional)
  const recargo = total - subtotal;

  // Días con urgencia (exprés comprime tiempo)
  let diasFinal = t.dias;
  if (estado.urgencia === 1.25) diasFinal = Math.max(1, Math.ceil(t.dias * 0.85));
  if (estado.urgencia === 1.5)  diasFinal = Math.max(1, Math.ceil(t.dias * 0.7));

  return { base, costoPaginasExtra, recargo, total, diasFinal, t };
}

/* ── Actualizar UI del resultado ────────────────────────────── */
function actualizarResultado() {
  const { base, costoPaginasExtra, recargo, total, diasFinal, t } = calcularCotizacion();

  // Tipo
  document.getElementById('res-tipo').textContent = t.label;

  // Páginas
  document.getElementById('res-paginas').textContent =
    `${estado.paginas} página${estado.paginas !== 1 ? 's' : ''}`;

  // Páginas extra
  const rowPagExtra = document.getElementById('row-paginas-extra');
  if (costoPaginasExtra > 0) {
    rowPagExtra.style.display = 'flex';
    document.getElementById('res-paginas-extra').textContent = formatCOP(costoPaginasExtra);
  } else {
    rowPagExtra.style.display = 'none';
  }

  // Extras
  const rowExtras = document.getElementById('row-extras');
  if (estado.extras > 0) {
    rowExtras.style.display = 'flex';
    document.getElementById('res-extras').textContent = formatCOP(estado.extras);
  } else {
    rowExtras.style.display = 'none';
  }

  // Urgencia
  const rowUrgencia = document.getElementById('row-urgencia');
  if (recargo > 0) {
    rowUrgencia.style.display = 'flex';
    document.getElementById('res-urgencia').textContent = formatCOP(recargo);
  } else {
    rowUrgencia.style.display = 'none';
  }

  // Total — animación de conteo
  animarTotal(total);

  // Tiempo
  const label = diasFinal === 1 ? '1 día hábil' : `${diasFinal} días hábiles`;
  document.getElementById('res-tiempo').textContent = label;

  // Actualizar gradiente del slider
  actualizarSliderGradient();
}

/* ── Animación del número total ─────────────────────────────── */
let animFrame = null;
function animarTotal(objetivo) {
  const el = document.getElementById('totalValor');
  const actual = parseCOP(el.textContent);
  const duracion = 500;
  const inicio = performance.now();

  if (animFrame) cancelAnimationFrame(animFrame);

  function step(ahora) {
    const progreso = Math.min((ahora - inicio) / duracion, 1);
    const ease = 1 - Math.pow(1 - progreso, 3); // easeOutCubic
    const valor = actual + (objetivo - actual) * ease;
    el.textContent = formatCOP(valor);
    if (progreso < 1) animFrame = requestAnimationFrame(step);
  }
  animFrame = requestAnimationFrame(step);
}

function parseCOP(str) {
  return parseInt(str.replace(/[^0-9]/g, '')) || 0;
}

/* ── Gradiente del slider ───────────────────────────────────── */
function actualizarSliderGradient() {
  const slider = document.getElementById('numPaginas');
  const min = parseInt(slider.min);
  const max = parseInt(slider.max);
  const val = parseInt(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
  slider.style.background =
    `linear-gradient(to right, var(--gold) 0%, var(--gold) ${pct}%, var(--border) ${pct}%)`;
}

/* ── Bind: tipo de sitio ─────────────────────────────────────── */
function bindTipo() {
  document.querySelectorAll('input[name="tipo"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        estado.tipo = radio.value;
        // Ajustar slider al mínimo del nuevo tipo si está por debajo
        const minPag = TIPOS[estado.tipo].paginasBase;
        const slider = document.getElementById('numPaginas');
        if (parseInt(slider.value) < minPag) {
          slider.value = minPag;
          estado.paginas = minPag;
          document.getElementById('pagVal').textContent = minPag;
        }
        actualizarResultado();
      }
    });
  });
}

/* ── Bind: slider de páginas ─────────────────────────────────── */
function bindSlider() {
  const slider = document.getElementById('numPaginas');
  const display = document.getElementById('pagVal');

  slider.addEventListener('input', () => {
    estado.paginas = parseInt(slider.value);
    display.textContent = slider.value;
    actualizarResultado();
  });
}

/* ── Bind: extras ────────────────────────────────────────────── */
function bindExtras() {
  document.querySelectorAll('.extra-check input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      estado.extras = Array.from(
        document.querySelectorAll('.extra-check input[type="checkbox"]:checked')
      ).reduce((sum, el) => sum + parseInt(el.dataset.precio), 0);
      actualizarResultado();
    });
  });
}

/* ── Bind: urgencia ──────────────────────────────────────────── */
function bindUrgencia() {
  document.querySelectorAll('input[name="urgencia"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        estado.urgencia = parseFloat(radio.value);
        actualizarResultado();
      }
    });
  });
}

/* ── Filtro de plantillas ────────────────────────────────────── */
function initFiltroPlantillas() {
  const btns   = document.querySelectorAll('.tf-btn');
  const cards  = document.querySelectorAll('.template-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Activar botón
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filtro = btn.dataset.filter;

      cards.forEach((card, i) => {
        const cat = card.dataset.cat;
        const mostrar = filtro === 'todos' || cat === filtro;

        if (mostrar) {
          card.classList.remove('hidden');
          card.style.animationDelay = `${i * 0.06}s`;
          card.classList.remove('fade-up');
          // Forzar re-flow para reiniciar animación
          void card.offsetWidth;
          card.classList.add('fade-up');
          setTimeout(() => card.classList.add('visible'), 20);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ── Navbar: scroll + hamburger ──────────────────────────────── */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMobile = document.getElementById('navMobile');

  // Scroll shadow
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    navMobile.classList.toggle('open');
    const isOpen = navMobile.classList.contains('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    // Animar las líneas
    const spans = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity   = '';
      spans[2].style.transform = '';
    }
  });

  // Cerrar menú al hacer click en un link
  navMobile.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navMobile.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => {
        s.style.transform = '';
        s.style.opacity   = '';
      });
    });
  });
}

/* ── Animaciones de entrada con IntersectionObserver ────────── */
function initFadeUp() {
  const elements = document.querySelectorAll(
    '.service-card, .template-card, .process-step, .testimonio-card, ' +
    '.hero-stats .stat, .section-header, .cotizador-resultado'
  );

  elements.forEach((el, i) => {
    el.classList.add('fade-up');
    el.style.transitionDelay = `${(i % 6) * 0.08}s`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}

/* ── Smooth scroll para los links de navegación ─────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80; // alto del navbar
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ── Formulario de contacto ──────────────────────────────────── */
function initFormulario() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simulación de envío
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = original;
      btn.disabled = false;
      success.classList.add('show');
      form.reset();

      setTimeout(() => success.classList.remove('show'), 5000);
    }, 1400);
  });
}

/* ── Highlight del link activo en el navbar al scrollear ─────── */
function initActiveNav() {
  const secciones = document.querySelectorAll('section[id], div[id]');
  const navLinks  = document.querySelectorAll('.nav-links a, .nav-mobile a');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.remove('active-link');
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active-link');
            }
          });
        }
      });
    },
    { threshold: 0.35 }
  );

  secciones.forEach(sec => observer.observe(sec));
}

/* ── Tooltip en los colores de plantilla ─────────────────────── */
function initColorTooltips() {
  document.querySelectorAll('.template-colors span').forEach(dot => {
    const color = dot.style.background;
    dot.setAttribute('title', color);
    dot.style.cursor = 'pointer';
  });
}

/* ── Contador animado de estadísticas (hero) ─────────────────── */
function initContadores() {
  const stats = [
    { el: document.querySelector('.stat:nth-child(1) strong'), end: 40,    suffix: '+',  dur: 1200 },
    { el: document.querySelector('.stat:nth-child(5) strong'), end: 100,   suffix: '%',  dur: 1400 },
  ];

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        stats.forEach(({ el, end, suffix, dur }) => {
          if (!el) return;
          let start = 0;
          const step = (ts) => {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / dur, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(ease * end) + suffix;
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) observer.observe(heroStats);
}

/* ── Estilos dinámicos para link activo ──────────────────────── */
function inyectarEstilosExtra() {
  const style = document.createElement('style');
  style.textContent = `
    .nav-links a.active-link { color: var(--gold) !important; }
    .desglose-item { display: flex; justify-content: space-between; }
  `;
  document.head.appendChild(style);
}

/* ── Inicialización ──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  inyectarEstilosExtra();
  initNavbar();
  initSmoothScroll();
  initActiveNav();
  initFiltroPlantillas();
  initFadeUp();
  initFormulario();
  initContadores();
  initColorTooltips();

  // Cotizador
  bindTipo();
  bindSlider();
  bindExtras();
  bindUrgencia();
  actualizarResultado(); // render inicial

  console.log('%cEstudioWeb · Script cargado ✦', 'color:#C5A059;font-weight:700;font-size:1rem;');
});
