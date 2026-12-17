// ============================================================================
// GATEKEEPER OF IRONKEEP — Swiper 11.1.14 3D Coverflow Visitor Dossier
// Showcases all 18 unique medieval pixel-art visitors in an interactive 3D
// Coverflow carousel that updates LIVE with APPROVED / DENIED / CAPTURED stamps!
// ============================================================================

window.Gatekeeper = window.Gatekeeper || {};

(function (GK) {
  class VisitorDossier {
    constructor() {
      this.allVisitors = [];
      this.verdicts = {}; // { [id]: { choice, isCorrect } }
      this.activeFilter = 'all';
      this.mainSwiper = null;
      this.victorySwiper = null;
    }

    init() {
      this._collectVisitors();
      this._bindControls();
      this.renderMain();
    }

    _collectVisitors() {
      this.allVisitors = [];
      (GK.DAYS || []).forEach((d) => {
        (d.visitors || []).forEach((v) => {
          this.allVisitors.push(Object.assign({}, v, { day: d.day }));
        });
      });
    }

    _bindControls() {
      const filterBar = document.getElementById('dossier-filter-bar');
      if (filterBar) {
        filterBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.chart-tab');
          if (!btn) return;
          const next = btn.dataset.filter;
          if (!next || next === this.activeFilter) return;
          this.activeFilter = next;
          filterBar.querySelectorAll('.chart-tab').forEach((b) => b.classList.toggle('active', b === btn));
          if (GK.Audio) GK.Audio.playParchment();
          this.renderMain();
        });
      }

      const demoBtn = document.getElementById('btn-demo-stamps');
      if (demoBtn) {
        demoBtn.addEventListener('click', () => {
          this.allVisitors.forEach((v) => {
            this.verdicts[v.id] = { choice: v.expected, isCorrect: true };
          });
          if (GK.Audio) GK.Audio.playStamp('approve');
          this.renderMain();
        });
      }
    }

    resetRun() {
      this.verdicts = {};
      this.renderMain();
    }

    recordVerdict(visitorId, choice, isCorrect) {
      if (!visitorId) return;
      this.verdicts[visitorId] = { choice, isCorrect };
      this.renderMain();
    }

    _stampMeta(v) {
      const rec = this.verdicts[v.id];
      if (!rec) return { cls: 'unseen', text: 'UNSEEN' };
      if (!rec.isCorrect) return { cls: 'wrong', text: 'WRONG CALL' };
      if (rec.choice === 'approve') return { cls: 'approve', text: 'APPROVED' };
      if (rec.choice === 'deny') return { cls: 'deny', text: 'DENIED' };
      return { cls: 'dungeon', text: 'CAPTURED' };
    }

    _buildSlideHTML(v, compact) {
      const stamp = this._stampMeta(v);
      const portraitHtml = GK.renderPortrait ? GK.renderPortrait(v.portrait) : '';
      const sizedPortrait = compact
        ? portraitHtml.replace('width="212" height="232"', 'width="106" height="116"')
        : portraitHtml.replace('width="212" height="232"', 'width="136" height="148"');

      if (compact) {
        return `
          <div class="swiper-slide">
            <article class="dossier-card compact-dossier-card">
              <div class="dossier-card-top">
                <span class="dossier-day">DAY ${v.day}</span>
                <span class="dossier-stamp ${stamp.cls}">${stamp.text}</span>
              </div>
              <div class="dossier-portrait compact-port">${sizedPortrait}</div>
              <h4 class="dossier-name">${v.name}</h4>
              <div class="dossier-meta">${v.role} • ${v.origin}</div>
            </article>
          </div>
        `;
      }

      return `
        <div class="swiper-slide">
          <article class="dossier-card">
            <div class="dossier-card-top">
              <span class="dossier-day">DAY ${v.day}</span>
              <span class="dossier-stamp ${stamp.cls}">${stamp.text}</span>
            </div>
            <div class="dossier-portrait">${sizedPortrait}</div>
            <h4 class="dossier-name">${v.name}</h4>
            <div class="dossier-role">${v.role}</div>
            <div class="dossier-details">
              <div><span>FROM</span><strong>${v.origin}</strong></div>
              <div><span>PASS</span><strong>${v.expiry}</strong></div>
              <div><span>CARGO</span><strong>${v.cargo}</strong></div>
            </div>
            <p class="dossier-quote">“${v.greeting}”</p>
          </article>
        </div>
      `;
    }

    _filteredVisitors() {
      if (this.activeFilter === 'day1') return this.allVisitors.filter((v) => v.day === 1);
      if (this.activeFilter === 'day2') return this.allVisitors.filter((v) => v.day === 2);
      if (this.activeFilter === 'day3') return this.allVisitors.filter((v) => v.day === 3);
      return this.allVisitors;
    }

    renderMain() {
      const wrapper = document.getElementById('dossier-swiper-wrapper');
      const container = document.getElementById('dossier-swiper');
      if (!wrapper || !container) return;

      const list = this._filteredVisitors();
      const prevIdx = this.mainSwiper ? Math.min(this.mainSwiper.activeIndex || 0, Math.max(0, list.length - 1)) : 0;

      if (this.mainSwiper) {
        this.mainSwiper.destroy(true, true);
        this.mainSwiper = null;
      }

      wrapper.innerHTML = list.map((v) => this._buildSlideHTML(v, false)).join('');

      if (typeof window.Swiper === 'undefined') return;
      this.mainSwiper = new Swiper('#dossier-swiper', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        initialSlide: prevIdx,
        coverflowEffect: {
          rotate: 22,
          stretch: 0,
          depth: 150,
          modifier: 1.15,
          slideShadows: true
        },
        pagination: {
          el: '#dossier-pagination',
          clickable: true
        },
        navigation: {
          nextEl: '#dossier-next',
          prevEl: '#dossier-prev'
        }
      });
    }

    renderVictory(decisionCounts) {
      const wrapper = document.getElementById('victory-swiper-wrapper');
      const pills = document.getElementById('victory-verdict-pills');
      if (pills && decisionCounts) {
        pills.innerHTML = `
          <span class="v-pill approve">✓ ${decisionCounts.approved || 0}</span>
          <span class="v-pill deny">✕ ${decisionCounts.denied || 0}</span>
          <span class="v-pill dungeon">⛓ ${decisionCounts.dungeon || 0}</span>
          <span class="v-pill wrong">⚠ ${decisionCounts.mistakes || 0}</span>
        `;
      }
      if (!wrapper) return;

      if (this.victorySwiper) {
        this.victorySwiper.destroy(true, true);
        this.victorySwiper = null;
      }

      // Put captured spies first so the player swipes through their best catches immediately!
      const ordered = this.allVisitors.slice().sort((a, b) => {
        const ra = this.verdicts[a.id];
        const rb = this.verdicts[b.id];
        const sa = (ra && ra.choice === 'dungeon') ? 0 : 1;
        const sb = (rb && rb.choice === 'dungeon') ? 0 : 1;
        return sa - sb;
      });

      wrapper.innerHTML = ordered.map((v) => this._buildSlideHTML(v, true)).join('');

      if (typeof window.Swiper === 'undefined') return;
      this.victorySwiper = new Swiper('#victory-swiper', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        coverflowEffect: {
          rotate: 20,
          stretch: 0,
          depth: 100,
          modifier: 1,
          slideShadows: false
        },
        navigation: {
          nextEl: '#win-swiper-next',
          prevEl: '#win-swiper-prev'
        }
      });
    }
  }

  GK.Dossier = new VisitorDossier();
})(window.Gatekeeper);
