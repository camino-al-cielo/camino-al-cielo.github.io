/* ==========================================================================
   Herrera's Designs — Interactive Boutique Storefront Logic
   Loads dynamic catalog from catalog.json and supports Live Visual Editor
   ========================================================================== */

const STORAGE_KEY = 'herreras_designs_cart_v2';
const DRAFT_KEY = 'herreras_editor_draft_v1';
const MEDIA_VERSION = '2';

const mediaUrl = (src) => {
  if (!src || src.startsWith('data:') || src.startsWith('http') || src.includes('?')) return src;
  return `${src}?v=${MEDIA_VERSION}`;
};

const formatCOP = (amount) =>
  '$' + Number(amount || 0).toLocaleString('es-CO');

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const WA_ICON_SVG = `
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
  </svg>
`;

/* Complete 21-photo Studio Lookbook */
const LOOKBOOK_PHOTOS = [
  {
    src: 'assets/images/Coleccion_Completa_Estudio_2-WEB.jpg',
    caption: 'Colección Completa de Estudio — Playeras devocionales, rosarios y denarios',
    layout: 'tall'
  },
  {
    src: 'assets/images/image-Dobladas-RosarioTurqueda-VMaria-SFamilia-WEB.jpg',
    caption: 'Dúo Virgen María & Sagrada Familia con Rosario Largo Turquesa',
    layout: 'wide'
  },
  {
    src: 'assets/images/image-RosarioLibro-WEB.jpg',
    caption: 'Rosario Perlas Blancas & Corazones Rojos con cruz dorada',
    layout: ''
  },
  {
    src: 'assets/images/image-VMaria-Detalle-WEB.jpg',
    caption: 'Macro pedrería — Corona de 12 estrellas en Virgen María Marfil',
    layout: ''
  },
  {
    src: 'assets/images/image-Doblada-SFamilia-Detalle-WEB.jpg',
    caption: 'Macro cristales — Sagrada Familia con destellos artesanales',
    layout: ''
  },
  {
    src: 'assets/images/image-Combo-Rosario-VFatima-VMariaCerca-WEB.jpg',
    caption: 'Detalle de perlas en cuello Virgen de Fátima y Rosario Pastel Multicolor',
    layout: 'tall'
  },
  {
    src: 'assets/images/image-Manor-Rosario-Rosas-WEB.jpg',
    caption: 'Rosario Cristal Rubí con rosas talladas y medalla de San Benito',
    layout: ''
  },
  {
    src: 'assets/images/image-Mano-Rosario-Estrellas-WEB.jpg',
    caption: 'Rosario Rosa Pastel con cuentas de estrellas suaves',
    layout: ''
  },
  {
    src: 'assets/images/Combo_Virgen_Maria_Madera_2-WEB.jpg',
    caption: 'Combo Virgen María Óvalo Floral + Set Madera Natural',
    layout: ''
  },
  {
    src: 'assets/images/image-Abierta-Rosario-VFatima-WEB.jpg',
    caption: 'Vista completa Playera Virgen de Fátima Marfil + Rosario Perlas',
    layout: ''
  },
  {
    src: 'assets/images/image-Doblada-Rosario-VFatima-WEB.jpg',
    caption: 'Playera Virgen de Fátima doblada con perlas en cuello y rosario',
    layout: ''
  },
  {
    src: 'assets/images/image-Abierto-RosarioElasticoCafe-VMaria-WEB.jpg',
    caption: 'Vista completa Playera Virgen María Marfil + Rosario Madera Café',
    layout: ''
  },
  {
    src: 'assets/images/image-Doblada-RosarioElasticoAzul-VMaria-WEB.jpg',
    caption: 'Playera Virgen María Óvalo Floral + Rosario Elástico Azul Rey',
    layout: ''
  },
  {
    src: 'assets/images/image-Doblada-VMaria-WEB.jpg',
    caption: 'Playera Virgen María Marfil — Vista de estudio',
    layout: ''
  },
  {
    src: 'assets/images/image-Doblada-VMariaAng1-WEB.jpg',
    caption: 'Playera Virgen María Óvalo Floral Blanca — Ángulo editorial',
    layout: ''
  },
  {
    src: 'assets/images/image-Doblada-SFamilia-WEB.jpg',
    caption: 'Playera Sagrada Familia Blanca — Ángulo de estudio',
    layout: ''
  },
  {
    src: 'assets/images/image-Doblada-SFamiliaLejos-WEB.jpg',
    caption: 'Playera Sagrada Familia — Presentación doblada clásica',
    layout: ''
  },
  {
    src: 'assets/images/image-Combo-Rosario-VFatima-VMaria-Ang1-WEB.jpg',
    caption: 'Set Virgen de Fátima y Virgen María con Rosario Pastel — Ángulo 1',
    layout: ''
  },
  {
    src: 'assets/images/image-Combo-Rosario-VFatima-VMaria-Ang2-WEB.jpg',
    caption: 'Set Virgen de Fátima y Virgen María con Rosario Pastel — Ángulo 2',
    layout: ''
  },
  {
    src: 'assets/images/image-Dobladas-RosarioTurqueda-VMaria-SFamiliaAng1-WEB.jpg',
    caption: 'Combo Turquesa & Dúo Playeras — Ángulo diagonal',
    layout: ''
  },
  {
    src: 'assets/images/image-Dobladas-RosarioTurqueda-VMaria-SFamiliaAng2-WEB.jpg',
    caption: 'Combo Turquesa & Dúo Playeras — Vista superior',
    layout: ''
  }
];

/* ==========================================================================
   Runtime Catalog & State
   ========================================================================== */
let catalog = {
  site: {
    brandName: "Herrera's Designs",
    brandSub: 'Boutique Devocional · Colombia',
    whatsapp: '573166275130',
    whatsappDisplay: '+57 316 627 5130'
  },
  shirts: [],
  rosaries: [],
  combos: [],
  faqs: []
};

const state = {
  selectedVariants: {},
  rosaryFilter: 'all',
  lookbookExpanded: false,
  cart: loadCart(),
  lightboxItems: [],
  lightboxIndex: 0
};

function isEditModeActive() {
  const params = new URLSearchParams(window.location.search);
  return params.has('editar') || window.location.hash === '#editar';
}

function getWhatsAppNumber() {
  return String(catalog.site?.whatsapp || '573166275130').replace(/\D/g, '');
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // ignore storage errors
  }
}

function initDefaultVariants() {
  (catalog.shirts || []).forEach((s) => {
    if (!state.selectedVariants[s.id]) state.selectedVariants[s.id] = s.defaultVariant || 'M';
  });
  (catalog.rosaries || []).forEach((r) => {
    if (r.defaultVariant && !state.selectedVariants[r.id]) {
      state.selectedVariants[r.id] = r.defaultVariant;
    }
  });
  (catalog.combos || []).forEach((c) => {
    if (!state.selectedVariants[c.id]) state.selectedVariants[c.id] = c.defaultVariant || 'M';
  });
}

/* ==========================================================================
   Toast & WhatsApp Helpers
   ========================================================================== */
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3100);
}

function openWhatsApp(text) {
  const url = `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/* ==========================================================================
   Apply Site-Level Editable Texts & WhatsApp Links
   ========================================================================== */
function applySiteFields() {
  const site = catalog.site || {};

  document.querySelectorAll('[data-site-field]').forEach((el) => {
    const key = el.dataset.siteField;
    if (site[key] !== undefined && document.activeElement !== el) {
      el.textContent = site[key];
    }
  });

  if (site.brandName) {
    document.title = `${site.brandName} — ${site.brandSub || 'Boutique Devocional'}`;
    const mono = document.getElementById('brandMonogram');
    if (mono) mono.textContent = site.brandName.trim().charAt(0).toUpperCase() || 'H';
  }

  const waDigits = getWhatsAppNumber();
  const waDisplay = site.whatsappDisplay || `+${waDigits}`;

  document.querySelectorAll('[data-wa-display]').forEach((el) => {
    el.textContent = waDisplay;
  });

  document.querySelectorAll('[data-wa-link]').forEach((link) => {
    const brand = site.brandName || "Herrera's Designs";
    const msg = `Hola ${brand}, estoy viendo su catálogo y quisiera información.`;
    link.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`;
  });

  const filterAll = document.getElementById('filterAllBtn');
  if (filterAll) {
    filterAll.textContent = `Todos (${(catalog.rosaries || []).length})`;
  }
}

/* ==========================================================================
   Render Section 01: Playeras
   ========================================================================== */
function renderShirts() {
  const grid = document.getElementById('shirtsGrid');
  if (!grid) return;

  grid.innerHTML = (catalog.shirts || [])
    .map((item) => {
      const selectedSize = state.selectedVariants[item.id] || item.defaultVariant || 'M';
      const hasVideos = item.videos && item.videos.length > 0;
      const imgs = item.images && item.images.length ? item.images : ['assets/images/image-Doblada-VMaria-WEB.jpg'];

      return `
        <article class="product-card" data-product-id="${escapeHtml(item.id)}" data-card-kind="shirts">
          <div class="product-media">
            <img
              src="${escapeHtml(mediaUrl(imgs[0]))}"
              alt="${escapeHtml(item.name)} — ${escapeHtml(item.subtitle)}"
              class="product-media-img"
              data-open-quickview="shirt:${escapeHtml(item.id)}"
            />
            <span class="product-badge" data-edit-kind="shirts" data-edit-id="${escapeHtml(item.id)}" data-edit-field="badge">${escapeHtml(item.badge)}</span>
            ${
              hasVideos
                ? `<button
                     type="button"
                     class="product-video-chip"
                     data-open-video="${escapeHtml(item.videos[0].src)}"
                     data-video-title="${escapeHtml(item.name)} — Perlas y cristales en movimiento"
                     aria-label="Ver video real de ${escapeHtml(item.name)}"
                     title="Ver video real de detalles"
                   >
                     <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                       <polygon points="6 4 20 12 6 20 6 4"/>
                     </svg>
                   </button>`
                : ''
            }
            <button type="button" class="product-zoom-btn" data-open-quickview="shirt:${escapeHtml(item.id)}">
              Ver detalles ↗
            </button>
          </div>

          <div class="product-thumbs" aria-label="Vistas de ${escapeHtml(item.name)}">
            ${imgs
              .map(
                (src, idx) => `
              <button
                type="button"
                class="product-thumb-btn ${idx === 0 ? 'active' : ''}"
                data-swap-img="${escapeHtml(mediaUrl(src))}"
                aria-label="Vista ${idx + 1} de ${escapeHtml(item.name)}"
              >
                <img src="${escapeHtml(mediaUrl(src))}" alt="" />
              </button>`
              )
              .join('')}
            ${
              hasVideos
                ? `<button
                     type="button"
                     class="product-thumb-btn product-thumb-btn--video"
                     data-open-video="${escapeHtml(item.videos[0].src)}"
                     data-video-title="${escapeHtml(item.name)} — Detalles artesanales en video"
                     aria-label="Reproducir video de ${escapeHtml(item.name)}"
                     title="Ver video de detalles"
                   >▶</button>`
                : ''
            }
          </div>

          <div class="product-body">
            <span class="product-subtitle" data-edit-kind="shirts" data-edit-id="${escapeHtml(item.id)}" data-edit-field="subtitle">${escapeHtml(item.subtitle)}</span>
            <h3 class="product-title" data-edit-kind="shirts" data-edit-id="${escapeHtml(item.id)}" data-edit-field="name">${escapeHtml(item.name)}</h3>
            <p class="product-desc" data-edit-kind="shirts" data-edit-id="${escapeHtml(item.id)}" data-edit-field="description">${escapeHtml(item.description)}</p>

            <div class="product-price-row">
              <span class="product-price">
                <span data-edit-kind="shirts" data-edit-id="${escapeHtml(item.id)}" data-edit-field="price" data-edit-type="price">${formatCOP(item.price)}</span>
                <small>COP</small>
              </span>
              <span class="product-meta-note">Envío nacional</span>
            </div>

            <div class="variant-group">
              <span class="variant-label">${escapeHtml(item.variantLabel || 'Talla disponible')}</span>
              <div class="variant-options" role="group" aria-label="Elegir talla para ${escapeHtml(item.name)}">
                ${(item.variants || ['S', 'M', 'L'])
                  .map(
                    (size) => `
                  <button
                    type="button"
                    class="variant-btn ${selectedSize === size ? 'active' : ''}"
                    data-select-variant="${escapeHtml(item.id)}:${escapeHtml(size)}"
                  >${escapeHtml(size)}</button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="product-actions">
              <button type="button" class="btn-add-card" data-add-item="shirt:${escapeHtml(item.id)}">
                Agregar al Pedido
              </button>
              <button
                type="button"
                class="btn-wa-icon"
                data-wa-item="shirt:${escapeHtml(item.id)}"
                aria-label="Consultar ${escapeHtml(item.name)} por WhatsApp"
                title="Pedir por WhatsApp"
              >
                ${WA_ICON_SVG}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   Render Section 02: Rosarios & Denarios
   ========================================================================== */
function renderRosaries() {
  const grid = document.getElementById('rosariesGrid');
  if (!grid) return;

  const list = catalog.rosaries || [];
  const filtered =
    state.rosaryFilter === 'all'
      ? list
      : list.filter((r) => r.category === state.rosaryFilter);

  grid.innerHTML = filtered
    .map((item) => {
      const selectedTone = item.variants ? state.selectedVariants[item.id] || item.defaultVariant : null;
      const imgs = item.images && item.images.length ? item.images : ['assets/images/image-RosarioLibro-WEB.jpg'];

      return `
        <article class="product-card" data-product-id="${escapeHtml(item.id)}" data-card-kind="rosaries">
          <div class="product-media">
            <img
              src="${escapeHtml(mediaUrl(imgs[0]))}"
              alt="${escapeHtml(item.name)} — ${escapeHtml(item.subtitle)}"
              class="product-media-img"
              data-open-quickview="rosary:${escapeHtml(item.id)}"
            />
            <span class="product-badge" data-edit-kind="rosaries" data-edit-id="${escapeHtml(item.id)}" data-edit-field="badge">${escapeHtml(item.badge)}</span>
            <button type="button" class="product-zoom-btn" data-open-quickview="rosary:${escapeHtml(item.id)}">
              Ver detalles ↗
            </button>
          </div>

          ${
            imgs.length > 1
              ? `<div class="product-thumbs" aria-label="Vistas de ${escapeHtml(item.name)}">
                  ${imgs
                    .map(
                      (src, idx) => `
                    <button
                      type="button"
                      class="product-thumb-btn ${idx === 0 ? 'active' : ''}"
                      data-swap-img="${escapeHtml(mediaUrl(src))}"
                      aria-label="Vista ${idx + 1} de ${escapeHtml(item.name)}"
                    >
                      <img src="${escapeHtml(mediaUrl(src))}" alt="" />
                    </button>`
                    )
                    .join('')}
                 </div>`
              : ''
          }

          <div class="product-body">
            <span class="product-subtitle" data-edit-kind="rosaries" data-edit-id="${escapeHtml(item.id)}" data-edit-field="subtitle">${escapeHtml(item.subtitle)}</span>
            <h3 class="product-title" data-edit-kind="rosaries" data-edit-id="${escapeHtml(item.id)}" data-edit-field="name">${escapeHtml(item.name)}</h3>
            <p class="product-desc" data-edit-kind="rosaries" data-edit-id="${escapeHtml(item.id)}" data-edit-field="description">${escapeHtml(item.description)}</p>

            <div class="product-price-row">
              <span class="product-price">
                <span data-edit-kind="rosaries" data-edit-id="${escapeHtml(item.id)}" data-edit-field="price" data-edit-type="price">${formatCOP(item.price)}</span>
                <small>COP</small>
              </span>
              <span class="product-meta-note">Hecho a mano</span>
            </div>

            ${
              item.variants
                ? `<div class="variant-group">
                     <span class="variant-label">${escapeHtml(item.variantLabel || 'Opción')}</span>
                     <div class="variant-options">
                       ${item.variants
                         .map(
                           (tone) => `
                         <button
                           type="button"
                           class="variant-btn ${selectedTone === tone ? 'active' : ''}"
                           data-select-variant="${escapeHtml(item.id)}:${escapeHtml(tone)}"
                         >${escapeHtml(tone)}</button>`
                         )
                         .join('')}
                     </div>
                   </div>`
                : ''
            }

            <div class="product-actions">
              <button type="button" class="btn-add-card" data-add-item="rosary:${escapeHtml(item.id)}">
                Agregar al Pedido
              </button>
              <button
                type="button"
                class="btn-wa-icon"
                data-wa-item="rosary:${escapeHtml(item.id)}"
                aria-label="Consultar ${escapeHtml(item.name)} por WhatsApp"
                title="Pedir por WhatsApp"
              >
                ${WA_ICON_SVG}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   Render Section 03: Combos con Descuento
   ========================================================================== */
function renderCombos() {
  const grid = document.getElementById('combosGrid');
  if (!grid) return;

  grid.innerHTML = (catalog.combos || [])
    .map((combo) => {
      const selectedSize = state.selectedVariants[combo.id] || combo.defaultVariant || 'M';
      const savings = Math.max(0, Number(combo.oldPrice || 0) - Number(combo.price || 0));
      combo.savings = savings;

      return `
        <article class="combo-card" data-product-id="${escapeHtml(combo.id)}" data-card-kind="combos">
          <div class="combo-media" data-open-quickview="combo:${escapeHtml(combo.id)}">
            <img src="${escapeHtml(mediaUrl(combo.image))}" alt="${escapeHtml(combo.name)}" />
            <span class="combo-savings-badge" data-combo-savings-badge="${escapeHtml(combo.id)}">Ahorra ${formatCOP(savings)} COP</span>
          </div>

          <div class="combo-body">
            <span class="combo-eyebrow" data-edit-kind="combos" data-edit-id="${escapeHtml(combo.id)}" data-edit-field="eyebrow">${escapeHtml(combo.eyebrow)}</span>
            <h3 class="combo-title" data-edit-kind="combos" data-edit-id="${escapeHtml(combo.id)}" data-edit-field="name">${escapeHtml(combo.name)}</h3>

            <ul class="combo-includes">
              ${(combo.includes || [])
                .map(
                  (line, i) =>
                    `<li data-edit-kind="combos" data-edit-id="${escapeHtml(combo.id)}" data-edit-field="includes.${i}">${escapeHtml(line)}</li>`
                )
                .join('')}
            </ul>

            <div class="combo-pricing">
              <span class="combo-old-price" data-edit-kind="combos" data-edit-id="${escapeHtml(combo.id)}" data-edit-field="oldPrice" data-edit-type="price">${formatCOP(combo.oldPrice)}</span>
              <span class="combo-new-price">
                <span data-edit-kind="combos" data-edit-id="${escapeHtml(combo.id)}" data-edit-field="price" data-edit-type="price">${formatCOP(combo.price)}</span> COP
              </span>
              <span class="combo-save-text" data-combo-save-short="${escapeHtml(combo.id)}">-${formatCOP(savings)}</span>
            </div>

            <div class="variant-group">
              <span class="variant-label">${escapeHtml(combo.variantLabel || 'Talla de la playera')}</span>
              <div class="variant-options">
                ${(combo.variants || ['S', 'M', 'L'])
                  .map(
                    (size) => `
                  <button
                    type="button"
                    class="variant-btn ${selectedSize === size ? 'active' : ''}"
                    data-select-variant="${escapeHtml(combo.id)}:${escapeHtml(size)}"
                  >${escapeHtml(size)}</button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="combo-actions">
              <button type="button" class="btn-add-combo" data-add-item="combo:${escapeHtml(combo.id)}">
                Agregar Combo al Pedido
              </button>
              <button
                type="button"
                class="btn-wa-icon"
                data-wa-item="combo:${escapeHtml(combo.id)}"
                aria-label="Consultar ${escapeHtml(combo.name)} por WhatsApp"
                title="Pedir Combo por WhatsApp"
              >
                ${WA_ICON_SVG}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   Render FAQs
   ========================================================================== */
function renderFaqs() {
  const list = document.getElementById('faqList');
  if (!list) return;

  list.innerHTML = (catalog.faqs || [])
    .map(
      (faq, idx) => `
      <div class="faq-item ${idx === 0 ? 'open' : ''}">
        <button type="button" class="faq-btn" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span data-edit-kind="faqs" data-edit-id="${idx}" data-edit-field="q">${escapeHtml(faq.q)}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
        <div class="faq-answer" data-edit-kind="faqs" data-edit-id="${idx}" data-edit-field="a">${escapeHtml(faq.a)}</div>
      </div>
    `
    )
    .join('');
}

/* ==========================================================================
   Render Studio Lookbook Gallery
   ========================================================================== */
function renderLookbook() {
  const grid = document.getElementById('lookbookGrid');
  const toggleBtn = document.getElementById('toggleLookbookBtn');
  if (!grid) return;

  const visiblePhotos = state.lookbookExpanded
    ? LOOKBOOK_PHOTOS
    : LOOKBOOK_PHOTOS.slice(0, 8);

  grid.innerHTML = visiblePhotos
    .map((photo, index) => {
      const extraClass =
        !state.lookbookExpanded && photo.layout === 'tall'
          ? 'lookbook-item--tall'
          : !state.lookbookExpanded && photo.layout === 'wide'
            ? 'lookbook-item--wide'
            : '';

      return `
        <button
          type="button"
          class="lookbook-item ${extraClass}"
          data-lookbook-index="${index}"
          aria-label="Ampliar: ${escapeHtml(photo.caption)}"
        >
          <img src="${escapeHtml(mediaUrl(photo.src))}" alt="${escapeHtml(photo.caption)}" />
          <span class="lookbook-caption">${escapeHtml(photo.caption)}</span>
        </button>
      `;
    })
    .join('');

  if (toggleBtn) {
    toggleBtn.textContent = state.lookbookExpanded
      ? 'Mostrar vista destacada (8 fotos)'
      : `Ver todas las ${LOOKBOOK_PHOTOS.length} fotografías de estudio`;
  }
}

function renderAll() {
  initDefaultVariants();
  applySiteFields();
  renderShirts();
  renderRosaries();
  renderCombos();
  renderFaqs();
  renderLookbook();
  renderCart();
  window.dispatchEvent(new CustomEvent('herreras:rendered'));
}

/* ==========================================================================
   Cart Operations
   ========================================================================== */
function findCatalogItem(type, id) {
  if (type === 'shirt') return (catalog.shirts || []).find((i) => i.id === id);
  if (type === 'rosary') return (catalog.rosaries || []).find((i) => i.id === id);
  if (type === 'combo') return (catalog.combos || []).find((i) => i.id === id);
  return null;
}

function addToCart(type, id, forcedVariant) {
  const item = findCatalogItem(type, id);
  if (!item) return;

  const variant =
    forcedVariant ||
    state.selectedVariants[id] ||
    (item.defaultVariant ? item.defaultVariant : null);

  const variantDisplay =
    type === 'shirt' || type === 'combo'
      ? `Talla ${variant || 'M'}`
      : variant
        ? `Tono: ${variant}`
        : 'Estándar artesanal';

  const cartKey = `${id}__${variantDisplay}`;
  const existing = state.cart.find((entry) => entry.key === cartKey);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      key: cartKey,
      id: item.id,
      type,
      name: item.name,
      variant: variantDisplay,
      price: Number(item.price || 0),
      savings: Number(item.savings || 0),
      image: item.image || (item.images && item.images[0]) || '',
      qty: 1
    });
  }

  saveCart();
  renderCart();
  bumpCartBadge();
  showToast(`✓ Agregado: ${item.name} (${variantDisplay})`);
}

function updateCartQty(key, delta) {
  const entry = state.cart.find((c) => c.key === key);
  if (!entry) return;
  entry.qty += delta;
  if (entry.qty <= 0) {
    state.cart = state.cart.filter((c) => c.key !== key);
  }
  saveCart();
  renderCart();
}

function removeFromCart(key) {
  state.cart = state.cart.filter((c) => c.key !== key);
  saveCart();
  renderCart();
}

function bumpCartBadge() {
  const badge = document.getElementById('cartCountBadge');
  if (!badge) return;
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
  setTimeout(() => badge.classList.remove('bump'), 260);
}

function renderCart() {
  const badge = document.getElementById('cartCountBadge');
  const container = document.getElementById('cartItemsContainer');
  const footer = document.getElementById('cartFooter');
  const summaryRows = document.getElementById('cartSummaryRows');

  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  if (badge) badge.textContent = String(totalCount);

  if (!container || !footer || !summaryRows) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" style="margin:0 auto; color:var(--gold-500);" aria-hidden="true">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <h3>Tu pedido está vacío</h3>
        <p style="font-size:0.86rem;">Explora nuestras playeras artesanales, rosarios o combos con ahorro para armar tu pedido.</p>
      </div>
    `;
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';

  container.innerHTML = state.cart
    .map(
      (entry) => `
      <div class="cart-item">
        <img src="${escapeHtml(mediaUrl(entry.image))}" alt="${escapeHtml(entry.name)}" />
        <div class="cart-item-info">
          <div class="cart-item-top">
            <span class="cart-item-title">${escapeHtml(entry.name)}</span>
            <button type="button" class="cart-remove-btn" data-cart-remove="${escapeHtml(entry.key)}" aria-label="Eliminar ${escapeHtml(entry.name)}">
              Quitar
            </button>
          </div>
          <span class="cart-item-variant">${escapeHtml(entry.variant)}</span>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button type="button" data-cart-dec="${escapeHtml(entry.key)}" aria-label="Disminuir cantidad">−</button>
              <span>${entry.qty}</span>
              <button type="button" data-cart-inc="${escapeHtml(entry.key)}" aria-label="Aumentar cantidad">+</button>
            </div>
            <span class="cart-item-price">${formatCOP(entry.price * entry.qty)} COP</span>
          </div>
        </div>
      </div>
    `
    )
    .join('');

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalSavings = state.cart.reduce((sum, item) => sum + (item.savings || 0) * item.qty, 0);

  summaryRows.innerHTML = `
    <div class="cart-summary-row">
      <span>Artículos seleccionados (${totalCount})</span>
      <span>${formatCOP(subtotal)} COP</span>
    </div>
    ${
      totalSavings > 0
        ? `<div class="cart-summary-row cart-summary-row--savings">
             <span>Ahorro en Combos</span>
             <span>−${formatCOP(totalSavings)} COP</span>
           </div>`
        : ''
    }
    <div class="cart-summary-row">
      <span>Envío nacional Colombia</span>
      <span>A coordinar por WhatsApp</span>
    </div>
    <div class="cart-summary-row cart-summary-row--total">
      <span>Total estimado</span>
      <span>${formatCOP(subtotal)} COP</span>
    </div>
  `;
}

function buildOrderText() {
  const brand = catalog.site?.brandName || "Herrera's Designs";
  const name = (document.getElementById('customerName')?.value || '').trim();
  const city = (document.getElementById('customerCity')?.value || '').trim();
  const payment = document.getElementById('customerPayment')?.value || 'Nequi';

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalSavings = state.cart.reduce((sum, item) => sum + (item.savings || 0) * item.qty, 0);

  const lines = [`Hola ${brand}, quiero confirmar el siguiente pedido:`, ''];

  state.cart.forEach((entry, i) => {
    lines.push(
      `${i + 1}. ${entry.name} (${entry.variant}) x${entry.qty} — ${formatCOP(entry.price * entry.qty)} COP`
    );
  });

  lines.push('');
  lines.push(`Total estimado: ${formatCOP(subtotal)} COP`);
  if (totalSavings > 0) {
    lines.push(`Ahorro incluido por combos: ${formatCOP(totalSavings)} COP`);
  }
  lines.push(`Medio de pago preferido: ${payment}`);
  if (name) lines.push(`Nombre: ${name}`);
  if (city) lines.push(`Ciudad de envío: ${city}`);
  lines.push('');
  lines.push('Quedo atento(a) para confirmar disponibilidad y datos de envío.');

  return lines.join('\n');
}

/* ==========================================================================
   Cart Drawer Open / Close
   ========================================================================== */
function setCartOpen(isOpen) {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  if (!drawer || !backdrop) return;
  drawer.classList.toggle('open', isOpen);
  backdrop.classList.toggle('open', isOpen);
  drawer.setAttribute('aria-hidden', String(!isOpen));
  document.body.classList.toggle('no-scroll', isOpen);
}

/* ==========================================================================
   Quick-View Product Modal
   ========================================================================== */
function openQuickView(type, id) {
  if (document.body.classList.contains('edit-mode')) return;
  const item = findCatalogItem(type, id);
  const overlay = document.getElementById('productModalOverlay');
  const content = document.getElementById('productModalContent');
  if (!item || !overlay || !content) return;

  const mediaList = [];
  const imgs = item.images || item.gallery || [item.image];
  imgs.forEach((src) => mediaList.push({ kind: 'image', src }));
  if (item.videos) {
    item.videos.forEach((v) => mediaList.push({ kind: 'video', src: v.src, poster: v.poster, label: v.label }));
  }

  let currentVariant = state.selectedVariants[id] || item.defaultVariant || null;

  const renderModalMedia = (idx) => {
    const m = mediaList[idx] || mediaList[0];
    const stage = content.querySelector('#modalStage');
    if (!stage) return;
    if (m.kind === 'video') {
      stage.innerHTML = `<video src="${escapeHtml(m.src)}" poster="${escapeHtml(m.poster)}" controls autoplay muted loop playsinline></video>`;
    } else {
      stage.innerHTML = `<img src="${escapeHtml(mediaUrl(m.src))}" alt="${escapeHtml(item.name)}" />`;
    }
    content.querySelectorAll('.modal-thumb-row .product-thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === idx);
    });
  };

  content.innerHTML = `
    <button type="button" class="close-icon-btn modal-close-float" id="closeQuickViewBtn" aria-label="Cerrar vista rápida">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>

    <div class="modal-gallery">
      <div class="modal-main-stage" id="modalStage"></div>
      <div class="modal-thumb-row">
        ${mediaList
          .map((m, idx) =>
            m.kind === 'video'
              ? `<button type="button" class="product-thumb-btn product-thumb-btn--video" data-modal-media="${idx}" title="${escapeHtml(m.label)}">▶</button>`
              : `<button type="button" class="product-thumb-btn ${idx === 0 ? 'active' : ''}" data-modal-media="${idx}"><img src="${escapeHtml(mediaUrl(m.src))}" alt="" /></button>`
          )
          .join('')}
      </div>
    </div>

    <div class="modal-details">
      <span class="eyebrow" style="margin-bottom:6px;">${escapeHtml(item.badge || item.eyebrow || catalog.site?.brandName)}</span>
      <h2 class="product-title" id="modalProductTitle">${escapeHtml(item.name)}</h2>
      <div class="product-price">
        ${
          item.oldPrice
            ? `<span class="combo-old-price" style="margin-right:8px;">${formatCOP(item.oldPrice)}</span>`
            : ''
        }
        ${formatCOP(item.price)} <small>COP</small>
      </div>
      <p style="font-size:0.9rem; color:var(--ink-500); line-height:1.65;">
        ${escapeHtml(item.description || 'Set armado de estudio con descuento directo en pesos colombianos.')}
      </p>

      <ul class="modal-highlights">
        ${(item.highlights || item.includes || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
      </ul>

      ${
        item.variants
          ? `<div class="variant-group">
               <span class="variant-label">${escapeHtml(item.variantLabel || 'Opción')}</span>
               <div class="variant-options" id="modalVariantOptions">
                 ${item.variants
                   .map(
                     (v) => `
                   <button type="button" class="variant-btn ${currentVariant === v ? 'active' : ''}" data-modal-variant="${escapeHtml(v)}">${escapeHtml(v)}</button>`
                   )
                   .join('')}
               </div>
             </div>`
          : ''
      }

      <div style="display:flex; flex-direction:column; gap:10px; margin-top:auto;">
        <button type="button" class="btn ${type === 'combo' ? 'btn-rust' : 'btn-primary'}" id="modalAddBtn" style="width:100%;">
          Agregar al Pedido · ${formatCOP(item.price)} COP
        </button>
        <button type="button" class="btn btn-secondary" id="modalWaBtn" style="width:100%;">
          Consultar disponibilidad por WhatsApp
        </button>
      </div>
    </div>
  `;

  renderModalMedia(0);
  overlay.classList.add('open');
  document.body.classList.add('no-scroll');

  content.querySelector('#closeQuickViewBtn')?.addEventListener('click', closeQuickView);
  content.querySelectorAll('[data-modal-media]').forEach((btn) => {
    btn.addEventListener('click', () => renderModalMedia(Number(btn.dataset.modalMedia)));
  });

  content.querySelectorAll('[data-modal-variant]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentVariant = btn.dataset.modalVariant;
      state.selectedVariants[id] = currentVariant;
      content.querySelectorAll('[data-modal-variant]').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      syncCardVariantUI(id, currentVariant);
    });
  });

  content.querySelector('#modalAddBtn')?.addEventListener('click', () => {
    addToCart(type, id, currentVariant);
    closeQuickView();
  });

  content.querySelector('#modalWaBtn')?.addEventListener('click', () => {
    const brand = catalog.site?.brandName || "Herrera's Designs";
    const detail = currentVariant ? ` (${type === 'rosary' ? 'Tono' : 'Talla'} ${currentVariant})` : '';
    openWhatsApp(
      `Hola ${brand}, estoy viendo "${item.name}"${detail} de ${formatCOP(item.price)} COP y quisiera consultar disponibilidad.`
    );
  });
}

function closeQuickView() {
  const overlay = document.getElementById('productModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  const stage = overlay.querySelector('#modalStage');
  if (stage) stage.innerHTML = '';
  document.body.classList.remove('no-scroll');
}

function syncCardVariantUI(productId, selectedValue) {
  document.querySelectorAll(`[data-select-variant^="${productId}:"]`).forEach((btn) => {
    const val = btn.dataset.selectVariant.split(':')[1];
    btn.classList.toggle('active', val === selectedValue);
  });
}

/* ==========================================================================
   Fullscreen Lightbox (Images & Videos)
   ========================================================================== */
function openLightbox(items, startIndex = 0) {
  state.lightboxItems = items;
  state.lightboxIndex = startIndex;
  const overlay = document.getElementById('lightboxOverlay');
  if (!overlay) return;
  renderLightboxSlide();
  overlay.classList.add('open');
  document.body.classList.add('no-scroll');
}

function renderLightboxSlide() {
  const stage = document.getElementById('lightboxStage');
  const caption = document.getElementById('lightboxCaption');
  const prevBtn = document.getElementById('lightboxPrevBtn');
  const nextBtn = document.getElementById('lightboxNextBtn');
  if (!stage || !caption) return;

  const item = state.lightboxItems[state.lightboxIndex];
  if (!item) return;

  if (item.kind === 'video') {
    stage.innerHTML = `<video src="${escapeHtml(item.src)}" controls autoplay loop playsinline></video>`;
  } else {
    stage.innerHTML = `<img src="${escapeHtml(mediaUrl(item.src))}" alt="${escapeHtml(item.caption || '')}" />`;
  }

  const counter =
    state.lightboxItems.length > 1
      ? ` (${state.lightboxIndex + 1} / ${state.lightboxItems.length})`
      : '';
  caption.textContent = `${item.caption || ''}${counter}`;

  const showNav = state.lightboxItems.length > 1;
  if (prevBtn) prevBtn.style.visibility = showNav ? 'visible' : 'hidden';
  if (nextBtn) nextBtn.style.visibility = showNav ? 'visible' : 'hidden';
}

function closeLightbox() {
  const overlay = document.getElementById('lightboxOverlay');
  const stage = document.getElementById('lightboxStage');
  if (!overlay) return;
  overlay.classList.remove('open');
  if (stage) stage.innerHTML = '';
  document.body.classList.remove('no-scroll');
}

/* ==========================================================================
   Size Guide Modal
   ========================================================================== */
function setSizeGuideOpen(isOpen) {
  const overlay = document.getElementById('sizeGuideOverlay');
  if (!overlay) return;
  overlay.classList.toggle('open', isOpen);
  document.body.classList.toggle('no-scroll', isOpen);
}

/* ==========================================================================
   Event Wiring & Initialization
   ========================================================================== */
function bindGlobalEvents() {
  const header = document.getElementById('siteHeader');
  const floatingWa = document.getElementById('floatingWaBtn');
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 18);
    if (floatingWa) floatingWa.classList.toggle('visible', y > 360);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  mobileBtn?.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', String(isOpen));
  });
  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  document.getElementById('heroMainShowcase')?.addEventListener('click', (e) => {
    if (document.body.classList.contains('edit-mode') && e.target.closest('[data-site-field]')) return;
    openLightbox(
      [
        {
          kind: 'image',
          src: 'assets/images/image-Combo-Rosario-VFatima-VMariaCerca-WEB.jpg',
          caption: 'Colección Original — Virgen de Fátima, Virgen María y Rosario Pastel Multicolor'
        },
        ...LOOKBOOK_PHOTOS.map((p) => ({ kind: 'image', src: p.src, caption: p.caption }))
      ],
      0
    );
  });

  document.getElementById('heroVideoTile')?.addEventListener('click', () => {
    openLightbox(
      [
        {
          kind: 'video',
          src: 'assets/videos/detalles-perlas.mp4',
          caption: 'Video de estudio — Perlas aplicadas una a una en cuello Virgen de Fátima'
        },
        {
          kind: 'video',
          src: 'assets/videos/detalles-brillo.mp4',
          caption: 'Video macro — Destellos de cristal a la luz natural'
        }
      ],
      0
    );
  });

  document.getElementById('heroRosaryTile')?.addEventListener('click', () => {
    if (!document.body.classList.contains('edit-mode')) {
      openQuickView('rosary', 'rosario-perlas-corazones');
    }
  });

  document.getElementById('openCartBtn')?.addEventListener('click', () => setCartOpen(true));
  document.getElementById('closeCartBtn')?.addEventListener('click', () => setCartOpen(false));
  document.getElementById('cartBackdrop')?.addEventListener('click', () => setCartOpen(false));

  document.getElementById('checkoutWaBtn')?.addEventListener('click', () => {
    if (state.cart.length === 0) return;
    openWhatsApp(buildOrderText());
  });

  document.getElementById('copyOrderBtn')?.addEventListener('click', async () => {
    if (state.cart.length === 0) return;
    const summary = buildOrderText();
    try {
      await navigator.clipboard.writeText(summary);
      showToast('✓ Resumen copiado. Pégalo en tu chat de WhatsApp.');
    } catch {
      showToast('Usa el botón verde para abrir WhatsApp directamente.');
    }
  });

  document.getElementById('rosaryFilterBar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    state.rosaryFilter = btn.dataset.filter;
    document.querySelectorAll('#rosaryFilterBar .filter-pill').forEach((pill) => {
      const active = pill === btn;
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-selected', String(active));
    });
    renderRosaries();
    window.dispatchEvent(new CustomEvent('herreras:rendered'));
  });

  document.getElementById('toggleLookbookBtn')?.addEventListener('click', () => {
    state.lookbookExpanded = !state.lookbookExpanded;
    renderLookbook();
  });

  document.getElementById('openSizeGuideBtn')?.addEventListener('click', () => setSizeGuideOpen(true));
  document.getElementById('closeSizeGuideBtn')?.addEventListener('click', () => setSizeGuideOpen(false));
  document.getElementById('sizeGuideDoneBtn')?.addEventListener('click', () => setSizeGuideOpen(false));
  document.getElementById('sizeGuideOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'sizeGuideOverlay') setSizeGuideOpen(false);
  });

  document.getElementById('productModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'productModalOverlay') closeQuickView();
  });

  document.getElementById('closeLightboxBtn')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'lightboxOverlay') closeLightbox();
  });
  document.getElementById('lightboxPrevBtn')?.addEventListener('click', () => {
    state.lightboxIndex =
      (state.lightboxIndex - 1 + state.lightboxItems.length) % state.lightboxItems.length;
    renderLightboxSlide();
  });
  document.getElementById('lightboxNextBtn')?.addEventListener('click', () => {
    state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxItems.length;
    renderLightboxSlide();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeQuickView();
      setSizeGuideOpen(false);
      setCartOpen(false);
    }
    const lbOpen = document.getElementById('lightboxOverlay')?.classList.contains('open');
    if (lbOpen && state.lightboxItems.length > 1) {
      if (e.key === 'ArrowRight') {
        state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxItems.length;
        renderLightboxSlide();
      } else if (e.key === 'ArrowLeft') {
        state.lightboxIndex =
          (state.lightboxIndex - 1 + state.lightboxItems.length) % state.lightboxItems.length;
        renderLightboxSlide();
      }
    }
  });

  document.getElementById('faqList')?.addEventListener('click', (e) => {
    if (document.body.classList.contains('edit-mode') && e.target.closest('[data-edit-kind]')) {
      const item = e.target.closest('.faq-item');
      if (item && !item.classList.contains('open')) item.classList.add('open');
      return;
    }
    const btn = e.target.closest('.faq-btn');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    const swapBtn = e.target.closest('[data-swap-img]');
    if (swapBtn) {
      const card = swapBtn.closest('.product-card');
      const mainImg = card?.querySelector('.product-media-img');
      if (mainImg) {
        mainImg.src = swapBtn.dataset.swapImg;
        card.querySelectorAll('[data-swap-img]').forEach((b) =>
          b.classList.toggle('active', b === swapBtn)
        );
      }
      return;
    }

    const variantBtn = e.target.closest('[data-select-variant]');
    if (variantBtn) {
      const [productId, val] = variantBtn.dataset.selectVariant.split(':');
      state.selectedVariants[productId] = val;
      syncCardVariantUI(productId, val);
      return;
    }

    const addBtn = e.target.closest('[data-add-item]');
    if (addBtn) {
      const [type, id] = addBtn.dataset.addItem.split(':');
      addToCart(type, id);
      return;
    }

    const waBtn = e.target.closest('[data-wa-item]');
    if (waBtn) {
      const [type, id] = waBtn.dataset.waItem.split(':');
      const item = findCatalogItem(type, id);
      if (!item) return;
      const brand = catalog.site?.brandName || "Herrera's Designs";
      const v = state.selectedVariants[id];
      const suffix = v ? ` (${type === 'rosary' ? 'Tono' : 'Talla'} ${v})` : '';
      openWhatsApp(
        `Hola ${brand}, me interesa "${item.name}"${suffix} — ${formatCOP(item.price)} COP. ¿Tienen disponibilidad?`
      );
      return;
    }

    const qvTarget = e.target.closest('[data-open-quickview]');
    if (qvTarget && !e.target.closest('[data-edit-kind]')) {
      const [type, id] = qvTarget.dataset.openQuickview.split(':');
      openQuickView(type, id);
      return;
    }

    const toggleVidBtn = e.target.closest('[data-toggle-video]');
    if (toggleVidBtn) {
      const vid = document.getElementById(toggleVidBtn.dataset.toggleVideo);
      if (vid) {
        if (vid.paused) {
          vid.play();
          toggleVidBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
        } else {
          vid.pause();
          toggleVidBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
        }
      }
      return;
    }

    const openVidBtn = e.target.closest('[data-open-video]');
    if (openVidBtn) {
      const src = openVidBtn.dataset.openVideo;
      const title = openVidBtn.dataset.videoTitle || "Detalle artesanal Herrera's Designs";
      openLightbox([{ kind: 'video', src, caption: title }], 0);
      return;
    }

    const macroBtn = e.target.closest('[data-lightbox-img]');
    if (macroBtn) {
      openLightbox(
        [
          {
            kind: 'image',
            src: macroBtn.dataset.lightboxImg,
            caption: macroBtn.dataset.lightboxCaption
          }
        ],
        0
      );
      return;
    }

    const lbBtn = e.target.closest('[data-lookbook-index]');
    if (lbBtn) {
      const idx = Number(lbBtn.dataset.lookbookIndex);
      openLightbox(
        LOOKBOOK_PHOTOS.map((p) => ({ kind: 'image', src: p.src, caption: p.caption })),
        idx
      );
      return;
    }

    const incBtn = e.target.closest('[data-cart-inc]');
    if (incBtn) {
      updateCartQty(incBtn.dataset.cartInc, 1);
      return;
    }
    const decBtn = e.target.closest('[data-cart-dec]');
    if (decBtn) {
      updateCartQty(decBtn.dataset.cartDec, -1);
      return;
    }
    const remBtn = e.target.closest('[data-cart-remove]');
    if (remBtn) {
      removeFromCart(remBtn.dataset.cartRemove);
      return;
    }
  });
}

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => io.observe(el));
}

async function loadCatalogData() {
  const editMode = isEditModeActive();

  // In edit mode, restore unsaved local draft if one exists
  if (editMode) {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        catalog = JSON.parse(draft);
        return { fromDraft: true };
      }
    } catch {
      // ignore corrupted draft
    }
  }

  try {
    const cacheBust = editMode ? `?t=${Date.now()}` : '';
    const res = await fetch(`catalog.json${cacheBust}`, { cache: 'no-cache' });
    if (res.ok) {
      catalog = await res.json();
    }
  } catch (err) {
    console.warn('No se pudo cargar catalog.json:', err);
  }
  return { fromDraft: false };
}

window.HerrerasApp = {
  getCatalog: () => catalog,
  setCatalog: (next) => {
    catalog = next;
    renderAll();
  },
  renderAll,
  applySiteFields,
  showToast,
  formatCOP,
  escapeHtml,
  DRAFT_KEY
};

document.addEventListener('DOMContentLoaded', async () => {
  const meta = await loadCatalogData();
  renderAll();
  bindGlobalEvents();
  initScrollReveal();
  window.dispatchEvent(new CustomEvent('herreras:ready', { detail: meta }));
});
