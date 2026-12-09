/* ==========================================================================
   Herrera's Designs — Live Visual Editor Mode (?editar)
   Click directly on titles, prices, descriptions, combos, and photos to edit
   in real time, then publish directly to GitHub Pages in 1 click.
   ========================================================================== */

(function () {
  const REPO_OWNER = 'camino-al-cielo';
  const REPO_NAME = 'camino-al-cielo.github.io';
  const BRANCH = 'main';
  const TOKEN_KEY = 'herreras_gh_token_v1';

  const params = new URLSearchParams(window.location.search);
  const IS_EDIT_MODE = params.has('editar') || window.location.hash === '#editar';
  if (!IS_EDIT_MODE) return;

  let dirtyCount = 0;
  const pendingUploads = new Map(); // repoPath -> { base64, dataUrl }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary);
  }

  function slugify(str) {
    return String(str || 'item')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40) || 'producto';
  }

  function parsePriceNumber(text) {
    const digits = String(text || '').replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  function saveDraft() {
    const app = window.HerrerasApp;
    if (!app) return;
    try {
      localStorage.setItem(app.DRAFT_KEY, JSON.stringify(app.getCatalog()));
    } catch {
      // ignore quota errors
    }
  }

  function markDirty() {
    dirtyCount += 1;
    saveDraft();
    updateStatusBadge();
  }

  function updateStatusBadge() {
    const badge = document.getElementById('edStatusBadge');
    if (!badge) return;
    if (dirtyCount === 0 && pendingUploads.size === 0) {
      badge.textContent = 'Todo publicado';
      badge.classList.remove('has-changes');
    } else {
      const total = dirtyCount + pendingUploads.size;
      badge.textContent = `${total} cambio${total === 1 ? '' : 's'} sin publicar`;
      badge.classList.add('has-changes');
    }
  }

  /* ========================================================================
     Client-Side Image Compression (Max 1400px JPEG) for Direct GitHub Upload
     ======================================================================== */
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Formato de imagen no soportado.'));
        img.onload = () => {
          const maxSide = 1400;
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            if (width >= height) {
              height = Math.round((height * maxSide) / width);
              width = maxSide;
            } else {
              width = Math.round((width * maxSide) / height);
              height = maxSide;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
          const base64 = dataUrl.split(',')[1];
          resolve({ dataUrl, base64 });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ========================================================================
     Attach Inline ContentEditable Controls Across Live Page
     ======================================================================== */
  function activateEditableElements() {
    const app = window.HerrerasApp;
    if (!app) return;

    // 1. Site-level fields
    document.querySelectorAll('[data-site-field]').forEach((el) => {
      if (el.dataset.edBound === '1') return;
      el.dataset.edBound = '1';
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'true');
      el.classList.add('ed-editable');
      el.title = 'Haz clic para editar este texto';

      el.addEventListener('click', (e) => {
        if (el.tagName === 'A' || el.closest('a')) {
          e.preventDefault();
          e.stopPropagation();
        }
      });

      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && el.tagName !== 'P') {
          e.preventDefault();
          el.blur();
        }
      });

      el.addEventListener('blur', () => {
        const key = el.dataset.siteField;
        const val = el.textContent.trim();
        const cat = app.getCatalog();
        if (cat.site[key] !== val) {
          cat.site[key] = val;
          app.applySiteFields();
          markDirty();
        }
      });
    });

    // 2. Product, Combo & FAQ inline fields
    document.querySelectorAll('[data-edit-kind]').forEach((el) => {
      if (el.dataset.edBound === '1') return;
      el.dataset.edBound = '1';
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', el.dataset.editType === 'price' ? 'false' : 'true');
      el.classList.add('ed-editable');
      el.title =
        el.dataset.editType === 'price'
          ? 'Haz clic para editar el precio (solo números, ej: 95000)'
          : 'Haz clic para editar';

      const isPrice = el.dataset.editType === 'price';

      el.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      el.addEventListener('focus', () => {
        if (isPrice) {
          el.textContent = String(parsePriceNumber(el.textContent));
          // Select all digits for quick replacement
          const range = document.createRange();
          range.selectNodeContents(el);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
      });

      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && el.tagName !== 'P' && !el.classList.contains('faq-answer')) {
          e.preventDefault();
          el.blur();
        }
      });

      el.addEventListener('blur', () => {
        const kind = el.dataset.editKind;
        const id = el.dataset.editId;
        const field = el.dataset.editField;
        const cat = app.getCatalog();

        if (kind === 'faqs') {
          const idx = Number(id);
          const val = el.textContent.trim();
          if (cat.faqs[idx] && cat.faqs[idx][field] !== val) {
            cat.faqs[idx][field] = val;
            markDirty();
          }
          return;
        }

        const list = cat[kind];
        const item = (list || []).find((x) => x.id === id);
        if (!item) return;

        if (isPrice) {
          const num = parsePriceNumber(el.textContent);
          el.textContent = app.formatCOP(num);
          if (item[field] !== num) {
            item[field] = num;
            if (kind === 'combos') {
              const savings = Math.max(0, Number(item.oldPrice || 0) - Number(item.price || 0));
              item.savings = savings;
              const badgeEl = document.querySelector(`[data-combo-savings-badge="${id}"]`);
              const shortEl = document.querySelector(`[data-combo-save-short="${id}"]`);
              if (badgeEl) badgeEl.textContent = `Ahorra ${app.formatCOP(savings)} COP`;
              if (shortEl) shortEl.textContent = `-${app.formatCOP(savings)}`;
            }
            markDirty();
          }
          return;
        }

        if (field.startsWith('includes.')) {
          const idx = Number(field.split('.')[1]);
          const val = el.textContent.trim();
          if (item.includes && item.includes[idx] !== val) {
            item.includes[idx] = val;
            markDirty();
          }
          return;
        }

        const val = el.textContent.trim();
        if (item[field] !== val) {
          item[field] = val;
          markDirty();
        }
      });
    });

    // 3. Per-card floating photo/delete controls
    document.querySelectorAll('[data-card-kind]').forEach((card) => {
      if (card.querySelector('.ed-card-tools')) return;
      const kind = card.dataset.cardKind;
      const id = card.dataset.productId;
      const mediaBox = card.querySelector('.product-media, .combo-media');
      if (!mediaBox) return;

      const tools = document.createElement('div');
      tools.className = 'ed-card-tools';
      tools.innerHTML = `
        <button type="button" class="ed-card-tool-btn" data-ed-photo="${kind}:${id}" title="Cambiar foto principal">
          📷 Foto
        </button>
        <button type="button" class="ed-card-tool-btn ed-card-tool-btn--danger" data-ed-delete="${kind}:${id}" title="Eliminar producto">
          🗑
        </button>
      `;
      mediaBox.appendChild(tools);
    });
  }

  /* ========================================================================
     Editor Floating Bar & Modals
     ======================================================================== */
  function mountEditorUI() {
    document.body.classList.add('edit-mode');

    // Top subtle helper banner
    const banner = document.createElement('div');
    banner.className = 'ed-top-banner';
    banner.id = 'edTopBanner';
    banner.innerHTML = `
      <span>✎ <strong>Modo Editor Visual activo:</strong> haz clic directamente sobre cualquier título, descripción o precio para cambiarlo en vivo.</span>
    `;
    document.body.prepend(banner);

    // Floating bottom control bar
    const bar = document.createElement('div');
    bar.className = 'ed-toolbar';
    bar.id = 'visualEditorBar';
    bar.innerHTML = `
      <div class="ed-toolbar-left">
        <span class="ed-dot" aria-hidden="true"></span>
        <strong class="ed-brand">Editor Visual</strong>
        <span class="ed-status-badge" id="edStatusBadge">Todo publicado</span>
      </div>
      <div class="ed-toolbar-actions">
        <button type="button" class="ed-btn ed-btn--ghost" id="edAddProductBtn">+ Producto</button>
        <button type="button" class="ed-btn ed-btn--ghost" id="edSettingsBtn">⚙ WhatsApp / Token</button>
        <button type="button" class="ed-btn ed-btn--ghost" id="edUndoBtn">Deshacer</button>
        <button type="button" class="ed-btn ed-btn--ghost" id="edDownloadBtn">Descargar JSON</button>
        <button type="button" class="ed-btn ed-btn--publish" id="edPublishBtn">Publicar en la Web</button>
        <button type="button" class="ed-btn ed-btn--exit" id="edExitBtn" title="Ver como cliente normal">Salir</button>
      </div>
    `;
    document.body.appendChild(bar);

    // Hidden file input for swapping card photos
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.id = 'edPhotoFileInput';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);

    // Shared Editor Modal Overlay
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'edModalOverlay';
    modal.innerHTML = `<div class="size-modal ed-modal-box" id="edModalBox"></div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target.id === 'edModalOverlay') closeEdModal();
    });

    let activePhotoTarget = null;

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!file || !activePhotoTarget) return;
      const app = window.HerrerasApp;
      try {
        app.showToast('Optimizando foto...');
        const { dataUrl, base64 } = await compressImageFile(file);
        const safeName = `${slugify(activePhotoTarget.id)}-${Date.now().toString(36)}.jpg`;
        const repoPath = `assets/images/${safeName}`;
        pendingUploads.set(repoPath, { base64, dataUrl });

        const cat = app.getCatalog();
        const item = (cat[activePhotoTarget.kind] || []).find((x) => x.id === activePhotoTarget.id);
        if (item) {
          if (activePhotoTarget.kind === 'combos') {
            item.image = dataUrl;
            item._pendingImagePath = repoPath;
          } else {
            item.images = item.images || [];
            item.images.unshift(dataUrl);
            item._pendingImageMap = item._pendingImageMap || {};
            item._pendingImageMap[dataUrl] = repoPath;
          }
          app.renderAll();
          markDirty();
          app.showToast('✓ Foto actualizada en vista previa. Pulsa "Publicar en la Web" para guardarla.');
        }
      } catch (err) {
        app.showToast('Error al procesar la foto: ' + err.message);
      }
    });

    // Delegated clicks for per-card edit tools
    document.addEventListener('click', (e) => {
      const photoBtn = e.target.closest('[data-ed-photo]');
      if (photoBtn) {
        e.stopPropagation();
        const [kind, id] = photoBtn.dataset.edPhoto.split(':');
        activePhotoTarget = { kind, id };
        fileInput.click();
        return;
      }

      const delBtn = e.target.closest('[data-ed-delete]');
      if (delBtn) {
        e.stopPropagation();
        const [kind, id] = delBtn.dataset.edDelete.split(':');
        const app = window.HerrerasApp;
        const cat = app.getCatalog();
        const item = (cat[kind] || []).find((x) => x.id === id);
        if (!item) return;
        if (!window.confirm(`¿Eliminar "${item.name}" del catálogo?`)) return;
        cat[kind] = cat[kind].filter((x) => x.id !== id);
        app.renderAll();
        markDirty();
        app.showToast(`Eliminado: ${item.name}`);
      }
    });

    // Toolbar buttons
    document.getElementById('edAddProductBtn')?.addEventListener('click', openAddProductModal);
    document.getElementById('edSettingsBtn')?.addEventListener('click', openSettingsModal);
    document.getElementById('edUndoBtn')?.addEventListener('click', handleUndo);
    document.getElementById('edDownloadBtn')?.addEventListener('click', handleDownloadJson);
    document.getElementById('edPublishBtn')?.addEventListener('click', handlePublishClick);
    document.getElementById('edExitBtn')?.addEventListener('click', () => {
      if (dirtyCount > 0 && !window.confirm('Tienes cambios sin publicar. ¿Salir igualmente? (Tu borrador seguirá guardado en este navegador)')) {
        return;
      }
      window.location.href = window.location.pathname;
    });

    updateStatusBadge();
  }

  function openEdModal(html) {
    const overlay = document.getElementById('edModalOverlay');
    const box = document.getElementById('edModalBox');
    if (!overlay || !box) return;
    box.innerHTML = html;
    overlay.classList.add('open');
    document.body.classList.add('no-scroll');
  }

  function closeEdModal() {
    const overlay = document.getElementById('edModalOverlay');
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  /* ========================================================================
     Add New Product Modal
     ======================================================================== */
  function openAddProductModal() {
    openEdModal(`
      <button type="button" class="close-icon-btn modal-close-float" id="edModalClose" aria-label="Cerrar">✕</button>
      <span class="eyebrow" style="margin-bottom:6px;">Nuevo Artículo</span>
      <h2 class="section-title" style="font-size:1.75rem;">Agregar al Catálogo</h2>
      <form id="edNewProductForm" class="ed-form">
        <label class="ed-field">
          <span>Sección</span>
          <select name="kind" id="edNewKind" class="cart-input">
            <option value="shirts">Playera Artesanal</option>
            <option value="rosaries">Rosario / Denario</option>
            <option value="combos">Combo con Descuento</option>
          </select>
        </label>
        <label class="ed-field">
          <span>Nombre del producto</span>
          <input type="text" name="name" required class="cart-input" placeholder="Ej. Playera Virgen de Guadalupe" />
        </label>
        <div class="ed-row-2">
          <label class="ed-field">
            <span>Precio en COP (sin puntos)</span>
            <input type="number" name="price" required min="1000" step="1000" value="90000" class="cart-input" />
          </label>
          <label class="ed-field" id="edOldPriceWrap" style="display:none;">
            <span>Precio antes (solo Combos)</span>
            <input type="number" name="oldPrice" min="1000" step="1000" value="185000" class="cart-input" />
          </label>
          <label class="ed-field" id="edCategoryWrap" style="display:none;">
            <span>Categoría Rosario</span>
            <select name="category" class="cart-input">
              <option value="largo">Rosario Largo (55–58 cm)</option>
              <option value="mediano">Mediano / Elástico</option>
              <option value="set">Set Dúo / Denario</option>
            </select>
          </label>
        </div>
        <label class="ed-field">
          <span>Etiqueta corta / Subtítulo</span>
          <input type="text" name="subtitle" class="cart-input" placeholder="Ej. Marfil · Perlas aplicadas a mano" />
        </label>
        <label class="ed-field">
          <span>Descripción</span>
          <textarea name="description" rows="2" class="cart-input" placeholder="Describe materiales, detalles o qué incluye el combo..."></textarea>
        </label>
        <label class="ed-field">
          <span>Fotografía (opcional — puedes cambiarla luego)</span>
          <input type="file" name="photo" accept="image/*" class="cart-input" />
        </label>
        <button type="submit" class="btn btn-primary" style="width:100%; margin-top:6px;">Agregar a la página</button>
      </form>
    `);

    document.getElementById('edModalClose')?.addEventListener('click', closeEdModal);

    const kindSel = document.getElementById('edNewKind');
    const oldPriceWrap = document.getElementById('edOldPriceWrap');
    const catWrap = document.getElementById('edCategoryWrap');
    kindSel?.addEventListener('change', () => {
      oldPriceWrap.style.display = kindSel.value === 'combos' ? 'flex' : 'none';
      catWrap.style.display = kindSel.value === 'rosaries' ? 'flex' : 'none';
    });

    document.getElementById('edNewProductForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const app = window.HerrerasApp;
      const fd = new FormData(e.target);
      const kind = fd.get('kind');
      const name = String(fd.get('name') || '').trim();
      const price = parsePriceNumber(fd.get('price'));
      const oldPrice = parsePriceNumber(fd.get('oldPrice')) || price + 20000;
      const subtitle = String(fd.get('subtitle') || '').trim() || 'Edición Artesanal';
      const description = String(fd.get('description') || '').trim() || 'Diseño artesanal hecho a mano en Colombia.';
      const id = `${slugify(name)}-${Date.now().toString(36).slice(-4)}`;

      let imageSrc = 'assets/images/Coleccion_Completa_Estudio_2-WEB.jpg';
      let pendingPath = null;
      const photoFile = fd.get('photo');
      if (photoFile && photoFile.size > 0) {
        const { dataUrl, base64 } = await compressImageFile(photoFile);
        pendingPath = `assets/images/${slugify(name)}-${Date.now().toString(36)}.jpg`;
        pendingUploads.set(pendingPath, { base64, dataUrl });
        imageSrc = dataUrl;
      }

      const cat = app.getCatalog();
      if (kind === 'shirts') {
        const newShirt = {
          id,
          name,
          badge: subtitle,
          subtitle,
          price,
          variantLabel: 'Talla disponible',
          variants: ['S', 'M', 'L'],
          defaultVariant: 'M',
          description,
          highlights: ['Algodón suave premium', 'Detalles aplicados a mano', 'Envío a toda Colombia'],
          images: [imageSrc],
          videos: []
        };
        if (pendingPath) newShirt._pendingImageMap = { [imageSrc]: pendingPath };
        cat.shirts.push(newShirt);
      } else if (kind === 'rosaries') {
        const newRosary = {
          id,
          name,
          category: fd.get('category') || 'largo',
          badge: subtitle,
          subtitle,
          price,
          description,
          highlights: ['Tejido artesanal cuenta por cuenta', 'Envío nacional en Colombia'],
          images: [imageSrc]
        };
        if (pendingPath) newRosary._pendingImageMap = { [imageSrc]: pendingPath };
        cat.rosaries.push(newRosary);
      } else {
        const savings = Math.max(0, oldPrice - price);
        const newCombo = {
          id,
          name,
          eyebrow: 'Set Especial con Descuento',
          oldPrice,
          price,
          savings,
          variantLabel: 'Talla de la playera',
          variants: ['S', 'M', 'L'],
          defaultVariant: 'M',
          includes: [description],
          image: imageSrc,
          gallery: [imageSrc]
        };
        if (pendingPath) newCombo._pendingImagePath = pendingPath;
        cat.combos.push(newCombo);
      }

      app.renderAll();
      markDirty();
      closeEdModal();
      app.showToast(`✓ Agregado "${name}". Recuerda pulsar "Publicar en la Web".`);
    });
  }

  /* ========================================================================
     WhatsApp & GitHub Token Settings Modal
     ======================================================================== */
  function openSettingsModal(triggerPublishAfterSave = false) {
    const app = window.HerrerasApp;
    const site = app.getCatalog().site || {};
    const savedToken = localStorage.getItem(TOKEN_KEY) || '';

    openEdModal(`
      <button type="button" class="close-icon-btn modal-close-float" id="edModalClose" aria-label="Cerrar">✕</button>
      <span class="eyebrow" style="margin-bottom:6px;">Configuración del Editor</span>
      <h2 class="section-title" style="font-size:1.7rem;">WhatsApp y Publicación Directa</h2>

      <form id="edSettingsForm" class="ed-form">
        <div class="ed-row-2">
          <label class="ed-field">
            <span>WhatsApp (con código país)</span>
            <input type="text" name="whatsapp" value="${app.escapeHtml(site.whatsapp || '573166275130')}" class="cart-input" placeholder="573166275130" />
          </label>
          <label class="ed-field">
            <span>WhatsApp visible</span>
            <input type="text" name="whatsappDisplay" value="${app.escapeHtml(site.whatsappDisplay || '+57 316 627 5130')}" class="cart-input" placeholder="+57 316 627 5130" />
          </label>
        </div>

        <div class="ed-token-guide">
          <strong>Conexión a GitHub (solo se configura 1 vez en este navegador)</strong>
          <ol>
            <li>Abre <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer" style="color:var(--forest-900); text-decoration:underline; font-weight:600;">Crear Token en GitHub ↗</a></li>
            <li>En <em>Resource owner</em> elige <strong>camino-al-cielo</strong> → <em>Only select repositories</em> → <strong>camino-al-cielo.github.io</strong>.</li>
            <li>En <em>Repository permissions</em> activa <strong>Contents: Read and write</strong>, crea el token y pégalo abajo.</li>
          </ol>
        </div>

        <label class="ed-field">
          <span>Token personal de GitHub (se guarda solo en tu navegador)</span>
          <input type="password" name="ghToken" value="${app.escapeHtml(savedToken)}" class="cart-input" placeholder="github_pat_..." autocomplete="off" />
        </label>

        <div style="display:flex; gap:8px; margin-top:6px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">
            ${triggerPublishAfterSave ? 'Guardar y Publicar ahora' : 'Guardar configuración'}
          </button>
          ${
            savedToken
              ? `<button type="button" class="btn btn-secondary" id="edClearTokenBtn">Borrar token</button>`
              : ''
          }
        </div>
      </form>
    `);

    document.getElementById('edModalClose')?.addEventListener('click', closeEdModal);
    document.getElementById('edClearTokenBtn')?.addEventListener('click', () => {
      localStorage.removeItem(TOKEN_KEY);
      app.showToast('Token eliminado de este navegador.');
      closeEdModal();
    });

    document.getElementById('edSettingsForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const wa = String(fd.get('whatsapp') || '').replace(/\D/g, '');
      const waDisp = String(fd.get('whatsappDisplay') || '').trim();
      const tok = String(fd.get('ghToken') || '').trim();

      const cat = app.getCatalog();
      if (wa && cat.site.whatsapp !== wa) {
        cat.site.whatsapp = wa;
        markDirty();
      }
      if (waDisp && cat.site.whatsappDisplay !== waDisp) {
        cat.site.whatsappDisplay = waDisp;
        markDirty();
      }
      app.applySiteFields();

      if (tok) {
        localStorage.setItem(TOKEN_KEY, tok);
      }
      closeEdModal();

      if (triggerPublishAfterSave && tok) {
        await publishToGitHub(tok);
      } else {
        app.showToast('✓ Configuración guardada.');
      }
    });
  }

  /* ========================================================================
     Undo & Download JSON Fallback
     ======================================================================== */
  async function handleUndo() {
    const app = window.HerrerasApp;
    if (!window.confirm('¿Descartar los cambios sin publicar y volver a la versión publicada?')) return;
    localStorage.removeItem(app.DRAFT_KEY);
    pendingUploads.clear();
    dirtyCount = 0;
    try {
      const res = await fetch(`catalog.json?t=${Date.now()}`, { cache: 'no-cache' });
      if (res.ok) {
        app.setCatalog(await res.json());
      }
    } catch {
      window.location.reload();
    }
    updateStatusBadge();
    app.showToast('Cambios descartados. Se restauró la versión publicada.');
  }

  function buildCleanCatalogForSave() {
    const clone = JSON.parse(JSON.stringify(window.HerrerasApp.getCatalog()));

    ['shirts', 'rosaries'].forEach((kind) => {
      (clone[kind] || []).forEach((item) => {
        if (item._pendingImageMap && item.images) {
          item.images = item.images.map((src) => item._pendingImageMap[src] || src);
          delete item._pendingImageMap;
        }
      });
    });

    (clone.combos || []).forEach((combo) => {
      if (combo._pendingImagePath) {
        combo.image = combo._pendingImagePath;
        combo.gallery = [combo._pendingImagePath, ...(combo.gallery || []).filter((g) => !g.startsWith('data:'))];
        delete combo._pendingImagePath;
      }
    });

    return clone;
  }

  function handleDownloadJson() {
    const clean = buildCleanCatalogForSave();
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catalog.json';
    a.click();
    URL.revokeObjectURL(url);
    window.HerrerasApp.showToast('✓ Archivo catalog.json descargado.');
  }

  /* ========================================================================
     1-Click Publish to GitHub Pages via GitHub Contents API
     ======================================================================== */
  async function handlePublishClick() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      openSettingsModal(true);
      return;
    }
    await publishToGitHub(token);
  }

  async function ghPutFile(token, filePath, base64Content, message) {
    const apiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${filePath}`;
    let sha = undefined;

    const getRes = await fetch(`${apiUrl}?ref=${BRANCH}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json'
      }
    });
    if (getRes.ok) {
      const data = await getRes.json();
      sha = data.sha;
    }

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message,
        content: base64Content,
        branch: BRANCH,
        ...(sha ? { sha } : {})
      })
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      throw new Error(errData.message || `Error HTTP ${putRes.status}`);
    }
  }

  async function publishToGitHub(token) {
    const app = window.HerrerasApp;
    const btn = document.getElementById('edPublishBtn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Publicando...';
    }

    try {
      // 1. Upload any new photos first
      for (const [repoPath, entry] of pendingUploads.entries()) {
        await ghPutFile(token, repoPath, entry.base64, `Subir foto desde Editor Visual: ${repoPath}`);
      }

      // 2. Commit clean catalog.json
      const cleanCatalog = buildCleanCatalogForSave();
      const jsonString = JSON.stringify(cleanCatalog, null, 2) + '\n';
      await ghPutFile(
        token,
        'catalog.json',
        utf8ToBase64(jsonString),
        'Actualizar catálogo y precios desde Editor Visual'
      );

      pendingUploads.clear();
      dirtyCount = 0;
      localStorage.removeItem(app.DRAFT_KEY);
      app.setCatalog(cleanCatalog);
      updateStatusBadge();
      app.showToast('✓ ¡Publicado! Tus clientes verán los cambios en ~30 segundos.');
    } catch (err) {
      app.showToast('No se pudo publicar: ' + err.message);
      if (String(err.message).includes('401') || String(err.message).includes('403') || String(err.message).includes('Bad credentials')) {
        openSettingsModal(true);
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Publicar en la Web';
      }
    }
  }

  /* ========================================================================
     Boot Visual Editor when Storefront Ready
     ======================================================================== */
  window.addEventListener('herreras:ready', (e) => {
    mountEditorUI();
    activateEditableElements();
    if (e.detail && e.detail.fromDraft) {
      dirtyCount = 1;
      updateStatusBadge();
      window.HerrerasApp?.showToast('Se restauró tu borrador sin publicar.');
    }
  });

  window.addEventListener('herreras:rendered', () => {
    if (document.body.classList.contains('edit-mode')) {
      activateEditableElements();
    }
  });
})();
