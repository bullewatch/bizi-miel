/* ==========================================================================
   Application interactive — Maison Apicole BIZI
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.BIZI_DATA;
  const FREE_SHIPPING_THRESHOLD = 45;

  const DEFAULT_ORDERS = [
    {
      id: 'BZ-2026-0412',
      date: '14 nov. 2026',
      status: 'Livrée',
      statusType: 'done',
      summary: '1× Coffret Trio Provence, 1× Miel de Lavande Fine (250 g)',
      total: 52.8,
      items: [
        { type: 'gift', id: 'coffret-trio' },
        { type: 'honey', id: 'lavande-fine', weight: '250g' }
      ]
    },
    {
      id: 'BZ-2026-0289',
      date: '22 sept. 2026',
      status: 'Livrée',
      statusType: 'done',
      summary: '2× Fleurs de Garrigue (250 g), 1× Miel de Châtaignier (250 g)',
      total: 37.7,
      items: [
        { type: 'honey', id: 'garrigue-provence', weight: '250g' },
        { type: 'honey', id: 'chataignier-boise', weight: '250g' }
      ]
    }
  ];

  // --- État global ---
  const state = {
    currentPage: 'boutique',
    catalogFilter: 'tous',
    hoveredDipperRing: null,
    openDipperRing: null,
    selectedMapSpotId: 'miellerie',
    contactSubTab: 'infos', // 'infos' | 'faq'
    profileSubTab: 'favoris', // 'favoris' | 'commandes' | 'infos'
    openFaqIndex: 0,
    modalHoneyId: null,
    modalWeight: '250g',
    cart: loadStorage('bizi_cart_v1', []),
    favorites: loadStorage('bizi_favorites_v1', ['lavande-fine', 'garrigue-provence']),
    orders: loadStorage('bizi_orders_v1', DEFAULT_ORDERS),
    profile: loadStorage('bizi_profile_v1', {
      name: 'Camille Laurent',
      email: 'camille.laurent@exemple.fr',
      address: '18 Rue des Oliviers, 13100 Aix-en-Provence',
      points: 180
    })
  };

  // --- Sceau artisanal BIZI (utilisé uniquement sur la photo de la page Notre Histoire) ---
  const BEE_SEAL_SVG = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#F8BE1D" fill-opacity="0.22" stroke="#D49000" stroke-width="2"/>
      <ellipse cx="23" cy="24" rx="10" ry="6.5" transform="rotate(-28 23 24)" fill="#FFF8E3" stroke="#6F350A" stroke-width="2"/>
      <ellipse cx="41" cy="24" rx="10" ry="6.5" transform="rotate(28 41 24)" fill="#FFF8E3" stroke="#6F350A" stroke-width="2"/>
      <path d="M29 19 C26 12, 22 11, 20 13" stroke="#462006" stroke-width="2" stroke-linecap="round"/>
      <path d="M35 19 C38 12, 42 11, 44 13" stroke="#462006" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="32" cy="36" rx="10.5" ry="14" fill="#F5AF00" stroke="#462006" stroke-width="2.2"/>
      <circle cx="32" cy="21.5" r="5.5" fill="#462006"/>
      <path d="M22.5 32.5 Q32 35.5 41.5 32.5" stroke="#462006" stroke-width="3" stroke-linecap="round"/>
      <path d="M22 39 Q32 42 42 39" stroke="#462006" stroke-width="3" stroke-linecap="round"/>
      <path d="M25.5 45 Q32 47.2 38.5 45" stroke="#462006" stroke-width="2.6" stroke-linecap="round"/>
    </svg>
  `;

  // --- Utilitaires ---
  function formatPrice(value) {
    return value.toFixed(2).replace('.', ',') + ' €';
  }

  function loadStorage(key, fallback) {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignorer si stockage désactivé
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3000);
  }

  function getOpeningStatus() {
    const now = new Date();
    const day = now.getDay();
    const minutes = now.getHours() * 60 + now.getMinutes();
    if (day === 0) {
      return minutes >= 600 && minutes < 780
        ? { open: true, label: 'Ouvert ce matin (jusqu’à 13 h)' }
        : { open: false, label: 'Fermé • Ouvre lundi à 9 h 30' };
    }
    if (day === 6) {
      return minutes >= 540 && minutes < 1140
        ? { open: true, label: 'Ouvert aujourd’hui (jusqu’à 19 h)' }
        : { open: false, label: 'Fermé actuellement' };
    }
    return minutes >= 570 && minutes < 1110
      ? { open: true, label: 'Ouvert aujourd’hui (jusqu’à 18 h 30)' }
      : { open: false, label: 'Fermé • Ouvre à 9 h 30' };
  }

  function renderIntensityDots(level) {
    let html = '<span class="intensity-dots" aria-label="Intensité ' + level + ' sur 5">';
    for (let i = 1; i <= 5; i++) {
      html += `<span class="intensity-dot ${i <= level ? 'filled' : ''}"></span>`;
    }
    html += '</span>';
    return html;
  }

  function isFavorite(honeyId) {
    return state.favorites.includes(honeyId);
  }

  function toggleFavorite(honeyId) {
    const honey = DATA.honeys.find((h) => h.id === honeyId);
    if (!honey) return;
    if (isFavorite(honeyId)) {
      state.favorites = state.favorites.filter((id) => id !== honeyId);
      showToast(`${honey.name} retiré de vos favoris.`);
    } else {
      state.favorites.unshift(honeyId);
      showToast(`${honey.name} enregistré dans vos favoris ♥`);
    }
    saveStorage('bizi_favorites_v1', state.favorites);
    refreshFavoriteButtons();
    if (state.openDipperRing === 3) {
      renderDipperPopover(3);
    }
  }

  function refreshFavoriteButtons() {
    document.querySelectorAll('[data-toggle-fav]').forEach((btn) => {
      const fav = isFavorite(btn.dataset.toggleFav);
      btn.classList.toggle('is-fav', fav);
      btn.textContent = fav ? '♥' : '♡';
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
      btn.title = fav ? 'Retirer des favoris' : 'Ajouter aux favoris';
    });
  }

  // ==========================================================================
  // 1. CUILLÈRE EN BOIS DE MIEL INTERACTIVE (4 ANNEAUX)
  //    1) La Carte | 2) Contacts & FAQ | 3) Espace Profil | 4) Mon Panier
  // ==========================================================================
  const DIPPER_META = {
    1: {
      title: 'La Carte — Nos Ruchers & Miellerie',
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z"/><polygon points="12,7 14.6,8.5 14.6,11.5 12,13 9.4,11.5 9.4,8.5" fill="currentColor" fill-opacity="0.22"/></svg>`
    },
    2: {
      title: 'Contacts, Horaires & FAQ',
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
    },
    3: {
      title: 'Mon Espace Profil',
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.2" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>`
    },
    4: {
      title: 'Mon Panier BIZI',
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6L4.5 3H2"/><circle cx="9.5" cy="19.5" r="1.4" fill="currentColor"/><circle cx="17.5" cy="19.5" r="1.4" fill="currentColor"/></svg>`
    }
  };

  function syncDipperVisuals() {
    const ringsContainer = document.getElementById('dipper-rings');
    const rings = ringsContainer.querySelectorAll('.dipper-ring');
    const visualRing = state.hoveredDipperRing || state.openDipperRing;

    ringsContainer.classList.toggle('has-active', Boolean(visualRing));
    rings.forEach((btn) => {
      const num = Number(btn.dataset.ring);
      btn.classList.toggle('is-active', num === visualRing);
      btn.setAttribute('aria-expanded', num === state.openDipperRing ? 'true' : 'false');
    });
  }

  function openDipperPanel(ringNumber) {
    const widget = document.getElementById('dipper-widget');
    state.openDipperRing = ringNumber;
    widget.classList.add('is-open');
    renderDipperPopover(ringNumber);
    syncDipperVisuals();
  }

  function closeDipper() {
    const widget = document.getElementById('dipper-widget');
    state.openDipperRing = null;
    widget.classList.remove('is-open');
    syncDipperVisuals();
  }

  function renderDipperPopover(ringNumber) {
    const meta = DIPPER_META[ringNumber];
    const titleEl = document.getElementById('dipper-popover-title');
    const badgeEl = document.getElementById('dipper-popover-badge');
    const bodyEl = document.getElementById('dipper-popover-body');
    const tabs = document.querySelectorAll('.dipper-tab-btn');

    titleEl.textContent = meta.title;
    badgeEl.innerHTML = meta.icon;
    tabs.forEach((t) => t.classList.toggle('is-active', Number(t.dataset.tab) === ringNumber));

    if (ringNumber === 1) {
      bodyEl.innerHTML = buildMapPanel();
      bindMapPanelEvents();
    } else if (ringNumber === 2) {
      bodyEl.innerHTML = buildContactsAndFaqPanel();
      bindContactsAndFaqEvents();
    } else if (ringNumber === 3) {
      bodyEl.innerHTML = buildProfilePanel();
      bindProfilePanelEvents();
    } else if (ringNumber === 4) {
      bodyEl.innerHTML = buildCartPanel();
      bindCartPanelEvents();
    }
  }

  // --- ANNEAU 1 : LA CARTE ---
  function buildMapPanel() {
    const spot =
      DATA.apiarySpots.find((s) => s.id === state.selectedMapSpotId) || DATA.apiarySpots[0];

    const pinsSvg = DATA.apiarySpots
      .map((s) => {
        const isSel = s.id === spot.id;
        return `
          <g class="map-pin-group ${isSel ? 'is-selected' : ''}" data-spot="${s.id}" tabindex="0" role="button" aria-label="${s.name}">
            <circle cx="${s.x}" cy="${s.y}" r="${isSel ? 17 : 13}" fill="${isSel ? '#EBA800' : '#7A3706'}" fill-opacity="0.22"/>
            <polygon points="${s.x},${s.y - 11} ${s.x + 9.5},${s.y - 5.5} ${s.x + 9.5},${s.y + 5.5} ${s.x},${s.y + 11} ${s.x - 9.5},${s.y + 5.5} ${s.x - 9.5},${s.y - 5.5}"
              fill="${isSel ? '#F8BE1D' : '#FFF9EE'}" stroke="#6F350A" stroke-width="2.2"/>
            <circle cx="${s.x}" cy="${s.y}" r="3.2" fill="#462006"/>
            <text x="${s.x}" y="${s.y + 23}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#462006">${s.id === 'miellerie' ? 'Miellerie BIZI' : s.id.charAt(0).toUpperCase() + s.id.slice(1)}</text>
          </g>
        `;
      })
      .join('');

    return `
      <div class="mini-map-wrap">
        <svg class="provence-map-svg" viewBox="0 0 400 192" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carte des ruchers BIZI en Haute-Provence">
          <defs>
            <linearGradient id="mapSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f9ecd0"/>
              <stop offset="100%" stop-color="#eed7a8"/>
            </linearGradient>
          </defs>
          <rect width="400" height="192" fill="url(#mapSky)"/>
          <path d="M0 150 Q75 110 155 134 T310 124 T400 142 L400 192 L0 192 Z" fill="#e5c88e" opacity="0.72"/>
          <path d="M210 68 Q265 44 335 76 T400 72 L400 112 Q320 96 245 104 Z" fill="#c7b5d9" opacity="0.45"/>
          <path d="M18 175 C82 146, 128 118, 178 96 C225 76, 285 112, 378 158" fill="none" stroke="#9ec0c9" stroke-width="4.5" stroke-linecap="round" opacity="0.8"/>
          <path d="M92 128 Q145 112 196 112 T248 86 M196 112 Q256 128 316 138" fill="none" stroke="#8b562b" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.65"/>
          <text x="16" y="24" font-size="10.5" font-weight="700" fill="#8b562b" letter-spacing="1.2">HAUTE-PROVENCE • NOS RUCHERS</text>
          ${pinsSvg}
        </svg>
      </div>
      <div class="map-location-card">
        <div class="map-chips">
          <span class="map-chip">${spot.tag}</span>
          <span class="map-chip">Altitude ${spot.altitude}</span>
        </div>
        <h4>${spot.name}</h4>
        <p><strong>${spot.address}</strong> — ${spot.info}</p>
        <p style="margin-bottom:10px;"><strong>Miels :</strong> ${spot.honeys}</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="${spot.mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn-honey" style="padding:7px 14px; font-size:0.8rem;">
            Ouvrir l’itinéraire ↗
          </a>
          <button type="button" class="btn-outline-brown" data-go-page="ruchers" style="padding:6px 12px; font-size:0.78rem;">
            Voir tous les ruchers
          </button>
        </div>
      </div>
    `;
  }

  function bindMapPanelEvents() {
    document.querySelectorAll('.map-pin-group').forEach((pin) => {
      const select = () => {
        state.selectedMapSpotId = pin.dataset.spot;
        renderDipperPopover(1);
      };
      pin.addEventListener('click', select);
      pin.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    });
    const goBtn = document.querySelector('#dipper-popover-body [data-go-page]');
    if (goBtn) {
      goBtn.addEventListener('click', () => {
        navigateTo(goBtn.dataset.goPage);
        closeDipper(true);
      });
    }
  }

  // --- ANNEAU 2 : CONTACTS, HORAIRES & FAQ ---
  function buildContactsAndFaqPanel() {
    const isFaq = state.contactSubTab === 'faq';
    const subTabs = `
      <div class="subtabs-bar" role="tablist">
        <button type="button" class="subtab-btn ${!isFaq ? 'is-active' : ''}" data-contact-sub="infos">Contacts & Horaires</button>
        <button type="button" class="subtab-btn ${isFaq ? 'is-active' : ''}" data-contact-sub="faq">FAQ (${DATA.faqs.length})</button>
      </div>
    `;

    if (isFaq) {
      const items = DATA.faqs
        .map((item, idx) => {
          const isOpen = idx === state.openFaqIndex;
          return `
            <div class="faq-item ${isOpen ? 'is-open' : ''}">
              <button type="button" class="faq-question" data-faq="${idx}" aria-expanded="${isOpen}">
                <span>${item.q}</span>
                <span class="faq-chevron">+</span>
              </button>
              <div class="faq-answer">${item.a}</div>
            </div>
          `;
        })
        .join('');
      return `${subTabs}<div class="faq-list">${items}</div>`;
    }

    const status = getOpeningStatus();
    return `
      ${subTabs}
      <div class="contact-item-row">
        <div>
          <div class="contact-item-label">Téléphone Miellerie</div>
          <a href="tel:+33492743819" class="contact-item-value">04 92 74 38 19</a>
        </div>
        <button type="button" class="copy-mini-btn" data-copy="04 92 74 38 19">Copier</button>
      </div>
      <div class="contact-item-row">
        <div>
          <div class="contact-item-label">E-mail Direct</div>
          <a href="mailto:bonjour@bizi-miel.fr" class="contact-item-value">bonjour@bizi-miel.fr</a>
        </div>
        <button type="button" class="copy-mini-btn" data-copy="bonjour@bizi-miel.fr">Copier</button>
      </div>
      <div class="hours-box">
        <div class="hours-head">
          <span>Horaires de la boutique</span>
          <span class="status-pill ${status.open ? 'open' : 'closed'}">${status.label}</span>
        </div>
        <ul class="hours-list">
          <li><span>Lundi – Vendredi</span><strong>9h30 – 18h30</strong></li>
          <li><span>Samedi</span><strong>9h00 – 19h00</strong></li>
          <li><span>Dimanche</span><strong>10h00 – 13h00</strong></li>
          <li><span>Visites guidées</span><strong>Mer & Sam à 15h00</strong></li>
        </ul>
      </div>
      <form id="quick-contact-form" style="margin-top:12px; display:flex; flex-direction:column; gap:8px;">
        <input type="text" required placeholder="Votre message ou question rapide..." style="padding:9px 12px; border-radius:10px; border:1.5px solid rgba(133,68,18,0.22); background:#fff; font-family:inherit; font-size:0.82rem;">
        <div style="display:flex; gap:8px;">
          <input type="email" required placeholder="Votre e-mail" style="flex:1; padding:9px 12px; border-radius:10px; border:1.5px solid rgba(133,68,18,0.22); background:#fff; font-family:inherit; font-size:0.82rem;">
          <button type="submit" class="btn-honey" style="padding:8px 16px; font-size:0.8rem;">Envoyer</button>
        </div>
      </form>
    `;
  }

  function bindContactsAndFaqEvents() {
    document.querySelectorAll('#dipper-popover-body [data-contact-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.contactSubTab = btn.dataset.contactSub;
        renderDipperPopover(2);
      });
    });

    document.querySelectorAll('#dipper-popover-body [data-faq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.faq);
        state.openFaqIndex = state.openFaqIndex === idx ? -1 : idx;
        renderDipperPopover(2);
      });
    });

    document.querySelectorAll('#dipper-popover-body [data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const txt = btn.dataset.copy;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(txt).catch(() => {});
        }
        showToast(`Copié : ${txt}`);
      });
    });

    const form = document.getElementById('quick-contact-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        form.reset();
        showToast('Merci ! Clara & Thomas vous répondront sous 24 h.');
      });
    }
  }

  // --- ANNEAU 3 : ESPACE PROFIL (FAVORIS, HISTORIQUE DE COMMANDES, INFOS) ---
  function buildProfilePanel() {
    const initials = state.profile.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const header = `
      <div class="profile-banner">
        <div class="profile-avatar">${initials}</div>
        <div style="flex:1; min-width:0;">
          <div style="font-family:var(--font-display); font-weight:700; font-size:1rem;">${state.profile.name}</div>
          <div style="font-size:0.75rem; color:var(--brown-muted);">Membre de la Ruche • <strong>${state.profile.points} pts fidélité</strong></div>
        </div>
      </div>
      <div class="subtabs-bar" role="tablist">
        <button type="button" class="subtab-btn ${state.profileSubTab === 'favoris' ? 'is-active' : ''}" data-profile-sub="favoris">♥ Favoris (${state.favorites.length})</button>
        <button type="button" class="subtab-btn ${state.profileSubTab === 'commandes' ? 'is-active' : ''}" data-profile-sub="commandes">Commandes (${state.orders.length})</button>
        <button type="button" class="subtab-btn ${state.profileSubTab === 'infos' ? 'is-active' : ''}" data-profile-sub="infos">Mes Infos</button>
      </div>
    `;

    if (state.profileSubTab === 'favoris') {
      const favHoneys = state.favorites
        .map((id) => DATA.honeys.find((h) => h.id === id))
        .filter(Boolean);

      if (favHoneys.length === 0) {
        return `
          ${header}
          <p style="text-align:center; padding:18px 8px; font-size:0.84rem; color:var(--brown-muted);">
            Aucun miel en favori pour le moment.<br>Cliquez sur le cœur ♡ d’un pot pour le sauvegarder ici.
          </p>
        `;
      }

      const listHtml = favHoneys
        .map(
          (h) => `
            <div class="profile-fav-item">
              <img src="${h.image}" alt="${h.name}">
              <div style="flex:1; min-width:0;">
                <div style="font-family:var(--font-display); font-weight:700; font-size:0.9rem;">${h.name}</div>
                <div style="font-size:0.74rem; color:var(--brown-muted);">${h.shortNote} • ${formatPrice(h.price250)}</div>
              </div>
              <button type="button" class="btn-honey" data-prof-add="${h.id}" style="padding:5px 10px; font-size:0.72rem;">+ Panier</button>
              <button type="button" class="copy-mini-btn" data-prof-unfav="${h.id}" title="Retirer des favoris" aria-label="Retirer ${h.name} des favoris">×</button>
            </div>
          `
        )
        .join('');
      return `${header}${listHtml}`;
    }

    if (state.profileSubTab === 'commandes') {
      const ordersHtml = state.orders
        .map(
          (o, idx) => `
            <div class="profile-order-card">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px;">
                <strong style="font-size:0.84rem;">#${o.id}</strong>
                <span class="order-status-pill ${o.statusType === 'pending' ? 'pending' : ''}">${o.status}</span>
              </div>
              <div style="font-size:0.75rem; color:var(--brown-muted); margin-bottom:6px;">${o.date} — ${o.summary}</div>
              <div style="display:flex; align-items:center; justify-content:space-between;">
                <strong style="font-family:var(--font-script); font-size:1.3rem; color:var(--brown-ink);">${formatPrice(o.total)}</strong>
                <button type="button" class="copy-mini-btn" data-reorder="${idx}">Commander à nouveau</button>
              </div>
            </div>
          `
        )
        .join('');
      return `${header}${ordersHtml}`;
    }

    // Mes Infos
    return `
      ${header}
      <form id="profile-info-form" style="display:flex; flex-direction:column; gap:8px;">
        <label style="font-size:0.74rem; font-weight:700; color:var(--brown-muted);">
          Nom complet
          <input type="text" name="name" value="${state.profile.name}" required style="width:100%; margin-top:3px; padding:8px 11px; border-radius:9px; border:1.5px solid rgba(133,68,18,0.2); background:#fff; font-family:inherit; font-size:0.83rem;">
        </label>
        <label style="font-size:0.74rem; font-weight:700; color:var(--brown-muted);">
          Adresse e-mail
          <input type="email" name="email" value="${state.profile.email}" required style="width:100%; margin-top:3px; padding:8px 11px; border-radius:9px; border:1.5px solid rgba(133,68,18,0.2); background:#fff; font-family:inherit; font-size:0.83rem;">
        </label>
        <label style="font-size:0.74rem; font-weight:700; color:var(--brown-muted);">
          Adresse de livraison enregistrée
          <input type="text" name="address" value="${state.profile.address}" required style="width:100%; margin-top:3px; padding:8px 11px; border-radius:9px; border:1.5px solid rgba(133,68,18,0.2); background:#fff; font-family:inherit; font-size:0.83rem;">
        </label>
        <button type="submit" class="btn-honey" style="margin-top:4px; padding:8px 16px; font-size:0.8rem;">Enregistrer mes informations</button>
      </form>
    `;
  }

  function bindProfilePanelEvents() {
    document.querySelectorAll('#dipper-popover-body [data-profile-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.profileSubTab = btn.dataset.profileSub;
        renderDipperPopover(3);
      });
    });

    document.querySelectorAll('#dipper-popover-body [data-prof-add]').forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.dataset.profAdd, '250g'));
    });

    document.querySelectorAll('#dipper-popover-body [data-prof-unfav]').forEach((btn) => {
      btn.addEventListener('click', () => toggleFavorite(btn.dataset.profUnfav));
    });

    document.querySelectorAll('#dipper-popover-body [data-reorder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const order = state.orders[Number(btn.dataset.reorder)];
        if (!order || !order.items) return;
        order.items.forEach((it) => {
          if (it.type === 'gift') addGiftToCart(it.id, true);
          else addToCart(it.id, it.weight || '250g', true);
        });
        showToast(`Articles de la commande #${order.id} ajoutés au panier !`);
        openDipperPanel(4);
      });
    });

    const form = document.getElementById('profile-info-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        state.profile.name = String(fd.get('name') || state.profile.name).trim();
        state.profile.email = String(fd.get('email') || state.profile.email).trim();
        state.profile.address = String(fd.get('address') || state.profile.address).trim();
        saveStorage('bizi_profile_v1', state.profile);
        showToast('Vos informations de profil ont été mises à jour.');
        renderDipperPopover(3);
      });
    }
  }

  // --- ANNEAU 4 : MON PANIER (Tout en haut à droite !) ---
  function buildCartPanel() {
    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

    const meterHtml = `
      <div style="padding:10px 12px; border-radius:10px; background:var(--cream-card); border:1px solid rgba(133,68,18,0.14); font-size:0.79rem; font-weight:600;">
        <div>${
          remaining === 0 && subtotal > 0
            ? '🎉 <strong>Livraison offerte</strong> débloquée !'
            : `Plus que <strong>${formatPrice(remaining)}</strong> pour la livraison offerte`
        }</div>
        <div class="shipping-bar-track">
          <div class="shipping-bar-fill" style="width:${pct}%;"></div>
        </div>
      </div>
    `;

    if (state.cart.length === 0) {
      return `
        ${meterHtml}
        <div style="text-align:center; padding:26px 10px 10px; color:var(--brown-muted);">
          <p style="margin:0 0 12px; font-weight:600; font-size:0.88rem;">Votre panier est encore vide.</p>
          <button type="button" class="btn-honey" id="popover-cart-browse" style="padding:8px 16px; font-size:0.8rem;">Découvrir nos miels</button>
        </div>
      `;
    }

    const itemsHtml = state.cart
      .map(
        (item) => `
          <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
              <h4>${item.name}</h4>
              <small>${item.variant}</small>
              <div class="qty-controls">
                <button type="button" class="qty-btn" data-qty-minus="${item.key}" aria-label="Retirer un">−</button>
                <strong style="font-size:0.84rem; min-width:18px; text-align:center;">${item.qty}</strong>
                <button type="button" class="qty-btn" data-qty-plus="${item.key}" aria-label="Ajouter un">+</button>
              </div>
            </div>
            <strong style="font-family:var(--font-script); font-size:1.3rem; color:var(--brown-ink);">
              ${formatPrice(item.price * item.qty)}
            </strong>
          </div>
        `
      )
      .join('');

    return `
      ${meterHtml}
      <div class="popover-cart-list">${itemsHtml}</div>
      <div class="popover-cart-foot">
        <div class="cart-total-row" style="margin-bottom:10px;">
          <span style="font-size:0.88rem;">Sous-total TTC</span>
          <span class="cart-total-price" style="font-size:1.65rem;">${formatPrice(subtotal)}</span>
        </div>
        <button type="button" class="btn-honey" id="popover-cart-checkout" style="width:100%; justify-content:center; padding:10px 16px; font-size:0.86rem;">
          Valider ma commande
        </button>
      </div>
    `;
  }

  function bindCartPanelEvents() {
    const browse = document.getElementById('popover-cart-browse');
    if (browse) {
      browse.addEventListener('click', () => {
        closeDipper(true);
        navigateTo('boutique');
      });
    }

    document.querySelectorAll('#dipper-popover-body [data-qty-minus]').forEach((b) =>
      b.addEventListener('click', () => changeCartQty(b.dataset.qtyMinus, -1))
    );
    document.querySelectorAll('#dipper-popover-body [data-qty-plus]').forEach((b) =>
      b.addEventListener('click', () => changeCartQty(b.dataset.qtyPlus, 1))
    );

    const checkout = document.getElementById('popover-cart-checkout');
    if (checkout) {
      checkout.addEventListener('click', () => {
        if (state.cart.length === 0) return;
        const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
        const summary = state.cart.map((i) => `${i.qty}× ${i.name}`).join(', ');
        const orderId = 'BZ-2026-' + String(Math.floor(500 + Math.random() * 499));
        const newOrder = {
          id: orderId,
          date: 'Aujourd’hui',
          status: 'En préparation',
          statusType: 'pending',
          summary,
          total,
          items: state.cart.map((c) => ({
            type: c.giftId ? 'gift' : 'honey',
            id: c.giftId || c.honeyId || 'lavande-fine',
            weight: c.weight || '250g'
          }))
        };
        state.orders.unshift(newOrder);
        state.profile.points += Math.round(total * 2);
        saveStorage('bizi_orders_v1', state.orders);
        saveStorage('bizi_profile_v1', state.profile);

        state.cart = [];
        saveStorage('bizi_cart_v1', state.cart);
        updateCartBadge(false);
        state.profileSubTab = 'commandes';
        openDipperPanel(3);
        showToast(`Commande #${orderId} validée ! Retrouvez-la dans votre Espace Profil 🍯`);
      });
    }
  }

  function initDipper() {
    const widget = document.getElementById('dipper-widget');
    const ringsContainer = document.getElementById('dipper-rings');
    const rings = document.querySelectorAll('.dipper-ring');
    const tabs = document.querySelectorAll('.dipper-tab-btn');
    const closeBtn = document.getElementById('dipper-close-btn');
    const popover = document.getElementById('dipper-popover');

    // Survol : agrandit uniquement l'anneau + affiche le nom (n'ouvre PAS la fenêtre)
    rings.forEach((ring) => {
      const ringNum = Number(ring.dataset.ring);
      ring.addEventListener('mouseenter', () => {
        state.hoveredDipperRing = ringNum;
        syncDipperVisuals();
      });
      ring.addEventListener('focus', () => {
        state.hoveredDipperRing = ringNum;
        syncDipperVisuals();
      });
      ring.addEventListener('blur', () => {
        if (state.hoveredDipperRing === ringNum) {
          state.hoveredDipperRing = null;
          syncDipperVisuals();
        }
      });
      // Clic : ouvre ou ferme la fenêtre correspondante
      ring.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.openDipperRing === ringNum) {
          closeDipper();
        } else {
          openDipperPanel(ringNum);
        }
      });
    });

    ringsContainer.addEventListener('mouseleave', () => {
      state.hoveredDipperRing = null;
      syncDipperVisuals();
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.stopPropagation();
        openDipperPanel(Number(tab.dataset.tab));
      });
    });

    // Empêche tout clic à l'intérieur du panneau (ex: sous-onglet FAQ) de refermer la fenêtre
    if (popover) {
      popover.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeDipper();
    });

    document.addEventListener('click', (e) => {
      if (state.openDipperRing && !widget.contains(e.target)) {
        closeDipper();
      }
    });
  }

  // ==========================================================================
  // 2. NAVIGATION & RENDU DES 5 PAGES BIZI
  // ==========================================================================
  function navigateTo(pageId, updateHash = true) {
    const validPages = ['boutique', 'histoire', 'ruchers', 'recettes', 'coffrets'];
    const target = validPages.includes(pageId) ? pageId : 'boutique';
    state.currentPage = target;

    if (updateHash && window.location.hash !== '#' + target) {
      history.replaceState(null, '', '#' + target);
    }

    document.querySelectorAll('.nav-link').forEach((btn) => {
      const active = btn.dataset.page === target;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });

    document.getElementById('sidebar-nav').classList.remove('is-open');

    const stage = document.getElementById('main-stage');
    if (target === 'boutique') stage.innerHTML = renderBoutiquePage();
    else if (target === 'histoire') stage.innerHTML = renderHistoirePage();
    else if (target === 'ruchers') stage.innerHTML = renderRuchersPage();
    else if (target === 'recettes') stage.innerHTML = renderRecettesPage();
    else if (target === 'coffrets') stage.innerHTML = renderCoffretsPage();

    bindStageEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- PAGE 1 : NOS MIELS ---
  function renderBoutiquePage() {
    const carouselSlides = DATA.honeys
      .map(
        (h) => `
          <article class="jar-slide">
            <div class="jar-circle-wrap">
              <button type="button" class="jar-circle-btn" data-open-honey="${h.id}" aria-label="Découvrir ${h.name}">
                <img src="${h.image}" alt="${h.name}" loading="lazy">
              </button>
              <span class="jar-badge-tag">${h.badge}</span>
              <button type="button" class="jar-quick-add" data-quick-add="${h.id}" title="Ajouter ${h.name} (250 g) au panier" aria-label="Ajouter ${h.name} au panier">+</button>
            </div>
            <div class="jar-meta-row">
              <div class="jar-meta-text">
                <h3 class="jar-name">${h.name}</h3>
                <p class="jar-note">${h.shortNote} • 250 g</p>
              </div>
              <span class="jar-price">${formatPrice(h.price250)}</span>
            </div>
          </article>
        `
      )
      .join('');

    const filteredHoneys =
      state.catalogFilter === 'tous'
        ? DATA.honeys
        : DATA.honeys.filter((h) => h.category === state.catalogFilter);

    const catalogCards = filteredHoneys
      .map(
        (h) => `
          <article class="product-card">
            <div class="product-card-img-wrap" data-open-honey="${h.id}">
              <img src="${h.image}" alt="${h.name}" loading="lazy">
              <span class="jar-badge-tag">${h.badge}</span>
              <button type="button" class="fav-heart-btn ${isFavorite(h.id) ? 'is-fav' : ''}" data-toggle-fav="${h.id}" aria-pressed="${isFavorite(h.id)}" title="${isFavorite(h.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${isFavorite(h.id) ? '♥' : '♡'}</button>
            </div>
            <div class="product-card-body">
              <div class="product-card-origin">${h.origin}</div>
              <h3 class="product-card-title" data-open-honey="${h.id}">${h.name}</h3>
              <p class="product-card-desc">${h.description}</p>
              <div class="intensity-bar">
                <span>Intensité</span>
                ${renderIntensityDots(h.intensity)}
              </div>
              <div class="product-card-foot">
                <div>
                  <span class="product-card-price">${formatPrice(h.price250)}</span>
                  <span class="product-card-weight">Pot 250 g • existe en 500 g</span>
                </div>
                <button type="button" class="btn-honey" data-quick-add="${h.id}" style="padding:8px 15px; font-size:0.82rem;">+ Panier</button>
              </div>
            </div>
          </article>
        `
      )
      .join('');

    const reviewsHtml = DATA.reviews
      .map(
        (r) => `
          <blockquote class="review-card" style="margin:0;">
            <div class="review-stars" aria-label="5 étoiles sur 5">★★★★★</div>
            <p class="review-text">« ${r.text} »</p>
            <footer class="review-author">${r.author}</footer>
          </blockquote>
        `
      )
      .join('');

    return `
      <div class="page-view">
        <section class="cream-hero-card" aria-label="Sélection de nos miels de récolte">
          <div class="card-heading-block">
            <h1 class="card-title-gold">Nos Miels de Récolte</h1>
            <p class="card-subtitle-brown">Récoltés à la main en Haute-Provence, extraits à froid à la miellerie</p>
          </div>

          <hr class="cream-divider">

          <div class="jar-carousel-section">
            <div class="jar-carousel-viewport" id="jar-carousel-viewport">
              <div class="jar-carousel-track">
                ${carouselSlides}
              </div>
            </div>

            <div class="carousel-controls">
              <button type="button" class="carousel-arrow-btn" id="carousel-prev" aria-label="Pots précédents">
                <svg viewBox="0 0 16 16"><polygon points="12,2 3,8 12,14"/></svg>
                <span>Précédent</span>
              </button>
              <div class="carousel-dots" aria-hidden="true">
                <span class="carousel-dot is-active" data-dot="0"></span>
                <span class="carousel-dot" data-dot="1"></span>
                <span class="carousel-dot" data-dot="2"></span>
              </div>
              <button type="button" class="carousel-arrow-btn" id="carousel-next" aria-label="Pots suivants">
                <span>Suivant</span>
                <svg viewBox="0 0 16 16"><polygon points="4,2 13,8 4,14"/></svg>
              </button>
            </div>
          </div>

          <hr class="cream-divider">
        </section>

        <!-- Ligne bouclée brune fidèle à Vue finale.pdf (sans abeille qui bouge) -->
        <div class="bee-flight-divider" aria-hidden="true">
          <svg class="bee-trail-svg" viewBox="0 0 470 86" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 62 C42 68, 62 28, 50 22 C38 16, 34 56, 68 62 C102 68, 122 26, 110 20 C98 14, 96 58, 134 62 C172 66, 192 20, 178 16 C164 12, 162 60, 204 62 C246 64, 278 10, 260 6 C242 2, 240 64, 288 62 C336 60, 362 22, 346 18 C330 14, 330 62, 378 62 C416 62, 438 42, 458 34"
              stroke="#7B3B0E"
              stroke-width="2.4"
              stroke-linecap="round"
              fill="none"
            />
          </svg>
        </div>

        <section class="editorial-banner-wrap">
          <img class="editorial-banner-img" src="./assets/images/banner-miel.jpg" alt="Pot de miel artisanal BIZI doré à la lumière du matin">
          <div class="editorial-banner-overlay">
            <span class="editorial-kicker">✦ Récolte 2026 • Apiculteur Récoltant</span>
            <h2>Un miel vivant, jamais chauffé, exactement tel que la ruche nous l’offre.</h2>
            <p>De la floraison des lavandes de Valensole aux châtaigneraies du Luberon, chaque pot BIZI porte la signature unique d’un terroir et d’une saison.</p>
            <div style="display:flex; gap:12px; flex-wrap:wrap;">
              <button type="button" class="btn-honey" data-scroll-to="catalogue-complet">Explorer toute la boutique</button>
              <button type="button" class="btn-outline-brown" data-nav="histoire" style="border-color:#ffe082; color:#fff8e6;">Découvrir notre histoire</button>
            </div>
          </div>
        </section>

        <section class="content-band">
          <div class="pillars-grid">
            <div class="pillar-card">
              <div class="pillar-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7"/><circle cx="12" cy="12" r="3"/></svg>
              </div>
              <h3>Extraction à froid</h3>
              <p>Nos miels sont désoperculés au couteau et centrifugés à température ambiante pour conserver enzymes, pollens et parfums bruts.</p>
            </div>
            <div class="pillar-card">
              <div class="pillar-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <h3>100 % Origine Provence</h3>
              <p>Aucun mélange ni importation : chaque lot est tracé au rucher près et analysé pour garantir sa pureté botanique.</p>
            </div>
            <div class="pillar-card">
              <div class="pillar-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>
              </div>
              <h3>Abeilles respectées</h3>
              <p>Nous laissons toujours une généreuse part de miel dans chaque ruche pour l’hiver et plantons des prairies fleuries locales.</p>
            </div>
          </div>
        </section>

        <section class="content-band" id="catalogue-complet">
          <div class="section-header">
            <div>
              <h2>Toute la Collection BIZI</h2>
              <p>Cliquez sur un pot pour lire ses notes de dégustation ou enregistrez vos favoris ♡ dans votre Profil.</p>
            </div>
            <div class="filter-pills" role="group" aria-label="Filtrer par profil aromatique">
              <button type="button" class="filter-pill ${state.catalogFilter === 'tous' ? 'is-active' : ''}" data-filter="tous">Tous (6)</button>
              <button type="button" class="filter-pill ${state.catalogFilter === 'doux' ? 'is-active' : ''}" data-filter="doux">Doux & Floraux</button>
              <button type="button" class="filter-pill ${state.catalogFilter === 'aromatique' ? 'is-active' : ''}" data-filter="aromatique">Aromatiques</button>
              <button type="button" class="filter-pill ${state.catalogFilter === 'corse' ? 'is-active' : ''}" data-filter="corse">Corsés</button>
            </div>
          </div>
          <div class="catalog-grid">${catalogCards}</div>
        </section>

        <section class="content-band">
          <div class="section-header">
            <div>
              <h2>Ce que disent nos gourmands</h2>
              <p>Note moyenne 4,9 / 5 basée sur plus de 420 commandes à la miellerie.</p>
            </div>
            <button type="button" class="btn-outline-brown" data-nav="coffrets">Découvrir nos coffrets →</button>
          </div>
          <div class="reviews-grid">${reviewsHtml}</div>
        </section>

        <section class="newsletter-band">
          <div class="newsletter-copy">
            <h3>Rejoignez le Journal de la Ruche</h3>
            <p>Soyez prévenu(e) en avant-première des nouvelles récoltes saisonnières et recevez -10 % sur votre première commande.</p>
          </div>
          <form class="newsletter-form" id="newsletter-form">
            <input type="email" class="newsletter-input" required placeholder="votre.email@exemple.fr" aria-label="Votre adresse e-mail">
            <button type="submit" class="btn-honey">Je m’inscris</button>
          </form>
        </section>
      </div>
    `;
  }

  // --- PAGE 2 : NOTRE HISTOIRE ---
  function renderHistoirePage() {
    const timelineHtml = DATA.timeline
      .map(
        (t) => `
          <div class="timeline-step">
            <div class="timeline-year">${t.year}</div>
            <h4>${t.title}</h4>
            <p>${t.text}</p>
          </div>
        `
      )
      .join('');

    return `
      <div class="page-view">
        <section class="cream-hero-card">
          <div class="card-heading-block">
            <h1 class="card-title-gold">Notre Histoire</h1>
            <p class="card-subtitle-brown">Trois générations d’apiculteurs amoureux de la Haute-Provence</p>
          </div>
          <hr class="cream-divider" style="margin-bottom:28px;">

          <div class="story-hero">
            <div>
              <h2 style="font-family:var(--font-display); margin:0 0 12px; font-size:1.55rem; color:var(--brown-deep);">
                Pourquoi « BIZI » ?
              </h2>
              <p style="line-height:1.7; color:var(--brown-muted); margin:0 0 14px;">
                Chez nous, <strong>BIZI</strong> évoque à la fois le joyeux bourdonnement qui anime nos ruchers au lever du soleil et le mot <em>bizi</em>, qui signifie <strong>« la vie »</strong>. Car sans les abeilles, il n’y a ni fleurs, ni vergers, ni saisons gourmandes.
              </p>
              <p style="line-height:1.7; color:var(--brown-muted); margin:0 0 18px;">
                Tout a commencé en 1984 avec douze ruches construites par notre grand-père Henri sur les hauteurs de Valensole. Aujourd’hui, Clara et Thomas perpétuent ce geste patient : transhumer nos 180 colonies au rythme des floraisons naturelles, sans jamais forcer la nature.
              </p>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" class="btn-honey" data-nav="boutique">Goûter nos récoltes</button>
                <button type="button" class="btn-outline-brown" data-open-dipper="1">Localiser la miellerie</button>
              </div>
            </div>

            <div class="story-photo-frame">
              <img src="./assets/images/ruchers-provence.jpg" alt="Ruchers BIZI dans les champs de lavande en Haute-Provence">
              <div class="bee-seal-badge" title="Sceau artisanal BIZI">
                <div style="width:42px; height:42px;">${BEE_SEAL_SVG}</div>
                <span>Apiculteur Récoltant</span>
              </div>
            </div>
          </div>

          <div class="timeline-grid">${timelineHtml}</div>
        </section>
      </div>
    `;
  }

  // --- PAGE 3 : NOS RUCHERS ---
  function renderRuchersPage() {
    const cards = DATA.apiarySpots
      .map(
        (s) => `
          <article class="apiary-card">
            <span class="apiary-tag">${s.tag}</span>
            <h3>${s.name}</h3>
            <p>${s.info}</p>
            <div class="apiary-stats">
              <span>📍 ${s.address}</span>
              <span>⛰️ ${s.altitude}</span>
              <span>🍯 ${s.honeys}</span>
            </div>
          </article>
        `
      )
      .join('');

    return `
      <div class="page-view">
        <section class="cream-hero-card">
          <div class="card-heading-block">
            <h1 class="card-title-gold">Nos Ruchers & Terroirs</h1>
            <p class="card-subtitle-brown">Quatre écrins sauvages au fil des saisons provençales</p>
          </div>
          <hr class="cream-divider" style="margin-bottom:26px;">

          <div class="apiary-grid">${cards}</div>

          <div class="sponsor-box">
            <div style="display:flex; align-items:center; gap:16px; max-width:560px;">
              <div style="width:62px; height:62px; flex-shrink:0;">${BEE_SEAL_SVG}</div>
              <div>
                <h3 style="margin:0 0 4px; font-family:var(--font-display); font-size:1.28rem;">Parrainez une Ruche BIZI</h3>
                <p style="margin:0; font-size:0.86rem; line-height:1.5; color:var(--brown-muted);">
                  Soutenez 40 000 abeilles pendant un an : votre nom gravé sur la ruche, 4 nouvelles illustrées par saison et <strong>6 pots personnalisés</strong> issus de votre ruche.
                </p>
              </div>
            </div>
            <button type="button" class="btn-honey" id="sponsor-hive-btn">Parrainer (89 € / an)</button>
          </div>
        </section>
      </div>
    `;
  }

  // --- PAGE 4 : RECETTES & BIENFAITS ---
  function renderRecettesPage() {
    const cards = DATA.recipes
      .map(
        (r, i) => `
          <article class="recipe-card">
            <div class="recipe-meta">
              <span>⏱ ${r.time}</span>
              <span>•</span>
              <span>${r.level}</span>
              <span>•</span>
              <span>Avec : ${r.honeyName}</span>
            </div>
            <h3>${r.title}</h3>
            <p>${r.summary}</p>
            <div class="recipe-details" id="recipe-details-${i}" style="display:${i < 2 ? 'block' : 'none'};">
              <strong>Ingrédients :</strong>
              <ul>${r.ingredients.map((ing) => `<li>${ing}</li>`).join('')}</ul>
              <strong>Préparation :</strong>
              <p style="margin-top:4px;">${r.steps}</p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:auto; padding-top:6px;">
              <button type="button" class="btn-outline-brown" data-toggle-recipe="${i}" style="padding:7px 14px; font-size:0.8rem;">
                ${i < 2 ? 'Masquer la recette' : 'Voir la recette'}
              </button>
              <button type="button" class="btn-honey" data-open-honey="${r.honeyId}" style="padding:7px 14px; font-size:0.8rem;">
                Voir ce miel
              </button>
            </div>
          </article>
        `
      )
      .join('');

    return `
      <div class="page-view">
        <section class="cream-hero-card">
          <div class="card-heading-block">
            <h1 class="card-title-gold">Recettes & Bienfaits</h1>
            <p class="card-subtitle-brown">Idées gourmandes et rituels naturels au miel brut BIZI</p>
          </div>
          <hr class="cream-divider" style="margin-bottom:26px;">
          <div class="recipes-grid">${cards}</div>
        </section>
      </div>
    `;
  }

  // --- PAGE 5 : COFFRETS & CADEAUX ---
  function renderCoffretsPage() {
    const featured = DATA.gifts[0];
    const gridHtml = DATA.gifts
      .map(
        (g) => `
          <article class="gift-card">
            <div>
              <span class="apiary-tag">${g.badge}</span>
              <h3 style="margin:4px 0 6px; font-family:var(--font-display); font-size:1.15rem;">${g.name}</h3>
              <p style="margin:0 0 8px; font-size:0.84rem; font-weight:600; color:var(--brown-ink);">${g.subtitle}</p>
              <p style="margin:0; font-size:0.83rem; line-height:1.5; color:var(--brown-muted);">${g.contents}</p>
            </div>
            <div class="product-card-foot">
              <span class="product-card-price">${formatPrice(g.price)}</span>
              <button type="button" class="btn-honey" data-add-gift="${g.id}" style="padding:8px 15px; font-size:0.82rem;">+ Offrir</button>
            </div>
          </article>
        `
      )
      .join('');

    return `
      <div class="page-view">
        <section class="cream-hero-card">
          <div class="card-heading-block">
            <h1 class="card-title-gold">Coffrets & Cadeaux</h1>
            <p class="card-subtitle-brown">Offrez un rayon de soleil provençal dans un écrin en bois naturel</p>
          </div>
          <hr class="cream-divider" style="margin-bottom:26px;">

          <div class="gift-hero-card">
            <img src="${featured.image}" alt="${featured.name}">
            <div class="gift-hero-body">
              <span class="apiary-tag">${featured.badge}</span>
              <h2 style="margin:6px 0 8px; font-family:var(--font-display); font-size:1.55rem;">${featured.name}</h2>
              <p style="margin:0 0 10px; font-weight:700; color:var(--brown-ink);">${featured.subtitle}</p>
              <p style="margin:0 0 18px; font-size:0.9rem; line-height:1.6; color:var(--brown-muted);">${featured.contents}</p>
              <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
                <span class="product-card-price" style="font-size:2rem;">${formatPrice(featured.price)}</span>
                <button type="button" class="btn-honey" data-add-gift="${featured.id}">+ Ajouter ce coffret</button>
              </div>
            </div>
          </div>

          <div class="gift-grid">${gridHtml}</div>

          <div class="sponsor-box" style="margin-top:24px;">
            <div>
              <h3 style="margin:0 0 4px; font-family:var(--font-display); font-size:1.22rem;">Mariages, Baptêmes & Cadeaux d’Entreprise</h3>
              <p style="margin:0; font-size:0.86rem; color:var(--brown-muted);">
                Mini-pots de 60 g ou 125 g avec étiquettes personnalisées à vos prénoms ou logo. Devis sur mesure dès 30 pots.
              </p>
            </div>
            <button type="button" class="btn-outline-brown" data-open-dipper="2">Demander un devis</button>
          </div>
        </section>
      </div>
    `;
  }

  // --- Événements dynamiques de la scène centrale ---
  function bindStageEvents() {
    document.querySelectorAll('#main-stage [data-open-honey]').forEach((el) => {
      el.addEventListener('click', () => openProductModal(el.dataset.openHoney));
    });

    document.querySelectorAll('#main-stage [data-toggle-fav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(btn.dataset.toggleFav);
      });
    });

    document.querySelectorAll('#main-stage [data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(btn.dataset.quickAdd, '250g');
        if (btn.classList.contains('jar-quick-add')) {
          btn.classList.add('added');
          btn.textContent = '✓';
          setTimeout(() => {
            btn.classList.remove('added');
            btn.textContent = '+';
          }, 950);
        }
      });
    });

    document.querySelectorAll('#main-stage [data-add-gift]').forEach((btn) => {
      btn.addEventListener('click', () => addGiftToCart(btn.dataset.addGift));
    });

    const sponsorBtn = document.getElementById('sponsor-hive-btn');
    if (sponsorBtn) {
      sponsorBtn.addEventListener('click', () => {
        addCustomItemToCart({
          key: 'parrainage-ruche',
          name: 'Parrainage d’une Ruche BIZI',
          variant: '1 an • 6 pots personnalisés inclus',
          price: 89.0,
          image: './assets/images/ruchers-provence.jpg'
        });
      });
    }

    document.querySelectorAll('#main-stage [data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
    });

    document.querySelectorAll('#main-stage [data-open-dipper]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        openDipperPanel(Number(btn.dataset.openDipper));
      });
    });

    document.querySelectorAll('#main-stage [data-scroll-to]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.scrollTo);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    document.querySelectorAll('#main-stage [data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.catalogFilter = btn.dataset.filter;
        const scrollY = window.scrollY;
        document.getElementById('main-stage').innerHTML = renderBoutiquePage();
        bindStageEvents();
        window.scrollTo({ top: scrollY });
      });
    });

    document.querySelectorAll('#main-stage [data-toggle-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const box = document.getElementById('recipe-details-' + btn.dataset.toggleRecipe);
        const visible = box.style.display !== 'none';
        box.style.display = visible ? 'none' : 'block';
        btn.textContent = visible ? 'Voir la recette' : 'Masquer la recette';
      });
    });

    const viewport = document.getElementById('jar-carousel-viewport');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dots = document.querySelectorAll('.carousel-dot');

    if (viewport && prevBtn && nextBtn) {
      const step = 272;
      prevBtn.addEventListener('click', () => viewport.scrollBy({ left: -step, behavior: 'smooth' }));
      nextBtn.addEventListener('click', () => viewport.scrollBy({ left: step, behavior: 'smooth' }));
      viewport.addEventListener('scroll', () => {
        const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
        const ratio = viewport.scrollLeft / maxScroll;
        const activeIdx = ratio < 0.33 ? 0 : ratio < 0.72 ? 1 : 2;
        dots.forEach((d, idx) => d.classList.toggle('is-active', idx === activeIdx));
      });
    }

    const nlForm = document.getElementById('newsletter-form');
    if (nlForm) {
      nlForm.addEventListener('submit', (e) => {
        e.preventDefault();
        nlForm.reset();
        showToast('Bienvenue dans la Ruche BIZI ! Code -10 % : BIENVENUEBIZI');
      });
    }
  }

  // ==========================================================================
  // 3. MODALE DÉTAIL PRODUIT
  // ==========================================================================
  function openProductModal(honeyId) {
    const honey = DATA.honeys.find((h) => h.id === honeyId);
    if (!honey) return;
    state.modalHoneyId = honeyId;
    state.modalWeight = '250g';
    renderProductModal();
    document.getElementById('backdrop').classList.add('is-open');
    document.getElementById('product-modal').classList.add('is-open');
  }

  function renderProductModal() {
    const honey = DATA.honeys.find((h) => h.id === state.modalHoneyId);
    if (!honey) return;
    const price = state.modalWeight === '500g' ? honey.price500 : honey.price250;
    const fav = isFavorite(honey.id);
    const modal = document.getElementById('product-modal');

    modal.innerHTML = `
      <div class="modal-grid">
        <div class="modal-photo">
          <img src="${honey.image}" alt="${honey.name}">
          <span class="jar-badge-tag" style="top:14px; left:14px;">${honey.badge}</span>
          <button type="button" class="fav-heart-btn ${fav ? 'is-fav' : ''}" data-toggle-fav="${honey.id}" aria-pressed="${fav}" title="${fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${fav ? '♥' : '♡'}</button>
        </div>
        <div class="modal-body">
          <button type="button" class="modal-close-btn" id="modal-close-btn" aria-label="Fermer">×</button>
          <div class="product-card-origin">${honey.origin} • ${honey.harvest}</div>
          <h2 style="margin:6px 0 8px; font-family:var(--font-display); font-size:1.6rem;">${honey.name}</h2>
          <p style="margin:0 0 12px; font-size:0.9rem; line-height:1.6; color:var(--brown-muted);">${honey.description}</p>

          <div class="tasting-pills">
            ${honey.tastingNotes.map((n) => `<span class="tasting-pill">✦ ${n}</span>`).join('')}
            <span class="tasting-pill">Texture : ${honey.texture}</span>
          </div>

          <div class="intensity-bar" style="margin-top:10px;">
            <span>Intensité aromatique :</span>
            ${renderIntensityDots(honey.intensity)}
          </div>

          <p style="margin:8px 0 0; font-size:0.83rem; color:var(--brown-ink);">
            <strong>Accords conseillés :</strong> ${honey.pairings}
          </p>

          <div class="weight-selector">
            <button type="button" class="weight-btn ${state.modalWeight === '250g' ? 'is-active' : ''}" data-weight="250g">
              Pot 250 g — ${formatPrice(honey.price250)}
            </button>
            <button type="button" class="weight-btn ${state.modalWeight === '500g' ? 'is-active' : ''}" data-weight="500g">
              Pot 500 g — ${formatPrice(honey.price500)}
            </button>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:14px;">
            <span class="product-card-price" style="font-size:2.1rem;">${formatPrice(price)}</span>
            <button type="button" class="btn-honey" id="modal-add-cart">+ Ajouter au panier</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', closeModals);
    modal.querySelector('[data-toggle-fav]').addEventListener('click', () => {
      toggleFavorite(honey.id);
      renderProductModal();
    });
    modal.querySelectorAll('[data-weight]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modalWeight = btn.dataset.weight;
        renderProductModal();
      });
    });
    document.getElementById('modal-add-cart').addEventListener('click', () => {
      addToCart(honey.id, state.modalWeight);
      closeModals();
    });
  }

  // ==========================================================================
  // 4. PANIER (Synchronisé avec l'anneau 4 de la cuillère)
  // ==========================================================================
  function addToCart(honeyId, weight = '250g', silent = false) {
    const honey = DATA.honeys.find((h) => h.id === honeyId);
    if (!honey) return;
    const price = weight === '500g' ? honey.price500 : honey.price250;
    addCustomItemToCart(
      {
        key: `${honey.id}-${weight}`,
        honeyId: honey.id,
        weight,
        name: honey.name,
        variant: `Pot en verre ${weight}`,
        price,
        image: honey.image
      },
      silent
    );
  }

  function addGiftToCart(giftId, silent = false) {
    const gift = DATA.gifts.find((g) => g.id === giftId);
    if (!gift) return;
    addCustomItemToCart(
      {
        key: gift.id,
        giftId: gift.id,
        name: gift.name,
        variant: gift.subtitle,
        price: gift.price,
        image: gift.image
      },
      silent
    );
  }

  function addCustomItemToCart(item, silent = false) {
    const existing = state.cart.find((c) => c.key === item.key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ ...item, qty: 1 });
    }
    saveStorage('bizi_cart_v1', state.cart);
    updateCartBadge(true);
    if (state.openDipperRing === 4) {
      renderDipperPopover(4);
    }
    if (!silent) {
      showToast(`${item.name} ajouté au panier !`);
    }
  }

  function changeCartQty(key, delta) {
    const idx = state.cart.findIndex((c) => c.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveStorage('bizi_cart_v1', state.cart);
    updateCartBadge(false);
    if (state.openDipperRing === 4) {
      renderDipperPopover(4);
    }
  }

  function updateCartBadge(bump = false) {
    const totalCount = state.cart.reduce((sum, i) => sum + i.qty, 0);
    const badge = document.getElementById('cart-count-badge');
    if (!badge) return;
    badge.textContent = String(totalCount);
    badge.hidden = totalCount === 0;
    if (bump && totalCount > 0) {
      badge.classList.add('bump');
      setTimeout(() => badge.classList.remove('bump'), 320);
    }
  }

  function closeModals() {
    document.getElementById('backdrop').classList.remove('is-open');
    document.getElementById('product-modal').classList.remove('is-open');
    document.getElementById('sidebar-nav').classList.remove('is-open');
  }

  // ==========================================================================
  // 5. INITIALISATION GLOBALE
  // ==========================================================================
  function init() {
    document.querySelectorAll('.nav-link').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.page));
    });
    document.getElementById('partial-logo-home').addEventListener('click', () => navigateTo('boutique'));
    document.getElementById('full-logo-home').addEventListener('click', () => navigateTo('boutique'));

    const visitBtn = document.getElementById('tagline-visit-btn');
    if (visitBtn) {
      visitBtn.addEventListener('click', () => navigateTo('coffrets'));
    }

    const mobileBtn = document.getElementById('mobile-menu-btn');
    mobileBtn.addEventListener('click', () => {
      const nav = document.getElementById('sidebar-nav');
      const isOpen = nav.classList.toggle('is-open');
      document.getElementById('backdrop').classList.toggle('is-open', isOpen);
    });

    document.getElementById('backdrop').addEventListener('click', closeModals);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModals();
        closeDipper(true);
      }
    });

    initDipper();

    const initialHash = window.location.hash.replace('#', '');
    navigateTo(initialHash || 'boutique', false);
    updateCartBadge(false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
