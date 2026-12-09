/* ==========================================================================
   1:1 REPLICA SPA ROUTER & VIEW ENGINE — "NGHỀ XƯA NÉT MỚI" STYLE
   Theme: Di Sản Văn Hóa Dân Tộc S'tiêng — Sóc Bom Bo, Thành phố Đồng Nai
   Routes:
     #home
     #villages                (Câu Chuyện — /villages collage + stats + 6 heritage cards)
     #villages/gia-gao        (Detail page — split hero + stacked red 3D card)
     #villages/ruou-can
     #villages/cong-chieng
     #villages/nha-dai        (Nhà dài S'tiêng — ground-level, no stilts 3D diorama)
     #villages/dan-gui        (Nghề đan gùi S'tiêng — fresh lồ ô basketry 3D diorama)
     #villages/det-tho-cam    (Nghề dệt thổ cẩm S'tiêng — backstrap loom 3D diorama)
     #nhap-vai                (Sóc Bom Bo — Nhịp Làng 3D: real-time 3D cultural RPG)
     #gioi-thieu              (Về chúng tôi — crimson hero + 5-strip + 5 core values)
     #bai-viet                (Tư liệu văn hóa — filterable stories + modal)
   Zero commerce, zero login, purely non-commercial cultural showcase.
   ========================================================================== */

(function () {
  const appMain = document.getElementById('appMain');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const storyModal = document.getElementById('storyModal');
  const storyModalBody = document.getElementById('storyModalBody');
  const storyModalClose = document.getElementById('storyModalClose');
  const dioramaModal = document.getElementById('dioramaModal');
  const dioramaModalClose = document.getElementById('dioramaModalClose');
  const modal3DTitle = document.getElementById('modal3DTitle');
  const modal3DCanvas = document.getElementById('modal3DCanvas');
  const curtainIntro = document.getElementById('curtainIntro');

  let activeDiorama = null;
  let modalDiorama = null;
  let activeRPG = null;
  let activeStoryCat = 'all';
  let activeVideoCat = 'all';
  let activeVaultVideoId = 'kv-gia-gao';
  let activeMuseumCat = 'all';
  let museumSearch = '';
  let revealObserver = null;

  const DATA = window.BOMBO_DATA;
  const AUDIO = window.BOMBO_AUDIO;

  // =========================================================================
  // 1:1 OPENING CURTAIN ANIMATION (00:00–00:04 Video Intro)
  // =========================================================================
  if (curtainIntro) {
    setTimeout(() => {
      curtainIntro.classList.add('is-opening');
    }, 520);
    setTimeout(() => {
      curtainIntro.classList.add('is-done');
    }, 1520);
  }

  function getHeritageList() {
    return [
      DATA.heritages['gia-gao'],
      DATA.heritages['ruou-can'],
      DATA.heritages['cong-chieng'],
      DATA.heritages['nha-dai'],
      DATA.heritages['dan-gui'],
      DATA.heritages['det-tho-cam']
    ];
  }

  function cleanupView() {
    if (activeDiorama) {
      activeDiorama.destroy();
      activeDiorama = null;
    }
    if (activeRPG) {
      activeRPG.destroy();
      activeRPG = null;
    }
    if (AUDIO) AUDIO.stopAllSequences();
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
  }

  function setupScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    els.forEach((el) => revealObserver.observe(el));
  }

  function updateNavState(navKey) {
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-nav') === navKey);
    });
  }

  function closeMobileDrawer() {
    mobileDrawer.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function iconSvg(kind) {
    const map = {
      shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      flame: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2c.5 4.5-3 6.5-3 10.5a4.5 4.5 0 0 0 9 0c0-3-2-5.5-3-7.5-.5 2-1.5 3-3 3 1-2 1-4 0-6z"/></svg>',
      book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
      users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      leaf: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>'
    };
    return map[kind] || map.shield;
  }

  // =========================================================================
  // PAGE 1: TRANG CHỦ (#home) — 1:1 Replica of t_05.5, t_06.2, t_07.0, t_08.2
  // =========================================================================
  function renderHome() {
    const giaGao = DATA.heritages['gia-gao'];
    const ruouCan = DATA.heritages['ruou-can'];
    const congChieng = DATA.heritages['cong-chieng'];
    const nhaDai = DATA.heritages['nha-dai'];
    const danGui = DATA.heritages['dan-gui'];
    const detThoCam = DATA.heritages['det-tho-cam'];
    const pat = DATA.patrioticHighlight;
    const featuredStories = DATA.stories.slice(0, 3);

    appMain.innerHTML = `
      <div class="view-enter">
        <!-- FULL UNCROPPED PANORAMIC ARTWORK HERO + HERITAGE BAR -->
        <section class="hero-v1">
          <div class="hero-artwork-wrap">
            <img src="public/images/hero-artwork.jpg" alt="Nghề Xưa Nét Mới — Minh họa văn hóa dân tộc S'tiêng Sóc Bom Bo: Giã gạo chày tay, Rượu cần và Cồng chiêng" class="hero-v1-bg" />
          </div>
          <div class="hero-wave-trim" aria-hidden="true"></div>
          <div class="hero-editorial-bar">
            <div class="container hero-editorial-grid">
              <div>
                <div class="hero-v1-meta">📍 Thôn Bom Bo · Xã Bom Bo · Thành phố Đồng Nai</div>
                <h1 class="hero-v1-headline">Tinh hoa S'tiêng Bom Bo, âm vang lòng yêu nước.</h1>
                <p class="hero-v1-lead">
                  Không gian lưu giữ truyền thống yêu nước hào hùng từ phong trào giã gạo nuôi quân năm 1965 cùng sáu di sản văn hóa đặc sắc của đồng bào S'tiêng qua tư liệu thực tế, mô hình 3D tương tác, game nhập vai 3D và âm thanh đại ngàn.
                </p>
              </div>
              <div class="hero-v1-actions">
                <a href="#villages" class="btn-pill-crimson">Khám phá ngay →</a>
                <a href="#nhap-vai" class="btn-pill-outline-crimson">🎮 Nhập vai Làng 3D</a>
              </div>
            </div>
          </div>
        </section>

        <!-- 1:1 SECTION 2: "KHÔNG GIAN VĂN HÓA THU NHỎ" MOSAIC (Exact t_06.2!) -->
        <section class="diorama-showcase-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <h2 class="display-heading-coral">Không Gian Di Sản Dân Tộc S'tiêng</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="showcase-mosaic">
              <a href="#villages/gia-gao" class="mosaic-tile reveal">
                <img src="${giaGao.heroImage}" alt="${giaGao.name}" />
                <div class="mosaic-tile-label">
                  GIÃ GẠO CHÀY TAY
                  <span class="mosaic-tile-sub">Di sản quốc gia · Giã gạo nuôi quân</span>
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/ruou-can" class="mosaic-tile reveal">
                <img src="${ruouCan.heroImage}" alt="${ruouCan.name}" />
                <div class="mosaic-tile-label">
                  RƯỢU CẦN
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/cong-chieng" class="mosaic-tile reveal">
                <img src="${congChieng.heroImage}" alt="${congChieng.name}" />
                <div class="mosaic-tile-label">
                  CỒNG CHIÊNG S'TIÊNG
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/nha-dai" class="mosaic-tile reveal">
                <img src="${nhaDai.heroImage}" alt="${nhaDai.name}" />
                <div class="mosaic-tile-label">
                  NHÀ DÀI S'TIÊNG
                  <span class="mosaic-tile-sub">Nhà trệt sát đất · Không chân sàn</span>
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/dan-gui" class="mosaic-tile reveal">
                <img src="${danGui.heroImage}" alt="${danGui.name}" />
                <div class="mosaic-tile-label">
                  NGHỀ ĐAN GÙI S'TIÊNG
                  <span class="mosaic-tile-sub">Di sản quốc gia · Lồ ô tươi</span>
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/det-tho-cam" class="mosaic-tile reveal">
                <img src="${detThoCam.heroImage}" alt="${detThoCam.name}" />
                <div class="mosaic-tile-label">
                  DỆT THỔ CẨM S'TIÊNG
                  <span class="mosaic-tile-sub">Di sản quốc gia · Khung cửi lưng</span>
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>
            </div>
          </div>
        </section>

        <!-- SPOTLIGHT SECTION: VĂN HÓA GIÃ GẠO NUÔI QUÂN & LÒNG YÊU NƯỚC SÓC BOM BO -->
        <section class="patriotic-bombo-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <h2 class="display-heading-coral">${pat.title}</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="patriotic-grid">
              <div class="patriotic-narrative reveal">
                <blockquote class="patriotic-quote">${pat.quote}</blockquote>
                <p class="patriotic-lead">${pat.lead}</p>
                ${pat.paragraphs.map((p) => `<p class="patriotic-para">${p}</p>`).join('')}

                <div class="patriotic-stats-row">
                  ${pat.stats
                    .map(
                      (st) => `
                    <div class="patriotic-stat-box">
                      <strong>${st.num}</strong>
                      <span>${st.label}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>

                <div class="patriotic-actions">
                  <a href="#villages/gia-gao" class="btn-pill-crimson">Đọc trang sử &amp; Nghe nhịp chày →</a>
                  <a href="#nhap-vai/gia-gao" class="btn-pill-outline-crimson">🎮 Nhập vai Giã gạo nuôi quân 3D</a>
                </div>
              </div>

              <div class="patriotic-side reveal">
                <figure class="patriotic-scene-card">
                  <img src="${pat.sceneImage}" alt="Đồng bào S'tiêng trên cánh đồng lúa Sóc Bom Bo" loading="lazy" />
                  <figcaption>${pat.sceneCaption}</figcaption>
                </figure>

                <article class="patriotic-witness-card">
                  <img src="${pat.witnessImage}" alt="${pat.witnessName}" class="patriotic-witness-avatar" loading="lazy" />
                  <div class="patriotic-witness-info">
                    <span class="patriotic-witness-tag">★ NHÂN CHỨNG LỊCH SỬ SÓC BOM BO</span>
                    <h3>${pat.witnessName}</h3>
                    <div class="patriotic-witness-role">${pat.witnessRole}</div>
                    <p>${pat.witnessDesc}</p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <!-- 1:1 SECTION 3: 3 EDITORIAL VALUE CARDS + BURGUNDY CTA (Exact t_07.0!) -->
        <section class="pillars-info-sec">
          <div class="container">
            <div class="pillars-3-grid">
              <article class="pillar-flat-card reveal">
                <h3>Âm vang lòng yêu nước</h3>
                <p>
                  Từ kỳ tích 3 ngày đêm giã 5 tấn gạo nuôi quân năm 1965 dưới ánh đuốc lồ ô đến danh hiệu Di sản văn hóa phi vật thể quốc gia (27/06/2025) — nhịp chày Bom Bo mãi là biểu tượng sáng ngời của tình quân dân và ý chí bám đất giữ làng.
                </p>
              </article>

              <article class="pillar-flat-card reveal">
                <h3>Kho tàng tri thức bản địa</h3>
                <p>
                  Từ khung cửi lưng dệt chăn Niêng Tâk, váy K'Nát, nghề đan gùi "Tanh" lồ ô tươi, nhà dài trệt không chân sàn đến men vỏ cây Tôm cray năng ủ rượu cần Đ'rắp S'lung và dàn cồng gong – chiêng ching Bù Lơ.
                </p>
              </article>

              <article class="pillar-flat-card reveal">
                <h3>Trải nghiệm di sản sống 3D</h3>
                <p>
                  Kết hợp tư liệu khảo sát thực tế tại xã Bom Bo (Thành phố Đồng Nai), mô hình 3D xoay 360°, phòng âm thanh truyền thống và game nhập vai 3D để thế hệ trẻ trực tiếp thực hành, thấu hiểu và tiếp nối hồn cốt cha ông.
                </p>
              </article>
            </div>

            <div class="pillars-cta-center reveal">
              <a href="#villages" class="btn-rect-burgundy">KHÁM PHÁ CÁC DI SẢN →</a>
            </div>
          </div>
        </section>

        <!-- 1:1 4-COLUMN ICON METRICS STRIP (t_07.0 bottom, 100% non-commercial!) -->
        <section class="metrics-strip">
          <div class="container">
            <div class="metrics-4-grid reveal">
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div class="metric-cell-num">06</div>
                <div class="metric-cell-label">Di sản S'tiêng tiêu biểu</div>
              </div>
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <div class="metric-cell-num">100+ năm</div>
                <div class="metric-cell-label">Mạch nguồn lịch sử Bom Bo</div>
              </div>
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <div class="metric-cell-num">1965</div>
                <div class="metric-cell-label">Dấu son Tiếng chày Bom Bo</div>
              </div>
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
                </div>
                <div class="metric-cell-num">3D &amp; ♪</div>
                <div class="metric-cell-label">Tương tác &amp; âm thanh số</div>
              </div>
            </div>
          </div>
        </section>

        <!-- INTERACTIVE THREE.JS 3D DIORAMA PREVIEW BAND RIGHT ON HOMEPAGE -->
        <section class="home-3d-sec">
          <div class="container home-3d-grid">
            <div class="reveal">
              <h2 class="display-heading-coral">Xoay Ngắm Tiểu Cảnh Sóc Bom Bo 360°</h2>
              <div class="home-3d-tabs" role="tablist">
                <button type="button" class="home-3d-tab is-active" data-home3d="det-tho-cam">Dệt thổ cẩm S'tiêng</button>
                <button type="button" class="home-3d-tab" data-home3d="dan-gui">Đan gùi S'tiêng</button>
                <button type="button" class="home-3d-tab" data-home3d="nha-dai">Nhà dài S'tiêng</button>
                <button type="button" class="home-3d-tab" data-home3d="gia-gao">Giã gạo chày tay</button>
                <button type="button" class="home-3d-tab" data-home3d="ruou-can">Rượu cần Bom Bo</button>
                <button type="button" class="home-3d-tab" data-home3d="cong-chieng">Cồng chiêng S'tiêng</button>
              </div>
              <p class="home-3d-caption" id="home3DCaption">
                Tiểu cảnh khung cửi buộc lưng truyền thống của phụ nữ S'tiêng: dải vải thổ cẩm chàm đen – đỏ – xanh lục đang dệt căng trên đôi chân, con thoi chuyển động, giá treo khăn tua rua và rổ chỉ nhuộm tự nhiên.
              </p>
              <a href="#villages/det-tho-cam" class="btn-pill-crimson" id="home3DLink">Xem chi tiết &amp; Khám phá nghề dệt →</a>
            </div>

            <div class="diorama-stage-box reveal" style="height: 390px; box-shadow: 0 12px 32px rgba(44, 33, 29, 0.08);">
              <span class="diorama-pill-3d">◈ MÔ HÌNH 3D WEBGL</span>
              <canvas id="homeDioramaCanvas" class="diorama-canvas"></canvas>
              <button type="button" class="diorama-btn-ar" id="btnHomeExpand3D" title="Phóng to tiểu cảnh 3D">
                <span>⛶</span> <span>Phóng to 3D</span>
              </button>
            </div>
          </div>
        </section>

        <!-- INTERACTIVE 3D VILLAGE ROLE-PLAYING GAME BANNER (#nhap-vai) -->
        <section class="home-rpg-sec">
          <div class="container">
            <div class="home-rpg-card reveal">
              <div>
                <h2 class="display-heading-coral">Sóc Bom Bo — Nhịp Làng 3D</h2>
                <p class="home-rpg-desc">
                  Hóa thân thành cư dân S'tiêng góc nhìn sau vai hoặc thứ nhất: cầm cái rựa và đuốc lồ ô đi rừng chặt lồ ô tươi, lên đồi gặt lúa nếp rẫy, múc nước suối cang tre rồi dùng tổ hợp phím thực hành dựng nhà dài trệt sát đất, dệt khung cửi lưng, giã gạo J–K–L và đánh bộ 6 chiêng bằng phím 1–6.
                </p>
                <div class="home-rpg-badges">
                  <span>🎮 Góc nhìn Sau vai / Thứ nhất (Phím V)</span>
                  <span>⌨ Làm nghề bằng tổ hợp phím trực tiếp</span>
                  <span>🏹 Đi rừng &amp; suối thu hoạch vào Gùi Sah</span>
                </div>
                <a href="#nhap-vai" class="btn-pill-crimson">Bước vào làng 3D ngay →</a>
              </div>
              <a href="#nhap-vai" class="home-rpg-visual" aria-label="Bước vào game Sóc Bom Bo — Nhịp Làng 3D">
                <img src="public/images/soc-bom-bo-village.jpg" alt="Không gian buôn sóc S'tiêng Sóc Bom Bo" />
                <div class="home-rpg-visual-caption">◈ Trải nghiệm Nhập vai 3D trực tiếp trên trình duyệt · Nhấn để bắt đầu</div>
              </a>
            </div>
          </div>
        </section>

        <!-- 1:1 EDITORIAL STORIES STRIP (00:07 top) -->
        <section class="stories-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <h2 class="display-heading-coral">Nhịp Sống &amp; Ký Ức Sóc Bom Bo</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="stories-grid">
              ${featuredStories.map(renderStoryCard).join('')}
            </div>
          </div>
        </section>

        <!-- 1:1 "CẢM NHẬN THỰC TẾ" (Exact t_08.2 top!) -->
        <section class="testimonials-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <h2 class="display-heading-coral">Cảm Nhận Thực Tế</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="testimonials-grid">
              ${DATA.reflections
        .map(
          (r) => `
                <article class="testimonial-card reveal">
                  <div>
                    <div class="testimonial-stars" aria-label="5 sao">★★★★★</div>
                    <p class="testimonial-quote">“${r.quote}”</p>
                  </div>
                  <div class="testimonial-author">
                    <strong>${r.name}</strong>
                    <span>${r.role}</span>
                  </div>
                </article>
              `
        )
        .join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    // Boot Interactive Three.js 3D preview on homepage with 6-pillar switcher
    let currentHome3D = 'det-tho-cam';
    const homeCanvas = document.getElementById('homeDioramaCanvas');
    const homeCaption = document.getElementById('home3DCaption');
    const homeLink = document.getElementById('home3DLink');
    const homeCaptions = {
      'det-tho-cam':
        'Tiểu cảnh khung cửi buộc lưng truyền thống của phụ nữ S\'tiêng: dải vải thổ cẩm chàm đen – đỏ – xanh lục đang dệt căng trên đôi chân, con thoi chuyển động, giá treo khăn tua rua và rổ chỉ nhuộm tự nhiên.',
      'dan-gui':
        'Tiểu cảnh nghề đan gùi ("Tanh") của người S\'tiêng: chiếc gùi hoa văn Sah hoàn chỉnh, gùi đang đan xoè nan lồ ô tươi 2 năm tuổi, gùi nhỏ Khiêu, dao xà gạc và bếp củi hong khói.',
      'nha-dai':
        'Kiến trúc nhà dài nền đất trệt (không có chân sàn) đặc trưng của người S\'tiêng vùng cao Sóc Bom Bo — mái cỏ tranh buông sát mặt đất, vòm cửa tam giác chính giữa và hàng tượng gỗ dân gian trước sân.',
      'gia-gao':
        'Tiểu cảnh nhà dài trệt mái tranh S\'tiêng cùng cối gỗ nguyên khối, hai chày tay nhịp nhàng và ánh đuốc lồ ô rực sáng giữa sân Sóc Bom Bo.',
      'ruou-can':
        'Không gian nhà dài S\'tiêng với bộ ba ché rượu cần Đ\'rắp S\'lung men nâu bóng, lá chuối rừng, cần trúc cong và bếp lửa hồng.',
      'cong-chieng':
        'Nhà mái tranh trưng bày bộ 6 chiêng bằng đồng thau ánh kim cùng dải thổ cẩm S\'tiêng và ngọn lửa lễ hội Sóc Bom Bo.'
    };

    function mountHomeDiorama(kind) {
      currentHome3D = kind;
      if (activeDiorama) {
        activeDiorama.destroy();
        activeDiorama = null;
      }
      if (homeCanvas && window.Diorama3D) {
        activeDiorama = new window.Diorama3D(homeCanvas, kind, [], null);
      }
      if (homeCaption) homeCaption.textContent = homeCaptions[kind];
      if (homeLink) {
        homeLink.setAttribute('href', `#villages/${kind}`);
        homeLink.textContent =
          kind === 'nha-dai'
            ? 'Xem chi tiết & Khám phá kiến trúc →'
            : kind === 'dan-gui'
              ? 'Xem chi tiết & Khám phá nghề đan →'
              : kind === 'det-tho-cam'
                ? 'Xem chi tiết & Khám phá nghề dệt →'
                : 'Xem chi tiết & Nghe âm thanh →';
      }
    }

    mountHomeDiorama('det-tho-cam');

    appMain.querySelectorAll('.home-3d-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const k = tab.getAttribute('data-home3d');
        appMain.querySelectorAll('.home-3d-tab').forEach((t) => t.classList.toggle('is-active', t === tab));
        mountHomeDiorama(k);
      });
    });

    document.getElementById('btnHomeExpand3D')?.addEventListener('click', () => {
      const h = DATA.heritages[currentHome3D];
      openFullscreen3D(currentHome3D, h ? `Tiểu cảnh 3D: ${h.name}` : 'Tiểu cảnh 3D Sóc Bom Bo');
    });

    bindStoryButtons();
    setupScrollReveal();
  }

  // =========================================================================
  // KHO VIDEO DI SẢN (#kho-video)
  // =========================================================================
  function renderVideoVault() {
    const vaultItems = DATA.videoVault || [];
    const fieldItems = DATA.fieldVideos || [];
    const cats = [
      { id: 'all', label: `Tất cả phim (${vaultItems.length})` },
      { id: 'gia-gao', label: 'Giã gạo' },
      { id: 'cong-chieng', label: 'Cồng chiêng' },
      { id: 'det-tho-cam', label: 'Dệt thổ cẩm' },
      { id: 'dan-gui', label: 'Đan gùi' },
      { id: 'ruou-can', label: 'Rượu cần' }
    ];

    const filtered =
      activeVideoCat === 'all'
        ? vaultItems
        : vaultItems.filter((v) => v.category === activeVideoCat);

    const activeVideo =
      filtered.find((v) => v.id === activeVaultVideoId) || filtered[0] || vaultItems[0];
    if (activeVideo) activeVaultVideoId = activeVideo.id;

    appMain.innerHTML = `
      <div class="view-enter">
        <section class="stories-sec vault-sec" style="padding-top: 56px; min-height: 75vh;">
          <div class="container">
            <h1 class="display-heading-coral">Kho Video Di Sản Sóc Bom Bo</h1>
            <div class="tiny-rule tiny-rule--left"></div>
            <p class="vault-lead">
              Tổng hợp các thước phim tư liệu và phóng sự di sản về đời sống văn hóa đồng bào S'tiêng tại xã Bom Bo, Thành phố Đồng Nai — chọn chủ đề hoặc bấm trực tiếp từng phim để xem.
            </p>

            <div class="filter-pills">
              ${cats
        .map(
          (c) => `
                <button type="button" class="filter-pill ${activeVideoCat === c.id ? 'is-active' : ''}" data-vcat="${c.id}">
                  ${c.label}
                </button>
              `
        )
        .join('')}
            </div>

            ${activeVideo
        ? `
              <div class="vault-stage reveal" id="vaultStage">
                <div class="vault-stage-player">
                  <video id="vaultMainPlayer" controls preload="metadata" playsinline poster="${activeVideo.poster}">
                    <source src="${activeVideo.src}" type="video/mp4" />
                    Trình duyệt của bạn không hỗ trợ phát video HTML5.
                  </video>
                </div>
                <div class="vault-stage-info">
                  <div class="vault-meta-row">
                    <span class="story-tag">${activeVideo.tag}</span>
                    <span class="vault-duration-pill">Thời lượng ${activeVideo.duration}</span>
                  </div>
                  <h2 id="vaultStageTitle">${activeVideo.title}</h2>
                  <p id="vaultStageCaption">${activeVideo.caption}</p>
                </div>
              </div>
            `
        : ''}

            <div class="vault-grid">
              ${filtered
        .map(
          (v) => `
                <article class="vault-card reveal ${activeVideo && v.id === activeVideo.id ? 'is-playing' : ''}" data-vid="${v.id}">
                  <button type="button" class="vault-thumb-btn" data-select-vid="${v.id}" aria-label="Phát ${v.title}">
                    <img src="${v.poster}" alt="${v.title}" />
                    <span class="vault-play-badge">▶</span>
                    <span class="vault-dur-badge">${v.duration}</span>
                  </button>
                  <div class="vault-card-body">
                    <div class="vault-meta-row">
                      <span class="story-tag">${v.tag}</span>
                      ${activeVideo && v.id === activeVideo.id ? '<span class="vault-now-badge">Đang chọn</span>' : ''}
                    </div>
                    <h3>${v.title}</h3>
                    <p>${v.caption}</p>
                  </div>
                </article>
              `
        )
        .join('')}
            </div>

            ${fieldItems.length
        ? `
              <div class="field-videos-block reveal">
                <h2 class="display-heading-coral" style="margin-top: 64px;">Thước Phim Khảo Sát Thực Tế Bổ Sung</h2>
                <div class="tiny-rule tiny-rule--left"></div>
                <div class="field-videos-grid">
                  ${fieldItems
          .map(
            (v) => `
                    <article class="video-tile reveal">
                      <div class="video-tile-media">
                        <video controls preload="none" playsinline poster="${v.poster}">
                          <source src="${v.src}" type="video/mp4" />
                        </video>
                      </div>
                      <div class="video-tile-body">
                        <span class="story-tag">${v.tag}</span>
                        <h3>${v.title}</h3>
                        <p>${v.caption}</p>
                      </div>
                    </article>
                  `
          )
          .join('')}
                </div>
              </div>
            `
        : ''}
          </div>
        </section>
      </div>
    `;

    appMain.querySelectorAll('[data-vcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeVideoCat = btn.getAttribute('data-vcat');
        renderVideoVault();
      });
    });

    appMain.querySelectorAll('[data-select-vid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vidId = btn.getAttribute('data-select-vid');
        activeVaultVideoId = vidId;
        renderVideoVault();
        const player = document.getElementById('vaultMainPlayer');
        const stage = document.getElementById('vaultStage');
        if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (player) {
          player.play().catch(() => {});
        }
      });
    });

    setupScrollReveal();
  }

  function renderStoryCard(story) {
    return `
      <article class="story-card reveal">
        <div class="story-card-media">
          <img src="${story.image}" alt="${story.title}" loading="lazy" />
        </div>
        <div class="story-card-body">
          <div class="story-meta">
            <span class="story-tag">${story.tag}</span>
            <span class="story-date">· ${story.date}</span>
          </div>
          <h3>${story.title}</h3>
          <p>${story.excerpt}</p>
          <button type="button" class="story-read-link" data-story-id="${story.id}">Đọc thêm →</button>
        </div>
      </article>
    `;
  }

  // =========================================================================
  // PAGE 2: CÂU CHUYỆN / DI SẢN (#villages) — Exact 1:1 from t_11.2 & 00:11
  // =========================================================================
  function renderVillages() {
    const items = getHeritageList();

    appMain.innerHTML = `
      <div class="view-enter">
        <!-- Blended 3-photo Collage Hero (t_11.2) -->
        <section class="villages-collage-hero">
          <div class="villages-collage-bg" aria-hidden="true">
            <img src="public/images/gia-gao-thuc-te.jpg" alt="" />
            <img src="public/images/cong-chieng.jpg" alt="" />
            <img src="public/images/ruou-can.jpg" alt="" />
            <img src="public/images/nha-dai-chinh-dien.jpg" alt="" />
            <img src="public/images/dan-gui-nghe-nhan.jpg" alt="" />
            <img src="public/images/khung-cui-lung-toan-canh.jpg" alt="" />
          </div>
          <div class="villages-collage-fade"></div>
          <h1 class="villages-collage-title">Câu Chuyện<br />Sóc Bom Bo</h1>
        </section>

        <!-- Warm Sand 3-Stat Bar (Exact t_11.2!) -->
        <section class="villages-stats-bar">
          <div class="container">
            <div class="villages-stats-grid">
              <div>
                <div class="vstat-num">6</div>
                <div class="vstat-label">DI SẢN S'TIÊNG</div>
              </div>
              <div>
                <div class="vstat-num">100+</div>
                <div class="vstat-label">NĂM LỊCH SỬ</div>
              </div>
              <div>
                <div class="vstat-num">∞</div>
                <div class="vstat-label">CÂU CHUYỆN</div>
              </div>
            </div>
          </div>
        </section>

        <!-- "KHÁM PHÁ / Các Di Sản Tiêu Biểu" Cards (Exact 00:11!) -->
        <section class="villages-cards-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <h2 class="display-heading-coral">Các Di Sản Tiêu Biểu</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="villages-3-grid">
              ${items
        .map(
          (item) => `
                <article class="village-card reveal">
                  <a href="#villages/${item.id}" class="village-card-media">
                    <img src="${item.heroImage}" alt="${item.name}" loading="lazy" />
                    <h3 class="village-card-img-title">${item.name}</h3>
                  </a>
                  <div class="village-card-body">
                    <p class="village-card-tagline">${item.subtitle}</p>
                    <p class="village-card-desc">${item.shortDesc}</p>
                    <div class="village-card-meta">
                      <span>📍 ${item.location}</span>
                      <span>✦ ${item.eraTag}</span>
                    </div>
                    <a href="#villages/${item.id}" class="village-card-cta">KHÁM PHÁ →</a>
                  </div>
                </article>
              `
        )
        .join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    setupScrollReveal();
  }

  // =========================================================================
  // PAGE 3: HERITAGE DETAIL (#villages/:id) — Exact 1:1 from t_12.5..t_24.5!
  // =========================================================================
  function renderDetail(id) {
    const item = DATA.heritages[id] || DATA.heritages['gia-gao'];
    const others = getHeritageList().filter((h) => h.id !== item.id);
    const firstHs = item.dioramaHotspots[0];

    appMain.innerHTML = `
      <div class="view-enter">
        <!-- Exact Floating Top-Left Pill from t_12.5, t_16.0, t_22.0 -->
        <a href="#villages" class="floating-back-pill">← Di Sản</a>

        <!-- SPLIT HERO: Left Clean Cream Title + Right Stacked Crimson Photo+3D Panel (t_22.0!) -->
        <section class="detail-split-hero">
          <div class="container detail-split-grid">
            <div>
              <h1 class="detail-left-title">${item.name}</h1>
              <p class="detail-left-sub">${item.subtitle}</p>
              <div class="tiny-rule tiny-rule--left"></div>
              <div class="detail-left-quick">
                <a href="#soundLabAnchor" class="btn-rect-burgundy" id="btnJumpLab">
                  ${item.id === 'cong-chieng'
        ? '♪ Thử gõ bộ 6 chiêng bằng'
        : item.id === 'gia-gao'
          ? '♪ Nghe nhịp chày Bom Bo'
          : item.id === 'nha-dai'
            ? '✦ Khám phá cấu trúc nhà dài trệt'
            : item.id === 'dan-gui'
              ? '✦ Khám phá bí quyết đan lồ ô tươi'
              : item.id === 'det-tho-cam'
                ? '✦ Khám phá kỹ nghệ khung cửi lưng'
                : '✦ Khám phá nghi thức mời cần'
      }
                </a>
              </div>
            </div>

            <!-- Exact Stacked Crimson Panel: Real Photo Top + Interactive 3D Box Bottom (t_22.0) -->
            <div class="detail-crimson-panel">
              <div class="detail-media-box">
                <img src="${item.heroImage}" alt="${item.name}" />
              </div>
              <div class="detail-media-credit">Nguồn ảnh tư liệu: ${item.heroCaption}</div>

              <div class="diorama-stage-box">
                <span class="diorama-pill-3d">◈ MÔ HÌNH 3D</span>
                <canvas id="detailDioramaCanvas" class="diorama-canvas"></canvas>

                <!-- Green-ringed interactive 3D hotspot dots matching t_22.0 -->
                <div class="diorama-hotspots">
                  ${item.dioramaHotspots
        .map(
          (h, idx) => `
                    <button type="button" class="hotspot-dot ${idx === 0 ? 'is-selected' : ''}" data-hotspot="${h.id}" title="${h.title}">${h.label}</button>
                  `
        )
        .join('')}
                </div>

                <!-- Floating Info Tooltip Card (matches 00:14 & 00:23) -->
                <div class="hotspot-tooltip">
                  <h5 id="hsTitle">${firstHs.title}</h5>
                  <p id="hsDesc">${firstHs.desc}</p>
                </div>

                <!-- Green Fullscreen 3D Expand Pill (matches bottom-right green AR pill in t_22.0) -->
                <button type="button" class="diorama-btn-ar" id="btn3DExpand" title="Mở tiểu cảnh 3D toàn màn hình">
                  <span>⛶</span> <span>Phóng to 3D</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- 4-COLUMN SAND SPEC STRIP (Exact t_12.5 & t_16.0) -->
        <section class="detail-spec-strip">
          <div class="container">
            <div class="detail-spec-grid">
              ${item.specs
        .map(
          (s) => `
                <div>
                  <div class="detail-spec-val">${s.value}</div>
                  <div class="detail-spec-lbl">${s.label}</div>
                </div>
              `
        )
        .join('')}
            </div>
          </div>
        </section>

        <!-- CHAPTER 1: "1 · GIỚI THIỆU CHUNG" WITH DROP CAP (Exact t_16.0!) -->
        <section class="detail-intro-sec">
          <div class="container">
            <div class="editorial-col reveal">
              <h2 class="display-heading-coral">Đôi Nét Về Di Sản</h2>
              <div class="tiny-rule tiny-rule--left"></div>

              <div class="chapter-body">
                ${item.introParagraphs
        .map((p, idx) => `<p class="${idx === 0 ? 'dropcap-para' : ''}">${p}</p>`)
        .join('')}
              </div>
            </div>

            ${
              item.id === 'gia-gao' && DATA.patrioticHighlight
                ? `
              <div class="detail-patriotic-box reveal">
                <div class="detail-patriotic-main">
                  <h3>Bản Hùng Ca Giã Gạo Nuôi Quân &amp; Lòng Yêu Nước Thủy Chung</h3>
                  <p>${DATA.patrioticHighlight.quote}</p>
                  <div class="patriotic-stats-row">
                    ${DATA.patrioticHighlight.stats
                      .map(
                        (s) => `
                      <div class="patriotic-stat-box">
                        <strong>${s.num}</strong>
                        <span>${s.label}</span>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                </div>
                <div class="patriotic-witness-card">
                  <img src="${DATA.patrioticHighlight.witnessImage}" alt="${DATA.patrioticHighlight.witnessName}" class="patriotic-witness-avatar" loading="lazy" />
                  <div class="patriotic-witness-info">
                    <span class="patriotic-witness-tag">★ NHÂN CHỨNG LỊCH SỬ</span>
                    <h3>${DATA.patrioticHighlight.witnessName}</h3>
                    <div class="patriotic-witness-role">${DATA.patrioticHighlight.witnessRole}</div>
                    <p>${DATA.patrioticHighlight.witnessDesc}</p>
                  </div>
                </div>
              </div>
            `
                : ''
            }

            <!-- Interactive Web Audio / Ritual Lab -->
            <div id="soundLabAnchor" class="sound-lab-box reveal">
              ${renderSoundLab(item)}
            </div>

            ${item.fieldVideo
        ? `
              <div class="field-video-card reveal">
                <div class="field-video-head">
                  <span class="field-video-badge">● GHI HÌNH KHẢO SÁT THỰC TẾ</span>
                  <h3>${item.fieldVideo.title}</h3>
                  <p>${item.fieldVideo.caption}</p>
                </div>
                <div class="field-video-frame">
                  <video controls preload="metadata" playsinline poster="${item.fieldVideo.poster}">
                    <source src="${item.fieldVideo.src}" type="video/mp4" />
                    Trình duyệt của bạn không hỗ trợ phát video HTML5.
                  </video>
                </div>
              </div>
            `
        : ''
      }
          </div>
        </section>

        <!-- CHAPTER 2: "2 · LỊCH SỬ HÌNH THÀNH VÀ PHÁT TRIỂN" ON #EFE5D3 (Exact t_24.5!) -->
        <section class="detail-history-sec">
          <div class="container">
            <div class="editorial-col reveal">
              <h2 class="display-heading-coral">Hành Trình Qua Thời Gian</h2>
              <div class="tiny-rule tiny-rule--left"></div>

              <div class="timeline-list">
                ${item.timeline
        .map(
          (t) => `
                  <div class="timeline-item reveal">
                    <span class="timeline-dot" aria-hidden="true"></span>
                    <h3 class="timeline-era">${t.era}</h3>
                    <p class="timeline-text">${t.text}</p>
                  </div>
                `
        )
        .join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- CHAPTER 3: ALTERNATING NUMBERED STEPS (Exact t_17.2!) -->
        <section class="detail-steps-sec">
          <div class="container">
            <div class="editorial-col reveal" style="max-width: 960px;">
              <h2 class="display-heading-coral">Quy Trình Thực Hành Truyền Thống</h2>
              <div class="tiny-rule tiny-rule--left"></div>
            </div>

            <div class="steps-stack">
              ${item.steps
        .map(
          (st, idx) => `
                <article class="step-row ${idx % 2 === 1 ? 'step-row--rev' : ''} reveal">
                  <div class="step-media">
                    <span class="step-badge">${st.num}</span>
                    <img src="${st.image}" alt="${st.title}" loading="lazy" />
                  </div>
                  <div class="step-content">
                    <div class="step-label">${st.label}</div>
                    <h3 class="step-title">${st.title}</h3>
                    <p class="step-desc">${st.desc}</p>
                    <p class="step-note">${st.note}</p>
                  </div>
                </article>
              `
        )
        .join('')}
            </div>
          </div>
        </section>

        <!-- BOTTOM CRIMSON BANNER "Tìm Hiểu Các Di Sản Khác" (00:25) -->
        <section class="other-villages-band">
          <div class="container">
            <h2 class="display-heading-white">Tìm Hiểu Các Di Sản Khác</h2>
            <p>Tiếp tục khám phá trọn vẹn bản sắc văn hóa dân tộc S'tiêng tại Sóc Bom Bo, Thành phố Đồng Nai.</p>

            <div class="other-row">
              ${others
        .map(
          (o) => `
                <a href="#villages/${o.id}" class="other-card">
                  <img src="${o.heroImage}" alt="${o.name}" loading="lazy" />
                  <div>
                    <strong>${o.name}</strong>
                    <span>${o.subtitle}</span>
                  </div>
                </a>
              `
        )
        .join('')}
            </div>

            <a href="#villages" class="btn-pill-white">Xem Tất Cả Di Sản →</a>
          </div>
        </section>
      </div>
    `;

    // Smooth jump to sound lab
    document.getElementById('btnJumpLab')?.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('soundLabAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Boot 3D Diorama with live projected green hotspots
    const canvas = document.getElementById('detailDioramaCanvas');
    const hsButtons = Array.from(document.querySelectorAll('.hotspot-dot'));
    const hsTitle = document.getElementById('hsTitle');
    const hsDesc = document.getElementById('hsDesc');

    if (canvas && window.Diorama3D) {
      activeDiorama = new window.Diorama3D(canvas, item.id, item.dioramaHotspots, (projected) => {
        projected.forEach((p) => {
          const btn = hsButtons.find((b) => b.getAttribute('data-hotspot') === p.id);
          if (btn) {
            btn.style.left = `${p.x}px`;
            btn.style.top = `${p.y}px`;
            btn.style.opacity = p.z < -1.5 ? '0.45' : '1';
          }
        });
      });

      document.getElementById('btn3DExpand')?.addEventListener('click', () => {
        openFullscreen3D(item.id, `Tiểu cảnh 3D: ${item.name}`);
      });
    }

    hsButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const hid = btn.getAttribute('data-hotspot');
        const found = item.dioramaHotspots.find((h) => h.id === hid);
        if (!found) return;
        hsButtons.forEach((b) => b.classList.toggle('is-selected', b === btn));
        hsTitle.textContent = found.title;
        hsDesc.textContent = found.desc;
        if (activeDiorama && activeDiorama.focusHotspot) {
          activeDiorama.focusHotspot(hid);
        }
      });
    });

    bindSoundLab(item);
    setupScrollReveal();
  }

  function renderSoundLab(item) {
    if (item.soundLab.type === 'gong') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
          <button type="button" class="btn-pill-crimson" id="btnPlayEnsemble">▶ Hòa tấu Mừng Lúa Mới</button>
        </div>
        <div class="gong-rack">
          ${AUDIO.GONG_SCALE.map(
        (g, i) => `
            <button type="button" class="gong-pad" data-gong-idx="${i}">
              <span class="gong-disc" style="width:${Math.round(g.size * 0.85)}px; height:${Math.round(g.size * 0.85)}px;"></span>
              <span class="gong-name">${g.name}</span>
              <span class="gong-note">${g.note}</span>
            </button>
          `
      ).join('')}
        </div>
      `;
    }

    if (item.soundLab.type === 'pestle') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
          <button type="button" class="btn-pill-crimson" id="btnPlayRhythm">▶ Nghe nhịp "Cắc Cùm Cum"</button>
        </div>
        <div class="rhythm-stage">
          <button type="button" class="pestle-pad" data-pestle="cac">
            <span class="pestle-word">“Cắc”</span>
            <span class="pestle-hint">Chày gõ thành cối tạo tiếng giòn báo nhịp</span>
          </button>
          <button type="button" class="pestle-pad" data-pestle="cum">
            <span class="pestle-word">“Cùm”</span>
            <span class="pestle-hint">Cú giã sâu chắc của chày thứ nhất vào lòng cối</span>
          </button>
          <button type="button" class="pestle-pad" data-pestle="cum2">
            <span class="pestle-word">“Cum”</span>
            <span class="pestle-hint">Nhịp đáp tiếp nối từ chày thứ hai giữ đều vòng xoay</span>
          </button>
        </div>
      `;
    }

    if (item.soundLab.type === 'architecture') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
        </div>
        <div class="ritual-tabs">
          <button type="button" class="ritual-tab-btn is-active" data-arch="0"><small>Đặc trưng 01</small><strong>Nhà thấp sát đất, không chân</strong></button>
          <button type="button" class="ritual-tab-btn" data-arch="1"><small>Đặc trưng 02</small><strong>Mái tranh dày buông thấp</strong></button>
          <button type="button" class="ritual-tab-btn" data-arch="2"><small>Đặc trưng 03</small><strong>Vòm cửa chữ A chính giữa</strong></button>
          <button type="button" class="ritual-tab-btn" data-arch="3"><small>Đặc trưng 04</small><strong>Dãy bếp lửa đại gia đình</strong></button>
        </div>
        <div class="ritual-detail-box" id="archDetailPanel">
          Người S'tiêng nhánh Bù Lơ ở vùng cao đồi đất đỏ bazan Sóc Bom Bo dựng nhà trực tiếp trên nền đất đầm chặt, hoàn toàn không làm chân sàn cao như vùng trũng — giúp giữ ấm về đêm, tránh gió lùa dưới gầm và kết nối thẳng ra sân giã gạo.
        </div>
      `;
    }

    if (item.soundLab.type === 'basketry') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
        </div>
        <div class="ritual-tabs">
          <button type="button" class="ritual-tab-btn is-active" data-basket="0"><small>Tri thức 01</small><strong>Đan lồ ô tươi 2 năm tuổi</strong></button>
          <button type="button" class="ritual-tab-btn" data-basket="1"><small>Tri thức 02</small><strong>Gùi Sah &amp; gùi lớn Xá</strong></button>
          <button type="button" class="ritual-tab-btn" data-basket="2"><small>Tri thức 03</small><strong>Gùi nhỏ Khiêu đeo bụng</strong></button>
          <button type="button" class="ritual-tab-btn" data-basket="3"><small>Tri thức 04</small><strong>Nhuộm nan &amp; hong khói bếp</strong></button>
        </div>
        <div class="ritual-detail-box" id="basketDetailPanel">
          Khác với lối phơi khô tre nứa trước khi đan, nghệ nhân S'tiêng chọn cây lồ ô thẳng khoảng 2 năm tuổi, cạo vỏ, chuốt nan trơn nhẵn và đan ngay lúc còn tươi để sợi nan dẻo dai, bẻ góc đáy vuông không gãy và không bị co ngót về sau.
        </div>
      `;
    }

    if (item.soundLab.type === 'weaving') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
        </div>
        <div class="ritual-tabs">
          <button type="button" class="ritual-tab-btn is-active" data-weave="0"><small>Kỹ nghệ 01</small><strong>Khung cửi buộc lưng</strong></button>
          <button type="button" class="ritual-tab-btn" data-weave="1"><small>Kỹ nghệ 02</small><strong>Nhuộm màu tự nhiên từ rừng</strong></button>
          <button type="button" class="ritual-tab-btn" data-weave="2"><small>Kỹ nghệ 03</small><strong>Hoa văn kỷ hà S'tiêng</strong></button>
          <button type="button" class="ritual-tab-btn" data-weave="3"><small>Kỹ nghệ 04</small><strong>Trang phục &amp; bản sắc</strong></button>
        </div>
        <div class="ritual-detail-box" id="weaveDetailPanel">
          Người phụ nữ S'tiêng buộc một đầu khung cửi vào eo lưng, đầu kia tì căng bằng đôi bàn chân trần — giúp chủ động điều chỉnh sức căng từng hàng sợi dọc mà không cần đến khung gỗ cố định cồng kềnh.
        </div>
      `;
    }

    return `
      <div class="sound-lab-top">
        <div>
          <h3>${item.soundLab.title}</h3>
          <p>${item.soundLab.desc}</p>
        </div>
      </div>
      <div class="ritual-tabs">
        <button type="button" class="ritual-tab-btn is-active" data-ritual="0"><small>Nghi thức 01</small><strong>Khai ché &amp; khấn Yàng</strong></button>
        <button type="button" class="ritual-tab-btn" data-ritual="1"><small>Nghi thức 02</small><strong>Châm nước suối &amp; cang</strong></button>
        <button type="button" class="ritual-tab-btn" data-ritual="2"><small>Nghi thức 03</small><strong>Trao cần trọng khách</strong></button>
        <button type="button" class="ritual-tab-btn" data-ritual="3"><small>Nghi thức 04</small><strong>Vòng tròn bình đẳng</strong></button>
      </div>
      <div class="ritual-detail-box" id="ritualDetailPanel">
        Già làng hoặc chủ nhà long trọng tháo lớp lá bịt, khấn cảm tạ thần linh (Yàng) đã ban cho mùa lúa rẫy bội thu, cầu chúc sức khỏe và bình an cho buôn sóc cùng các vị khách quý.
      </div>
    `;
  }

  function bindSoundLab(item) {
    if (item.soundLab.type === 'gong') {
      const pads = Array.from(document.querySelectorAll('.gong-pad'));
      const flash = (idx) => {
        const p = pads[idx];
        if (p) {
          p.classList.add('is-ringing');
          setTimeout(() => p.classList.remove('is-ringing'), 250);
        }
        if (activeDiorama && activeDiorama.triggerGongShake) {
          activeDiorama.triggerGongShake(idx);
        }
      };
      pads.forEach((p) => {
        p.addEventListener('click', () => {
          const i = Number(p.getAttribute('data-gong-idx'));
          AUDIO.playGong(i, false);
          flash(i);
        });
      });
      const btn = document.getElementById('btnPlayEnsemble');
      if (btn) {
        btn.addEventListener('click', () => {
          btn.textContent = '♪ Đang hòa tấu...';
          btn.disabled = true;
          AUDIO.playGongEnsemble(flash, () => {
            btn.textContent = '▶ Hòa tấu Mừng Lúa Mới';
            btn.disabled = false;
          });
        });
      }
    } else if (item.soundLab.type === 'pestle') {
      const pads = Array.from(document.querySelectorAll('.pestle-pad'));
      const flash = (kind) => {
        const p = pads.find((el) => el.getAttribute('data-pestle') === kind);
        if (!p) return;
        p.classList.add('is-hit');
        setTimeout(() => p.classList.remove('is-hit'), 170);
      };
      pads.forEach((p) => {
        p.addEventListener('click', () => {
          const k = p.getAttribute('data-pestle');
          AUDIO.playPestle(k);
          flash(k);
        });
      });
      const btn = document.getElementById('btnPlayRhythm');
      if (btn) {
        btn.addEventListener('click', () => {
          btn.textContent = '♪ Đang giữ nhịp...';
          btn.disabled = true;
          AUDIO.playBomBoRhythm(flash, () => {
            btn.textContent = '▶ Nghe nhịp "Cắc Cùm Cum"';
            btn.disabled = false;
          });
        });
      }
    } else if (item.soundLab.type === 'architecture') {
      const archTexts = [
        'Người S\'tiêng nhánh Bù Lơ ở vùng cao đồi đất đỏ bazan Sóc Bom Bo dựng nhà trực tiếp trên nền đất đầm chặt, hoàn toàn không làm chân sàn cao như vùng trũng — giúp giữ ấm về đêm, tránh gió lùa dưới gầm và kết nối thẳng ra sân giã gạo.',
        'Hai triền mái lợp cỏ tranh và lá mây rừng đổ dốc dài gần chạm mặt đất (chỉ cách nền đất khoảng một tầm khom lưng), tạo lớp áo cách nhiệt tự nhiên mát rượi giữa trưa nắng và chắn mưa dông đại ngàn.',
        'Ngay tâm mặt mái trước nhô ra vòm hiên hình tam giác có diềm cỏ tranh rủ đặc trưng, mở lối cửa chính sát mặt đất dẫn thẳng vào không gian tiếp khách, nơi trưng bày hàng ché cổ và bộ chiêng quý.',
        'Bên trong nhà dài không ngăn vách kín mà trải dọc theo lối đi chung; mỗi hộ gia đình hạt nhân chăm giữ một bếp lửa riêng có giàn gác hong lúa rẫy, cùng quây quần đầm ấm dưới một mái nhà.'
      ];
      const panel = document.getElementById('archDetailPanel');
      const btns = document.querySelectorAll('[data-arch]');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-arch'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = archTexts[idx];
        });
      });
    } else if (item.soundLab.type === 'basketry') {
      const basketTexts = [
        'Khác với lối phơi khô tre nứa trước khi đan, nghệ nhân S\'tiêng chọn cây lồ ô thẳng khoảng 2 năm tuổi, cạo vỏ, chuốt nan trơn nhẵn và đan ngay lúc còn tươi để sợi nan dẻo dai, bẻ góc đáy vuông không gãy và không bị co ngót về sau.',
        'Trong đời sống S\'tiêng, "Sah" là chiếc gùi đeo vai thông dụng hằng ngày có điểm hoa văn tinh tế; còn "Xá" là loại gùi khổ lớn chắc khỏe chuyên dùng để gùi lúa từ chòi rẫy về kho sau mùa thu hoạch.',
        '"Khiêu" là chiếc gùi nhỏ xinh thiết kế đeo ngay trước bụng trong mùa lúa chín: khi bàn tay tuốt từng bông lúa rẫy trên nương, hạt lúa rơi thẳng vào Khiêu trước khi trút đầy sang gùi Xá lớn.',
        'Để tạo hoa văn đen – đỏ bền màu, nghệ nhân ngâm nan với bùn non, lá và vỏ cây rừng. Gùi đan xong được treo trên gác bếp củi nhà dài cho khói hun vàng óng, vừa rút ẩm đều vừa chống mối mọt hàng chục năm.'
      ];
      const panel = document.getElementById('basketDetailPanel');
      const btns = document.querySelectorAll('[data-basket]');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-basket'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = basketTexts[idx];
        });
      });
    } else if (item.soundLab.type === 'weaving') {
      const weaveTexts = [
        'Người phụ nữ S\'tiêng phối hợp nhịp nhàng cả cơ thể trên khung dệt tre gỗ: chân đạp giữ căng sợi dọc, lưng tựa đai khung, đôi tay thoăn thoắt luồn thoi và dập thanh gỗ phẳng.',
        'Bảng màu truyền thống khai thác từ lá, rễ và vỏ cây rừng bản địa — kết tinh tri thức quan sát thiên nhiên truyền từ bà, mẹ cho các thiếu nữ tuổi 13–15.',
        'Hoa văn trên mặt vải là một "trang sách bằng sợi": từ hình khối kỷ hà, hình người, chim thú đến cây cỏ, bông lúa và hạt gạo gợi nhịp sống nương rẫy đại ngàn.',
        'Từ khung dệt ra đời váy truyền thống (K\'Nát), khố (T\'Roanh), áo, khăn, túi và đặc biệt là tấm chăn gia truyền Niêng Tâk thiêng liêng gắn với hôn nhân và vòng đời người phụ nữ (Di sản quốc gia 375/QĐ-BVHTTDL ngày 21/02/2024).'
      ];
      const panel = document.getElementById('weaveDetailPanel');
      const btns = document.querySelectorAll('[data-weave]');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-weave'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = weaveTexts[idx];
        });
      });
    } else {
      const texts = [
        'Già làng hoặc chủ nhà long trọng tháo lớp lá bịt, khấn cảm tạ thần linh (Yàng) đã ban cho mùa lúa rẫy bội thu, cầu chúc sức khỏe và bình an cho buôn sóc cùng các vị khách quý.',
        'Nước suối tinh khiết được rót đầy ché và để ngấm khoảng 15–20 phút cho men nếp hòa quyện. Người điều hành cầm chiếc sừng trâu hoặc ống tre đong nước (cang) giữ mức nước luôn đầy miệng ché.',
        'Theo lệ hiếu khách của người S\'tiêng, già làng nếm ngụm đầu kiểm tra vị ngon rồi trân trọng trao cần trúc cho vị khách quý nhất hoặc người cao tuổi nhất trong vòng quây quần.',
        'Mọi người uống lần lượt theo thứ tự, không phân biệt sang hèn. Khi rút cần trao lại cho người kế tiếp, ai nấy đều gửi nhau lời chúc ấm áp giữa tiếng cười và tiếng chiêng rộn rã.'
      ];
      const panel = document.getElementById('ritualDetailPanel');
      const btns = document.querySelectorAll('.ritual-tab-btn');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-ritual'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = texts[idx];
        });
      });
    }
  }

  // =========================================================================
  // PAGE 4: VỀ CHÚNG TÔI (#gioi-thieu) — Exact 1:1 from 00:08, t_09.2, t_10.2!
  // =========================================================================
  function renderAbout() {
    appMain.innerHTML = `
      <div class="view-enter">
        <!-- Deep Crimson Hero + Right Hairline Stat Table (00:08) -->
        <section class="about-hero-crimson">
          <div class="container about-hero-grid">
            <div>
              <h1 class="display-heading-white">Nghề Xưa Nét Mới<br />Sóc Bom Bo</h1>
              <p class="about-hero-desc">
                Không gian giới thiệu di sản văn hóa dân tộc S'tiêng tại thôn Bom Bo, xã Bom Bo, Thành phố Đồng Nai (trước đây thuộc huyện Bù Đăng, tỉnh Bình Phước) — kết hợp tư liệu ảnh thực tế, mô hình 3D xoay tương tác và âm thanh truyền thống để đưa văn hóa bản địa đến gần hơn với cộng đồng hoàn toàn phi thương mại.
              </p>
            </div>

            <div class="about-stat-table">
              <div class="about-stat-row">
                <div class="about-stat-val">6</div>
                <div class="about-stat-lbl">DI SẢN S'TIÊNG</div>
              </div>
              <div class="about-stat-row">
                <div class="about-stat-val">100+</div>
                <div class="about-stat-lbl">NĂM LỊCH SỬ</div>
              </div>
              <div class="about-stat-row">
                <div class="about-stat-val">3D · ♪</div>
                <div class="about-stat-lbl">TƯƠNG TÁC SỐ</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Mission Split on Cream (t_09.2 top) -->
        <section class="about-mission-sec">
          <div class="container about-mission-grid reveal">
            <div class="about-mission-img">
              <img src="public/images/di-tich-soc-bom-bo.jpg" alt="Di tích lịch sử quốc gia Sóc Bom Bo" />
            </div>
            <div class="about-mission-body">
              <h2 class="display-heading-coral">Gìn Giữ Hồn Xưa &amp; Mạch Nguồn Yêu Nước</h2>
              <p>
                Sóc Bom Bo đi vào lịch sử dân tộc với phong trào giã gạo nuôi quân rực ánh đuốc lồ ô năm 1965 — nơi đồng bào S'tiêng chỉ trong 3 ngày đêm đã giã 5 tấn gạo, cao điểm bảo đảm 6 tấn gạo mỗi tuần tiếp tế bộ đội, kiên cường bám đất giữ làng và truyền cảm hứng cho ca khúc bất hủ “Tiếng chày trên Sóc Bom Bo” (1966) trước khi được ghi danh Di sản văn hóa phi vật thể quốc gia ngày 27/06/2025.
              </p>
              <p>
                Song hành cùng truyền thống yêu nước ấy là kho tàng di sản văn hóa bản địa đặc sắc: nghề dệt thổ cẩm khung cửi lưng (váy K'Nát, khố T'Roanh, chăn Niêng Tâk), nghề đan gùi “Tanh” lồ ô tươi, kiến trúc nhà dài trệt sát đất không chân sàn, rượu cần Đ'rắp S'lung men vỏ cây Tôm cray năng và không gian hòa tấu cồng gong – chiêng ching. Trang web số hóa toàn bộ di sản theo hướng phi thương mại nhằm trao truyền niềm tự hào cho thế hệ trẻ hôm nay.
              </p>
            </div>
          </div>
        </section>

        <!-- Exact Edge-to-Edge 5-Photo Strip (Real field-survey highlights!) -->
        <section class="about-5strip" aria-label="Hình ảnh khảo sát thực tế Sóc Bom Bo">
          <figure class="about-5strip-tile">
            <img src="public/images/san-tuong-gia-gao.jpg" alt="Không gian tái hiện giã gạo Sóc Bom Bo" loading="lazy" />
            <figcaption>Sân giã gạo Sóc Bom Bo</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/nghe-nhan-det-tre.jpg" alt="Nghệ nhân trẻ dệt thổ cẩm S'tiêng" loading="lazy" />
            <figcaption>Truyền nghề dệt thổ cẩm</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/tam-tho-cam-tua-rua.jpg" alt="Giàn khăn thổ cẩm hoa văn kỷ hà" loading="lazy" />
            <figcaption>Hoa văn thổ cẩm S'tiêng</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/trang-suc-stieng.jpg" alt="Trang sức truyền thống S'tiêng" loading="lazy" />
            <figcaption>Trang sức đồng &amp; cườm</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/banh-voi-trung-bay.jpg" alt="Hiện vật bành voi tại Khu bảo tồn" loading="lazy" />
            <figcaption>Hiện vật bảo tàng Bom Bo</figcaption>
          </figure>
        </section>

        <!-- Exact Horizontal Numbered Core Values Rows on Crimson (t_09.2 & t_10.2!) -->
        <section class="core-values-crimson">
          <div class="container">
            <h2 class="display-heading-white">Giá Trị Cốt Lõi</h2>

            <div class="cv-list">
              ${DATA.coreValues
        .map(
          (v) => `
                <article class="cv-row reveal">
                  <div class="cv-num">${v.num}</div>
                  <div class="cv-icon" aria-hidden="true">${iconSvg(v.icon)}</div>
                  <div>
                    <div class="cv-head">
                      <strong>${v.en}</strong>
                      <span>${v.vi}</span>
                    </div>
                    <p class="cv-desc">${v.desc}</p>
                  </div>
                </article>
              `
        )
        .join('')}
            </div>
          </div>
        </section>

        <!-- Exact Cream Closing Quote + Dark Burgundy Button (00:10) -->
        <section class="about-closing-band">
          <div class="container reveal">
            <p class="about-closing-text">
              “Mở ra một cánh cửa mới để thế hệ hôm nay chạm gần hơn vào tiếng chày, hương rượu cần và thanh âm cồng chiêng của đồng bào S'tiêng Sóc Bom Bo trong thời đại công nghệ số.”
            </p>
            <a href="#villages" class="btn-rect-burgundy">KHÁM PHÁ CÁC DI SẢN →</a>
          </div>
        </section>
      </div>
    `;

    setupScrollReveal();
  }

  // =========================================================================
  // PAGE 5: TƯ LIỆU / BÀI VIẾT (#bai-viet)
  // =========================================================================
  function renderArticles() {
    const cats = [
      { id: 'all', label: 'Tất cả tư liệu' },
      { id: 'yeu-nuoc', label: 'Văn hóa Yêu nước' },
      { id: 'gia-gao', label: 'Giã gạo chày tay' },
      { id: 'det-tho-cam', label: 'Dệt thổ cẩm S\'tiêng' },
      { id: 'dan-gui', label: 'Đan gùi S\'tiêng' },
      { id: 'nha-dai', label: 'Nhà dài S\'tiêng' },
      { id: 'ruou-can', label: 'Rượu cần Bom Bo' },
      { id: 'cong-chieng', label: 'Cồng chiêng S\'tiêng' }
    ];
    const list =
      activeStoryCat === 'all'
        ? DATA.stories
        : DATA.stories.filter(
            (s) => s.category === activeStoryCat || s.extraCat === activeStoryCat || s.category === 'all'
          );
    const vidList =
      activeStoryCat === 'all'
        ? DATA.fieldVideos || []
        : (DATA.fieldVideos || []).filter((v) => v.category === activeStoryCat);

    appMain.innerHTML = `
      <div class="view-enter">
        <section class="stories-sec" style="padding-top: 56px; min-height: 70vh;">
          <div class="container">
            <h1 class="display-heading-coral">Câu Chuyện Văn Hóa Sóc Bom Bo</h1>
            <div class="tiny-rule tiny-rule--left"></div>

            <div class="filter-pills">
              ${cats
        .map(
          (c) => `
                <button type="button" class="filter-pill ${activeStoryCat === c.id ? 'is-active' : ''}" data-cat="${c.id}">
                  ${c.label}
                </button>
              `
        )
        .join('')}
            </div>

            <div class="stories-grid">
              ${list.map(renderStoryCard).join('')}
            </div>

            ${vidList.length
        ? `
              <div class="field-videos-block reveal">
                <h2 class="display-heading-coral" style="margin-top: 64px;">Thước Phim Khảo Sát Thực Tế Sóc Bom Bo</h2>
                <div class="tiny-rule tiny-rule--left"></div>
                <div class="field-videos-grid">
                  ${vidList
          .map(
            (v) => `
                    <article class="video-tile reveal">
                      <div class="video-tile-media">
                        <video controls preload="none" playsinline poster="${v.poster}">
                          <source src="${v.src}" type="video/mp4" />
                        </video>
                      </div>
                      <div class="video-tile-body">
                        <span class="story-tag">${v.tag}</span>
                        <h3>${v.title}</h3>
                        <p>${v.caption}</p>
                      </div>
                    </article>
                  `
          )
          .join('')}
                </div>
              </div>
            `
        : ''
      }
          </div>
        </section>
      </div>
    `;

    appMain.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStoryCat = btn.getAttribute('data-cat');
        renderArticles();
      });
    });

    bindStoryButtons();
    setupScrollReveal();
  }

  // =========================================================================
  // KHO VIDEO DI SẢN (#kho-video)
  // =========================================================================
  function renderVideoVault() {
    const vaultItems = DATA.videoVault || [];
    const fieldItems = DATA.fieldVideos || [];
    const cats = [
      { id: 'all', label: `Tất cả phim (${vaultItems.length})` },
      { id: 'gia-gao', label: 'Giã gạo' },
      { id: 'cong-chieng', label: 'Cồng chiêng' },
      { id: 'det-tho-cam', label: 'Dệt thổ cẩm' },
      { id: 'dan-gui', label: 'Đan gùi' },
      { id: 'ruou-can', label: 'Rượu cần' }
    ];

    const filtered =
      activeVideoCat === 'all'
        ? vaultItems
        : vaultItems.filter((v) => v.category === activeVideoCat);

    const activeVideo =
      filtered.find((v) => v.id === activeVaultVideoId) || filtered[0] || vaultItems[0];
    if (activeVideo) activeVaultVideoId = activeVideo.id;

    appMain.innerHTML = `
      <div class="view-enter">
        <section class="stories-sec vault-sec" style="padding-top: 56px; min-height: 75vh;">
          <div class="container">
            <h1 class="display-heading-coral">Kho Video Di Sản Sóc Bom Bo</h1>
            <div class="tiny-rule tiny-rule--left"></div>
            <p class="vault-lead">
              Tổng hợp các thước phim tư liệu và phóng sự di sản về đời sống văn hóa đồng bào S'tiêng tại xã Bom Bo, Thành phố Đồng Nai — chọn chủ đề hoặc bấm trực tiếp từng phim để xem.
            </p>

            <div class="filter-pills">
              ${cats
        .map(
          (c) => `
                <button type="button" class="filter-pill ${activeVideoCat === c.id ? 'is-active' : ''}" data-vcat="${c.id}">
                  ${c.label}
                </button>
              `
        )
        .join('')}
            </div>

            ${activeVideo
        ? `
              <div class="vault-stage reveal" id="vaultStage">
                <div class="vault-stage-player">
                  <video id="vaultMainPlayer" controls preload="metadata" playsinline poster="${activeVideo.poster}">
                    <source src="${activeVideo.src}" type="video/mp4" />
                    Trình duyệt của bạn không hỗ trợ phát video HTML5.
                  </video>
                </div>
                <div class="vault-stage-info">
                  <div class="vault-meta-row">
                    <span class="story-tag">${activeVideo.tag}</span>
                    <span class="vault-duration-pill">Thời lượng ${activeVideo.duration}</span>
                  </div>
                  <h2 id="vaultStageTitle">${activeVideo.title}</h2>
                  <p id="vaultStageCaption">${activeVideo.caption}</p>
                </div>
              </div>
            `
        : ''}

            <div class="vault-grid">
              ${filtered
        .map(
          (v) => `
                <article class="vault-card reveal ${activeVideo && v.id === activeVideo.id ? 'is-playing' : ''}" data-vid="${v.id}">
                  <button type="button" class="vault-thumb-btn" data-select-vid="${v.id}" aria-label="Phát ${v.title}">
                    <img src="${v.poster}" alt="${v.title}" />
                    <span class="vault-play-badge">▶</span>
                    <span class="vault-dur-badge">${v.duration}</span>
                  </button>
                  <div class="vault-card-body">
                    <div class="vault-meta-row">
                      <span class="story-tag">${v.tag}</span>
                      ${activeVideo && v.id === activeVideo.id ? '<span class="vault-now-badge">Đang chọn</span>' : ''}
                    </div>
                    <h3>${v.title}</h3>
                    <p>${v.caption}</p>
                  </div>
                </article>
              `
        )
        .join('')}
            </div>

            ${fieldItems.length
        ? `
              <div class="field-videos-block reveal">
                <h2 class="display-heading-coral" style="margin-top: 64px;">Thước Phim Khảo Sát Thực Tế Bổ Sung</h2>
                <div class="tiny-rule tiny-rule--left"></div>
                <div class="field-videos-grid">
                  ${fieldItems
          .map(
            (v) => `
                    <article class="video-tile reveal">
                      <div class="video-tile-media">
                        <video controls preload="none" playsinline poster="${v.poster}">
                          <source src="${v.src}" type="video/mp4" />
                        </video>
                      </div>
                      <div class="video-tile-body">
                        <span class="story-tag">${v.tag}</span>
                        <h3>${v.title}</h3>
                        <p>${v.caption}</p>
                      </div>
                    </article>
                  `
          )
          .join('')}
                </div>
              </div>
            `
        : ''}
          </div>
        </section>
      </div>
    `;

    appMain.querySelectorAll('[data-vcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeVideoCat = btn.getAttribute('data-vcat');
        renderVideoVault();
      });
    });

    appMain.querySelectorAll('[data-select-vid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vidId = btn.getAttribute('data-select-vid');
        activeVaultVideoId = vidId;
        renderVideoVault();
        const player = document.getElementById('vaultMainPlayer');
        const stage = document.getElementById('vaultStage');
        if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (player) {
          player.play().catch(() => {});
        }
      });
    });

    setupScrollReveal();
  }

  // =========================================================================
  // MODAL READER
  // =========================================================================
  function bindStoryButtons() {
    appMain.querySelectorAll('[data-story-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-story-id');
        const story = DATA.stories.find((s) => s.id === sid);
        if (!story) return;

        storyModalBody.innerHTML = `
          <img src="${story.image}" alt="${story.title}" class="modal-story-cover" />
          <div class="modal-story-body">
            <div class="story-meta">
              <span class="story-tag">${story.tag}</span>
              <span class="story-date">· ${story.date}</span>
            </div>
            <h2 id="storyModalTitle">${story.title}</h2>
            <div class="modal-story-highlight">${story.quote}</div>
            ${story.content.map((p) => `<p>${p}</p>`).join('')}
          </div>
        `;
        storyModal.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });
  }

  function closeStoryModal() {
    storyModal.hidden = true;
    document.body.style.overflow = '';
  }

  function openFullscreen3D(type, title) {
    if (!dioramaModal || !modal3DCanvas || !window.Diorama3D) return;
    if (modal3DTitle) modal3DTitle.textContent = title;
    dioramaModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (modalDiorama) {
      modalDiorama.destroy();
      modalDiorama = null;
    }
    requestAnimationFrame(() => {
      modalDiorama = new window.Diorama3D(modal3DCanvas, type, [], null);
    });
  }

  function closeFullscreen3D() {
    if (!dioramaModal) return;
    dioramaModal.hidden = true;
    document.body.style.overflow = '';
    if (modalDiorama) {
      modalDiorama.destroy();
      modalDiorama = null;
    }
  }

  storyModalClose.addEventListener('click', closeStoryModal);
  storyModal.addEventListener('click', (e) => {
    if (e.target === storyModal) closeStoryModal();
  });

  dioramaModalClose?.addEventListener('click', closeFullscreen3D);
  dioramaModal?.addEventListener('click', (e) => {
    if (e.target === dioramaModal) closeFullscreen3D();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !storyModal.hidden) closeStoryModal();
    if (e.key === 'Escape' && dioramaModal && !dioramaModal.hidden) closeFullscreen3D();
    if (location.hash === '#villages/cong-chieng' && e.key >= '1' && e.key <= '6') {
      const idx = Number(e.key) - 1;
      AUDIO.playGong(idx, false);
      const pad = document.querySelector(`.gong-pad[data-gong-idx="${idx}"]`);
      if (pad) {
        pad.classList.add('is-ringing');
        setTimeout(() => pad.classList.remove('is-ringing'), 250);
      }
    }
  });

  function renderVillageRPG(subTarget) {
    if (window.BomboVillageRPG) {
      activeRPG = new window.BomboVillageRPG(appMain, subTarget || '');
    }
  }

  // =========================================================================
  // PAGE 6: BẢO TÀNG THU NHỎ (#bao-tang)
  //   • Full exhibition of curated photos + videos + AI-enhanced user photos
  //   • Unique catalog code (SBB-BT-001 / SBB-CD-001 / SBB-VD-001)
  //   • Lightbox with "Xem tất cả ảnh liên quan"
  //   • Contributor Leaderboard
  // =========================================================================
  function renderMuseum(skipSync = false) {
    const M = window.BOMBO_MUSEUM;
    if (!M) return;
    if (!skipSync && M.syncFromServer) {
      M.syncFromServer().then(() => {
        if ((location.hash || '').includes('bao-tang')) {
          renderMuseum(true);
        }
      });
    }
    const allItems = M.getAllExhibits();
    const collections = M.getCollections ? M.getCollections() : [];
    const leaderboard = M.getLeaderboard();

    const q = museumSearch.trim().toLowerCase();
    const filtered = allItems.filter((item) => {
      const catOk = activeMuseumCat === 'all' || item.cat === activeMuseumCat || (activeMuseumCat === 'cong-dong' && item.isCommunity);
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        (item.author || '').toLowerCase().includes(q)
      );
    });

    const cats = [
      { id: 'all', label: `Các mục bộ sưu tập (${collections.length})` },
      { id: 'gia-gao', label: 'Giã gạo & Yêu nước' },
      { id: 'nha-dai', label: 'Nhà dài S\'tiêng' },
      { id: 'det-tho-cam', label: 'Dệt thổ cẩm' },
      { id: 'dan-gui', label: 'Đan gùi lồ ô' },
      { id: 'ruou-can', label: 'Rượu cần' },
      { id: 'cong-chieng', label: 'Cồng chiêng' },
      { id: 'cong-dong', label: `Cộng đồng đóng góp (${allItems.filter((x) => x.isCommunity).length})` }
    ];

    const renderCard = (item) => `
      <article class="museum-card reveal" data-exhibit-code="${item.code}">
        <div class="museum-card-media">
          <img src="${item.img}" alt="${item.title}" loading="lazy" />
          <span class="museum-code-pill">${item.code}</span>
          ${item.video ? '<span class="museum-type-pill">▶ VIDEO</span>' : item.aiEnhanced ? '<span class="museum-type-pill museum-type-pill--ai">✦ AI LÀM RÕ</span>' : ''}
        </div>
        <div class="museum-card-body">
          <div class="museum-card-cat">${M.CAT_LABELS[item.cat] || "S'tiêng"}</div>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="museum-card-foot">
            <span>Đóng góp: <b>${item.author}</b></span>
            <span class="museum-card-more">Xem chi tiết &amp; ảnh liên quan →</span>
          </div>
        </div>
      </article>
    `;

    const isCollectionOverview = activeMuseumCat === 'all' && !q;
    const activeColMeta = collections.find((c) => c.id === activeMuseumCat);
    const filteredPhotos = filtered.filter((x) => !x.video);
    const filteredVideos = filtered.filter((x) => Boolean(x.video));

    const galleryBodyHtml = isCollectionOverview
      ? `
        <div class="museum-collections-intro">
          <div>
            <h2>Bộ Sưu Tập Theo Từng Mục Di Sản</h2>
            <p>Hình ảnh và thước phim được gom gọn thành ${collections.length} mục riêng biệt. Bấm vào từng mục để xem toàn bộ ảnh bên trong hoặc bấm trực tiếp vào ảnh thu nhỏ.</p>
          </div>
        </div>
        <div class="museum-collections-grid">
          ${collections
            .map(
              (col) => `
            <article class="museum-album-card reveal" data-open-col="${col.id}">
              <div class="museum-album-cover">
                ${
                  col.coverImg
                    ? `<img src="${col.coverImg}" alt="${col.title}" loading="lazy" />`
                    : `<div class="museum-album-empty-cover"><span>📷 Chưa có ảnh cộng đồng</span><small>Hãy là người đầu tiên gửi ảnh qua AI</small></div>`
                }
                <span class="museum-album-count">${col.photos.length} ảnh${col.videos.length ? ` · ${col.videos.length} video` : ''}</span>
              </div>
              ${
                col.previewImgs.length
                  ? `
                <div class="museum-album-strip">
                  ${col.previewImgs
                    .map(
                      (p) => `
                    <button type="button" class="museum-album-thumb" data-exhibit-code="${p.code}" title="${p.title}">
                      <img src="${p.img}" alt="${p.title}" loading="lazy" />
                      <span>${p.code}</span>
                    </button>
                  `
                    )
                    .join('')}
                </div>
              `
                  : ''
              }
              <div class="museum-album-body">
                <h3>${col.title}</h3>
                <p>${col.desc}</p>
                <div class="museum-album-foot">
                  <span>${col.authors.length ? `Đóng góp: <b>${col.authors.join(', ')}</b>` : 'Đang mở nhận tư liệu mới'}</span>
                  ${
                    col.items.length
                      ? `<button type="button" class="museum-album-btn" data-open-col="${col.id}">Mở mục (${col.items.length}) →</button>`
                      : `<a href="#dong-gop" class="museum-album-btn">Gửi ảnh ngay →</a>`
                  }
                </div>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      `
      : `
        <div class="museum-folder-bar">
          <div>
            ${
              q
                ? `<span class="museum-folder-eyebrow">Kết quả tìm kiếm</span><h2>Từ khóa “${museumSearch.replaceAll('<', '&lt;')}” (${filtered.length} hiện vật)</h2>`
                : `<span class="museum-folder-eyebrow">Đang xem mục riêng</span><h2>${activeColMeta ? activeColMeta.title : M.CAT_LABELS[activeMuseumCat] || ''} (${filtered.length})</h2>${activeColMeta ? `<p>${activeColMeta.desc}</p>` : ''}`
            }
          </div>
          <div class="museum-folder-actions">
            ${q ? `<button type="button" class="rpg-chip-btn" id="btnClearMuseumSearch">Xóa tìm kiếm</button>` : ''}
            <button type="button" class="btn-pill-outline-crimson" id="btnBackAllCols">← Quay lại các mục bộ sưu tập</button>
          </div>
        </div>
        ${
          !filtered.length
            ? `<div class="museum-empty-box"><p>Chưa có hiện vật nào trong mục này${q ? ' khớp với từ khóa vừa nhập' : ''}.</p><a href="#dong-gop" class="btn-pill-crimson">Đăng nhập &amp; gửi ảnh vào mục này →</a></div>`
            : `
              ${
                filteredPhotos.length
                  ? `
                <div class="museum-subhead">
                  <h3>📷 Bộ ảnh tư liệu (${filteredPhotos.length} ảnh)</h3>
                </div>
                <div class="museum-grid">
                  ${filteredPhotos.map(renderCard).join('')}
                </div>
              `
                  : ''
              }
              ${
                filteredVideos.length
                  ? `
                <div class="museum-subhead" style="margin-top:34px;">
                  <h3>🎬 Thước phim khảo sát (${filteredVideos.length} video)</h3>
                </div>
                <div class="museum-grid">
                  ${filteredVideos.map(renderCard).join('')}
                </div>
              `
                  : ''
              }
            `
        }
      `;

    appMain.innerHTML = `
      <div class="view-enter">
        <section class="museum-hero-sec">
          <div class="container museum-hero-grid">
            <div>
              <h1 class="display-heading-coral">Bảo Tàng Thu Nhỏ Sóc Bom Bo</h1>
              <p class="museum-hero-lead">
                Không gian trưng bày toàn bộ tư liệu ảnh thực tế, thước phim khảo sát và những khoảnh khắc do cộng đồng đóng góp (đã qua AI lọc nội dung &amp; tăng độ sắc nét). Mỗi hiện vật được gom theo từng mục di sản và mang một mã lưu trữ riêng biệt.
              </p>
              <div class="museum-hero-actions">
                <a href="#dong-gop" class="btn-pill-crimson">Đăng nhập &amp; Gửi ảnh vào Bảo tàng →</a>
                <a href="#dong-gop/lich-su" class="btn-pill-outline-crimson">📜 Lịch sử đóng góp</a>
                <a href="#dong-gop/gop-y" class="btn-pill-outline-crimson">★ Góp ý &amp; Đánh giá</a>
              </div>
            </div>

            <!-- BẢNG XẾP HẠNG ĐÓNG GÓP -->
            <aside class="museum-rank-card">
              <div class="museum-rank-head">
                <h2>🏆 Bảng Xếp Hạng Đóng Góp</h2>
                <span>${leaderboard.length} cộng tác viên</span>
              </div>
              <div class="museum-rank-list">
                ${leaderboard
                  .slice(0, 3)
                  .map(
                    (row, idx) => `
                  <div class="museum-rank-row ${idx === 0 ? 'is-top' : ''}">
                    <span class="museum-rank-medal">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}</span>
                    <div class="museum-rank-name">
                      <strong>${row.name}</strong>
                      <small>${row.communityCount ? `${row.communityCount} ảnh cộng đồng` : 'Tư liệu bảo tàng'}</small>
                    </div>
                    <span class="museum-rank-count">${row.count} hiện vật</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </aside>
          </div>
        </section>

        <section class="museum-gallery-sec">
          <div class="container">
            <div class="museum-toolbar">
              <div class="filter-pills" style="margin-bottom:0;">
                ${cats
                  .map(
                    (c) => `
                  <button type="button" class="filter-pill ${activeMuseumCat === c.id ? 'is-active' : ''}" data-mcat="${c.id}">
                    ${c.label}
                  </button>
                `
                  )
                  .join('')}
              </div>
              <div class="museum-search-wrap">
                <input type="search" id="museumSearchInput" value="${museumSearch.replaceAll('"', '&quot;')}" placeholder="Tìm mã (VD: SBB-BT-002) hoặc từ khóa..." />
              </div>
            </div>

            ${galleryBodyHtml}
          </div>
        </section>
      </div>
    `;

    appMain.querySelectorAll('[data-mcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMuseumCat = btn.getAttribute('data-mcat');
        renderMuseum(true);
      });
    });

    appMain.querySelectorAll('[data-open-col]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-exhibit-code]') || e.target.closest('a')) return;
        activeMuseumCat = el.getAttribute('data-open-col');
        renderMuseum(true);
      });
    });

    document.getElementById('btnBackAllCols')?.addEventListener('click', () => {
      activeMuseumCat = 'all';
      museumSearch = '';
      renderMuseum(true);
    });

    document.getElementById('btnClearMuseumSearch')?.addEventListener('click', () => {
      museumSearch = '';
      renderMuseum(true);
    });

    const searchInp = document.getElementById('museumSearchInput');
    if (searchInp) {
      searchInp.addEventListener('input', () => {
        museumSearch = searchInp.value;
        renderMuseum(true);
        const nextInp = document.getElementById('museumSearchInput');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      });
    }

    const openExhibitModal = (code) => {
      const target = allItems.find((x) => x.code === code);
      if (!target) return;
      const related = allItems.filter((x) => x.cat === target.cat && x.code !== target.code);

      storyModalBody.innerHTML = `
        <div class="museum-modal-media">
          ${
            target.video
              ? `<video controls autoplay playsinline poster="${target.img}" class="museum-modal-video"><source src="${target.video}" type="video/mp4" /></video>`
              : `<img src="${target.img}" alt="${target.title}" class="modal-story-cover" />`
          }
        </div>
        <div class="modal-story-body">
          <div class="story-meta">
            <span class="museum-code-inline">MÃ HIỆN VẬT: ${target.code}</span>
            <span class="story-tag">${M.CAT_LABELS[target.cat] || "S'tiêng"}</span>
            <span class="story-date">· Đóng góp: ${target.author}</span>
          </div>
          <h2 id="storyModalTitle">${target.title}</h2>
          <p>${target.desc}</p>

          <div class="museum-related-block">
            <h3>Tất Cả Ảnh &amp; Tư Liệu Liên Quan (${related.length})</h3>
            <div class="museum-related-grid">
              ${related
                .map(
                  (r) => `
                <button type="button" class="museum-rel-item" data-rel-code="${r.code}">
                  <img src="${r.img}" alt="${r.title}" loading="lazy" />
                  <span>${r.code}</span>
                  <small>${r.title}</small>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      `;
      storyModal.hidden = false;
      document.body.style.overflow = 'hidden';

      storyModalBody.querySelectorAll('[data-rel-code]').forEach((b) => {
        b.addEventListener('click', () => openExhibitModal(b.getAttribute('data-rel-code')));
      });
    };

    appMain.querySelectorAll('[data-exhibit-code]').forEach((card) => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        openExhibitModal(card.getAttribute('data-exhibit-code'));
      });
    });

    setupScrollReveal();
  }

  // =========================================================================
  // PAGE 7: ĐÓNG GÓP ẢNH (CÓ ĐĂNG NHẬP + AI LỌC & LÀM RÕ) & GÓP Ý 1–5 SAO (#dong-gop)
  // =========================================================================
  function renderContribute(focusSection) {
    const M = window.BOMBO_MUSEUM;
    if (!M) return;

    let selectedStars = 5;
    let pendingAI = null;
    let historyFilter = 'all';

    const openHistoryExhibitModal = (code) => {
      const allItems = M.getAllExhibits();
      const target = allItems.find((x) => x.code === code);
      if (!target) return;
      const related = allItems.filter((x) => x.cat === target.cat && x.code !== target.code);

      storyModalBody.innerHTML = `
        <div class="museum-modal-media">
          ${
            target.video
              ? `<video controls autoplay playsinline poster="${target.img}" class="museum-modal-video"><source src="${target.video}" type="video/mp4" /></video>`
              : `<img src="${target.img}" alt="${target.title}" class="modal-story-cover" />`
          }
        </div>
        <div class="modal-story-body">
          <div class="story-meta">
            <span class="museum-code-inline">MÃ HIỆN VẬT: ${target.code}</span>
            <span class="story-tag">${M.CAT_LABELS[target.cat] || "S'tiêng"}</span>
            <span class="story-date">· Đóng góp: ${target.author}</span>
          </div>
          <h2 id="storyModalTitle">${target.title}</h2>
          <p>${target.desc}</p>
          ${
            related.length
              ? `
            <div class="museum-related-block">
              <h3>Ảnh &amp; Tư Liệu Cùng Mục (${related.length})</h3>
              <div class="museum-related-grid">
                ${related
                  .slice(0, 8)
                  .map(
                    (r) => `
                  <button type="button" class="museum-rel-item" data-rel-code="${r.code}">
                    <img src="${r.img}" alt="${r.title}" loading="lazy" />
                    <span>${r.code}</span>
                    <small>${r.title}</small>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }
        </div>
      `;
      storyModal.hidden = false;
      document.body.style.overflow = 'hidden';

      storyModalBody.querySelectorAll('[data-rel-code]').forEach((b) => {
        b.addEventListener('click', () => openHistoryExhibitModal(b.getAttribute('data-rel-code')));
      });
    };

    const renderPage = () => {
      const user = M.getCurrentUser();
      const state = M.getState();
      const srv = M.getServerStatus ? M.getServerStatus() : { connected: false, dbMode: 'local', geminiConfigured: false, pendingCount: 0 };
      const reviews = M.getReviews();
      const leaderboard = M.getLeaderboard();
      const allHistory = M.getContributionHistory ? M.getContributionHistory() : [];
      const communityLogs = allHistory.filter((h) => h.isCommunity);
      const filteredHistory = allHistory.filter((h) => {
        if (historyFilter === 'all') return true;
        if (historyFilter === 'community') return h.isCommunity;
        if (historyFilter === 'mine' && user) return h.author === user.name;
        return h.author === historyFilter;
      });
      const avgStar = reviews.length
        ? (reviews.reduce((s, r) => s + r.stars, 0) / reviews.length).toFixed(1)
        : '5.0';

      const dbLabel = srv.connected
        ? srv.dbMode === 'postgres'
          ? 'PostgreSQL (CSDL chung)'
          : 'SQLite (CSDL máy chủ)'
        : 'Bộ nhớ tạm trên trình duyệt (chạy python server.py để dùng CSDL chung)';

      appMain.innerHTML = `
        <div class="view-enter">
          <section class="contrib-page-sec">
            <div class="container">
              <div class="contrib-header">
                <div>
                  <h1 class="display-heading-coral">Đóng Góp Tư Liệu &amp; Góp Ý Cộng Đồng</h1>
                  <p class="contrib-sub">
                    ${
                      srv.aiAutoApprove
                        ? 'Gửi ảnh khảo sát văn hóa S\'tiêng — chế độ <b>AI Tự Duyệt đang BẬT</b>: ảnh đạt kiểm duyệt AI sẽ tự động lên <a href="#bao-tang" style="color:var(--crimson);font-weight:700;text-decoration:underline;">Bảo tàng thu nhỏ</a> ngay.'
                        : 'Gửi ảnh khảo sát văn hóa S\'tiêng để AI lọc kiểm duyệt, làm rõ nét rồi đưa vào hàng đợi duyệt. Khi quản trị viên duyệt xong, <b>tất cả mọi người</b> đều thấy ảnh trong <a href="#bao-tang" style="color:var(--crimson);font-weight:700;text-decoration:underline;">Bảo tàng thu nhỏ</a>.'
                    }
                  </p>
                  <div class="contrib-db-status ${srv.connected ? 'is-online' : 'is-local'}">
                    <span>${srv.connected ? 'Đã kết nối' : 'Chưa nối máy chủ'}: <b>${dbLabel}</b></span>
                    ${srv.geminiConfigured ? '<span>· Gemini Vision AI đang bật</span>' : ''}
                    <span>· ${srv.aiAutoApprove ? 'AI Tự Duyệt: BẬT' : 'Duyệt thủ công nội bộ'}</span>
                  </div>
                </div>
                <div class="contrib-header-btns">
                  <a href="#quan-tri" class="btn-pill-outline-crimson">Duyệt ảnh nội bộ${srv.pendingCount ? ` (${srv.pendingCount})` : ''}</a>
                  <a href="#bao-tang" class="btn-pill-outline-crimson">Bảo tàng thu nhỏ →</a>
                </div>
              </div>

              <!-- PART 1: PHOTO CONTRIBUTION WITH LOGIN + AI FILTER & ENHANCER -->
              <div class="contrib-split-grid">
                <div class="contrib-panel">
                  <div class="contrib-panel-head">
                    <h2>1. Đăng Nhập &amp; Gửi Ảnh Vào Bảo Tàng</h2>
                    <span>AI Lọc &amp; Làm Rõ Ảnh</span>
                  </div>

                  ${
                    !user
                      ? `
                    <div class="contrib-login-box">
                      <p>Để bảo đảm nguồn gốc hiện vật trong Bảo tàng thu nhỏ và ghi danh trên Bảng xếp hạng, vui lòng đăng nhập nhanh:</p>
                      <form id="contribLoginForm" class="contrib-form">
                        <label>
                          <span>Tên hiển thị của bạn *</span>
                          <input type="text" id="loginName" required maxlength="36" placeholder="Ví dụ: Điểu Minh / Nguyễn Lan" />
                        </label>
                        <label>
                          <span>Email hoặc Số điện thoại *</span>
                          <input type="text" id="loginContact" required maxlength="60" placeholder="minh@gmail.com hoặc 09xx..." />
                        </label>
                        <button type="submit" class="btn-pill-crimson">Đăng nhập / Tạo tài khoản đóng góp →</button>
                      </form>
                      <div class="contrib-msg" id="loginMsg"></div>
                    </div>
                  `
                      : `
                    <div class="contrib-user-bar">
                      <div>
                        <strong>${user.name}</strong>
                        <small>${user.contact} · Đã đăng nhập</small>
                      </div>
                      <button type="button" class="rpg-chip-btn" id="btnContribLogout">Đăng xuất</button>
                    </div>

                    <form id="contribUploadForm" class="contrib-form">
                      <label>
                        <span>Chủ đề di sản S'tiêng</span>
                        <select id="contribCat">
                          <option value="gia-gao">Giã gạo nuôi quân &amp; Yêu nước</option>
                          <option value="nha-dai">Nhà dài trệt S'tiêng</option>
                          <option value="det-tho-cam">Nghề dệt thổ cẩm khung cửi lưng</option>
                          <option value="dan-gui">Nghề đan gùi lồ ô tươi</option>
                          <option value="ruou-can">Rượu cần Đ'rắp S'lung</option>
                          <option value="cong-chieng">Cồng chiêng S'tiêng</option>
                          <option value="cong-dong">Sinh hoạt văn hóa cộng đồng khác</option>
                        </select>
                      </label>

                      <label>
                        <span>Ghi chú ngắn về bức ảnh (không bắt buộc — AI sẽ viết tiếp miêu tả)</span>
                        <input type="text" id="contribHint" maxlength="90" placeholder="Ví dụ: Đội chiêng trẻ tập luyện tại xã Bom Bo..." />
                      </label>

                      <label class="contrib-file-drop" for="contribFile">
                        <input type="file" id="contribFile" accept="image/*" />
                        <span id="contribFileLabel">Chạm vào đây để chọn ảnh từ điện thoại hoặc máy tính</span>
                        <small id="contribFileInfo" class="contrib-file-info"></small>
                      </label>

                      <details class="contrib-ai-opt">
                        <summary>Tùy chọn: Gắn Gemini API Key để AI Vision phân tích sâu (không bắt buộc)</summary>
                        <div class="contrib-key-row">
                          <input type="password" id="geminiKeyInput" value="${state.geminiKey ? state.geminiKey.replaceAll('"', '&quot;') : ''}" placeholder="Dán Gemini API Key (để trống vẫn chạy AI cục bộ)" />
                          <button type="button" class="rpg-chip-btn" id="btnSaveGeminiKey">Lưu key</button>
                        </div>
                      </details>

                      <button type="submit" class="btn-pill-crimson" id="btnRunAI">Chạy AI Lọc, Làm Rõ &amp; Tạo Mô Tả</button>
                    </form>
                    <div class="contrib-msg" id="uploadMsg"></div>

                    <div id="aiPreviewBox" class="ai-preview-box" hidden></div>
                  `
                  }
                </div>

                <!-- MINI LEADERBOARD SIDEBAR -->
                <aside class="contrib-panel">
                  <div class="contrib-panel-head">
                    <h2>Bảng Xếp Hạng Đóng Góp</h2>
                    <span>Top cộng tác viên</span>
                  </div>
                  <p class="contrib-hint-p">Mỗi ảnh được AI duyệt sẽ nhận mã hiện vật <b>SBB-CD-XXX</b> và cộng điểm đóng góp ngay lập tức.</p>
                  <div class="museum-rank-list">
                    ${leaderboard
                      .slice(0, 3)
                      .map(
                        (row, idx) => `
                      <div class="museum-rank-row ${idx === 0 ? 'is-top' : ''}">
                        <span class="museum-rank-medal">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}</span>
                        <div class="museum-rank-name">
                          <strong>${row.name}</strong>
                          <small>${row.communityCount ? `${row.communityCount} ảnh cộng đồng` : 'Tư liệu khảo sát gốc'}</small>
                        </div>
                        <span class="museum-rank-count">${row.count} ảnh</span>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                </aside>
              </div>

              <!-- PART 1B: CONTRIBUTION HISTORY TIMELINE -->
              <section id="lichSuDongGopSection" class="contrib-history-sec">
                <div class="contrib-panel">
                  <div class="contrib-panel-head">
                    <h2>Lịch Sử Đóng Góp Hiện Vật</h2>
                    <span>${filteredHistory.length} lượt lưu trữ</span>
                  </div>
                  <div class="filter-pills" style="margin-bottom:14px;">
                    <button type="button" class="filter-pill ${historyFilter === 'all' ? 'is-active' : ''}" data-hfilter="all">
                      Tất cả (${allHistory.length})
                    </button>
                    <button type="button" class="filter-pill ${historyFilter === 'community' ? 'is-active' : ''}" data-hfilter="community">
                      Cộng đồng mới gửi (${communityLogs.length})
                    </button>
                    ${
                      user
                        ? `<button type="button" class="filter-pill ${historyFilter === 'mine' ? 'is-active' : ''}" data-hfilter="mine">Của bạn (${allHistory.filter((h) => h.author === user.name).length})</button>`
                        : ''
                    }
                    ${leaderboard
                      .slice(0, 3)
                      .map(
                        (row) => `
                      <button type="button" class="filter-pill ${historyFilter === row.name ? 'is-active' : ''}" data-hfilter="${row.name.replaceAll('"', '&quot;')}">
                        ${row.name} (${row.count})
                      </button>
                    `
                      )
                      .join('')}
                  </div>

                  <div class="contrib-history-list">
                    ${
                      filteredHistory.length
                        ? filteredHistory
                            .map((h) => {
                              const stBadge =
                                h.status === 'pending'
                                  ? '<span class="contrib-hist-status is-pending">Chờ quản trị viên duyệt</span>'
                                  : h.status === 'rejected'
                                  ? '<span class="contrib-hist-status is-rejected">Đã từ chối</span>'
                                  : h.isCommunity
                                  ? `<span class="contrib-hist-status is-ai">Đã duyệt công khai · ${h.note}</span>`
                                  : `<span class="contrib-hist-status">${h.note}</span>`;
                              return `
                          <article class="contrib-history-row" data-hist-code="${h.code}">
                            <img src="${h.img}" alt="${h.title}" loading="lazy" />
                            <div class="contrib-history-info">
                              <div class="contrib-history-badges">
                                <span class="museum-code-inline">${h.code}</span>
                                <span class="contrib-hist-cat">${M.CAT_LABELS[h.cat] || "S'tiêng"}</span>
                                ${stBadge}
                              </div>
                              <h3>${h.title}</h3>
                              <div class="contrib-history-meta">
                                <span>Đóng góp bởi: <b>${h.author}</b></span>
                                <span>${h.date}${h.time ? ` lúc ${h.time}` : ''}</span>
                              </div>
                            </div>
                            <button type="button" class="rpg-chip-btn contrib-hist-view-btn">Xem ảnh →</button>
                          </article>
                        `;
                            })
                            .join('')
                        : `<p class="contrib-history-empty">Chưa có lượt đóng góp nào trong mục lọc này.</p>`
                    }
                  </div>
                </div>
              </section>

              <!-- PART 2: DEDICATED FEEDBACK & 1-5 STAR REVIEW SECTION -->
              <section id="gopYSection" class="reviews-dedicated-sec">
                <div class="reviews-grid">
                  <div class="contrib-panel">
                    <div class="contrib-panel-head">
                      <h2>2. Góp Ý &amp; Đánh Giá Trải Nghiệm</h2>
                      <span>Chỉ cần Tên &amp; Số sao</span>
                    </div>
                    <form id="reviewForm" class="contrib-form">
                      <label>
                        <span>Tên của bạn *</span>
                        <input type="text" id="revName" required maxlength="36" placeholder="Nhập tên bạn..." value="${user ? user.name.replaceAll('"', '&quot;') : ''}" />
                      </label>

                      <div>
                        <span class="star-label">Đánh giá mức độ hài lòng (1 – 5 sao):</span>
                        <div class="star-picker" id="starPicker" role="radiogroup" aria-label="Chọn từ 1 đến 5 sao">
                          ${[1, 2, 3, 4, 5]
                            .map(
                              (n) => `
                            <button type="button" class="star-btn ${n <= selectedStars ? 'is-on' : ''}" data-star="${n}" aria-label="${n} sao">★</button>
                          `
                            )
                            .join('')}
                          <span class="star-score-label" id="starScoreLabel">${selectedStars}/5 sao</span>
                        </div>
                      </div>

                      <label>
                        <span>Lời góp ý (không bắt buộc)</span>
                        <textarea id="revComment" rows="3" maxlength="320" placeholder="Chia sẻ cảm nhận về website, game 3D hoặc Bảo tàng thu nhỏ..."></textarea>
                      </label>

                      <button type="submit" class="btn-pill-crimson">Gửi Đánh Giá ★</button>
                    </form>
                    <div class="contrib-msg" id="reviewMsg"></div>
                  </div>

                  <!-- DEDICATED REVIEWS DISPLAY AREA -->
                  <div class="contrib-panel">
                    <div class="reviews-summary-bar">
                      <div>
                        <span class="reviews-avg-num">${avgStar} ★</span>
                        <small>Trung bình từ ${reviews.length} đánh giá</small>
                      </div>
                      <h2>Đánh Giá Từ Cộng Đồng</h2>
                    </div>
                    <div class="reviews-list">
                      ${reviews
                        .map(
                          (r) => `
                        <article class="review-item">
                          <div class="review-item-top">
                            <strong>${r.name}</strong>
                            <span class="review-stars-view" aria-label="${r.stars} sao">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span>
                          </div>
                          <p>${r.comment}</p>
                          <small>${r.date}</small>
                        </article>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </section>
        </div>
      `;

      // Bind Login
      document.getElementById('contribLoginForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await M.loginOrRegister(
          document.getElementById('loginName').value,
          document.getElementById('loginContact').value
        );
        if (!res.ok) {
          document.getElementById('loginMsg').textContent = res.error;
          return;
        }
        renderPage();
      });

      document.getElementById('btnContribLogout')?.addEventListener('click', () => {
        M.logout();
        pendingAI = null;
        renderPage();
      });

      document.getElementById('btnSaveGeminiKey')?.addEventListener('click', () => {
        M.setGeminiKey(document.getElementById('geminiKeyInput').value);
        const msg = document.getElementById('uploadMsg');
        msg.textContent = 'Đã lưu Gemini API Key trên trình duyệt.';
        msg.className = 'contrib-msg is-ok';
      });

      // File selection visual confirmation for mobile
      document.getElementById('contribFile')?.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        const info = document.getElementById('contribFileInfo');
        const msg = document.getElementById('uploadMsg');
        if (info) {
          info.textContent = f ? `Đã chọn: ${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)` : '';
        }
        if (f && msg) {
          msg.textContent = 'Ảnh đã sẵn sàng — bấm nút đỏ bên dưới để AI kiểm duyệt & làm rõ.';
          msg.className = 'contrib-msg is-ok';
        }
      });

      // Bind AI Photo Processing
      document.getElementById('contribUploadForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fileInp = document.getElementById('contribFile');
        const btnRun = document.getElementById('btnRunAI');
        const msg = document.getElementById('uploadMsg');
        const preview = document.getElementById('aiPreviewBox');
        const file = fileInp.files && fileInp.files[0];
        if (!file) {
          msg.textContent = 'Vui lòng chọn 1 bức ảnh từ điện thoại hoặc máy tính trước khi bấm!';
          msg.className = 'contrib-msg is-err';
          return;
        }

        if (btnRun) {
          btnRun.disabled = true;
          btnRun.textContent = 'AI đang xử lý & làm rõ ảnh...';
        }
        msg.textContent = 'AI đang kiểm duyệt nội dung, làm rõ nét ảnh và viết mô tả...';
        msg.className = 'contrib-msg';
        preview.hidden = true;

        try {
          const cat = document.getElementById('contribCat').value;
          const hint = document.getElementById('contribHint').value;
          const res = await M.processPhotoWithAI(file, cat, hint);
          if (!res.approved) {
            msg.textContent = `Không đạt bộ lọc AI: ${res.reason}`;
            msg.className = 'contrib-msg is-err';
            return;
          }

          pendingAI = { cat, ...res };
          msg.textContent = `Đã qua bộ lọc (${res.aiEngine}). Kiểm tra ảnh bên dưới rồi bấm Xác Nhận Gửi Ảnh.`;
          msg.className = 'contrib-msg is-ok';

          preview.hidden = false;
          preview.innerHTML = `
            <div class="ai-compare-grid">
              <div>
                <span>Ảnh gốc (${res.width}×${res.height})</span>
                <img src="${res.origDataUrl}" alt="Ảnh gốc" />
              </div>
              <div>
                <span>Sau khi AI làm rõ nét</span>
                <img src="${res.enhancedDataUrl}" alt="Ảnh đã làm rõ" />
              </div>
            </div>
            <div class="ai-meta-edit">
              <div class="ai-step2-banner">
                <strong>Bước cuối — Chưa gửi lên danh sách duyệt:</strong> Kiểm tra lại tiêu đề, mô tả rồi bấm nút bên dưới để lưu!
              </div>
              <label>
                <span>Tiêu đề hiện vật:</span>
                <input type="text" id="aiTitleEdit" value="${res.title.replaceAll('"', '&quot;')}" maxlength="64" />
              </label>
              <label>
                <span>Miêu tả súc tích do AI đề xuất:</span>
                <textarea id="aiDescEdit" rows="2" maxlength="200">${res.description}</textarea>
              </label>
              <button type="button" class="btn-pill-crimson" id="btnPublishMuseum" style="width:100%;">${srv.aiAutoApprove ? 'Xác Nhận Gửi &amp; AI Tự Duyệt Công Khai' : 'Xác Nhận Gửi Ảnh Vào Danh Sách Chờ Duyệt'}</button>
              <div class="contrib-msg" id="publishMsg"></div>
            </div>
          `;
          setTimeout(() => document.getElementById('btnPublishMuseum')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);

          document.getElementById('btnPublishMuseum').addEventListener('click', async () => {
            const btnPub = document.getElementById('btnPublishMuseum');
            const pMsg = document.getElementById('publishMsg');
            if (btnPub) {
              btnPub.disabled = true;
              btnPub.textContent = 'Đang gửi lên Cơ sở dữ liệu...';
            }
            if (pMsg) {
              pMsg.textContent = 'Đang lưu ảnh vào Cơ sở dữ liệu...';
              pMsg.className = 'contrib-msg';
            }
            try {
              const pub = await M.publishContribution({
                cat: pendingAI.cat,
                title: document.getElementById('aiTitleEdit').value.trim() || pendingAI.title,
                desc: document.getElementById('aiDescEdit').value.trim() || pendingAI.description,
                enhancedDataUrl: pendingAI.enhancedDataUrl,
                aiEngine: pendingAI.aiEngine,
                aiReason: pendingAI.aiReason || ''
              });
              if (pub.ok) {
                const wasAuto = Boolean(pub.autoApproved);
                pendingAI = null;
                historyFilter = 'all';
                renderPage();
                const um = document.getElementById('uploadMsg');
                if (um) {
                  um.innerHTML = wasAuto
                    ? `<b>AI đã tự động duyệt &amp; đăng công khai</b> hiện vật mã <b>${pub.item.code}</b>! Tất cả mọi người đều đã xem được trong <a href="#bao-tang" style="text-decoration:underline;color:var(--crimson);">Bảo tàng thu nhỏ →</a>`
                    : `Đã lưu vào Cơ sở dữ liệu (mã <b>${pub.item.code}</b> — trạng thái <b>Chờ duyệt</b>). Khi quản trị viên duyệt tại <a href="#quan-tri" style="text-decoration:underline;color:var(--crimson);">Khu nội bộ duyệt ảnh</a>, tất cả mọi người sẽ thấy ảnh trong Bảo tàng!`;
                  um.className = 'contrib-msg is-ok';
                  um.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              } else {
                if (btnPub) {
                  btnPub.disabled = false;
                  btnPub.textContent = srv.aiAutoApprove ? 'Xác Nhận Gửi & AI Tự Duyệt Công Khai' : 'Xác Nhận Gửi Ảnh Vào Danh Sách Chờ Duyệt';
                }
                const errText = pub.error || 'Không thể gửi ảnh lên cơ sở dữ liệu.';
                if (pMsg) {
                  pMsg.textContent = errText;
                  pMsg.className = 'contrib-msg is-err';
                }
                msg.textContent = errText;
                msg.className = 'contrib-msg is-err';
              }
            } catch (pubErr) {
              if (btnPub) {
                btnPub.disabled = false;
                btnPub.textContent = srv.aiAutoApprove ? 'Xác Nhận Gửi & AI Tự Duyệt Công Khai' : 'Xác Nhận Gửi Ảnh Vào Danh Sách Chờ Duyệt';
              }
              const errText = pubErr?.message || 'Lỗi kết nối khi gửi ảnh, vui lòng thử lại.';
              if (pMsg) {
                pMsg.textContent = errText;
                pMsg.className = 'contrib-msg is-err';
              }
            }
          });
        } catch (err) {
          msg.textContent = err.message || 'Có lỗi khi xử lý ảnh.';
          msg.className = 'contrib-msg is-err';
        } finally {
          if (btnRun) {
            btnRun.disabled = false;
            btnRun.textContent = 'Chạy AI Lọc, Làm Rõ & Tạo Mô Tả';
          }
        }
      });

      // Bind History filter pills & click-to-preview
      appMain.querySelectorAll('[data-hfilter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          historyFilter = btn.getAttribute('data-hfilter');
          renderPage();
        });
      });

      appMain.querySelectorAll('[data-hist-code]').forEach((row) => {
        row.addEventListener('click', () => openHistoryExhibitModal(row.getAttribute('data-hist-code')));
      });

      // Bind 1-5 Star Picker & Review Form
      appMain.querySelectorAll('[data-star]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedStars = Number(btn.getAttribute('data-star'));
          appMain.querySelectorAll('[data-star]').forEach((b) => {
            b.classList.toggle('is-on', Number(b.getAttribute('data-star')) <= selectedStars);
          });
          const lbl = document.getElementById('starScoreLabel');
          if (lbl) lbl.textContent = `${selectedStars}/5 sao`;
        });
      });

      document.getElementById('reviewForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('revName').value;
        const cmt = document.getElementById('revComment').value;
        const res = await M.addReview(name, selectedStars, cmt);
        if (!res.ok) {
          const rm = document.getElementById('reviewMsg');
          rm.textContent = res.error;
          rm.className = 'contrib-msg is-err';
          return;
        }
        renderPage();
        const rm = document.getElementById('reviewMsg');
        if (rm) {
          rm.textContent = '✓ Cảm ơn bạn! Đánh giá đã được lưu vào Cơ sở dữ liệu chung.';
          rm.className = 'contrib-msg is-ok';
        }
      });
    };

    renderPage();
    if (M.syncFromServer) {
      M.syncFromServer().then((ok) => {
        if (!ok || !((location.hash || '').includes('dong-gop') || (location.hash || '').includes('gop-y'))) return;
        const hasChosenFile = Boolean(document.getElementById('contribFile')?.files?.length);
        const isTyping = Boolean(document.activeElement && appMain.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement.tagName));
        if (pendingAI || hasChosenFile || isTyping) return;
        renderPage();
        if (focusSection === 'gop-y') {
          document.getElementById('gopYSection')?.scrollIntoView({ behavior: 'smooth' });
        } else if (focusSection === 'lich-su') {
          document.getElementById('lichSuDongGopSection')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
    if (focusSection === 'gop-y') {
      setTimeout(() => document.getElementById('gopYSection')?.scrollIntoView({ behavior: 'smooth' }), 60);
    } else if (focusSection === 'lich-su') {
      setTimeout(() => document.getElementById('lichSuDongGopSection')?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  }

  // =========================================================================
  // PAGE 8: KHU VỰC NỘI BỘ DUYỆT ẢNH (#quan-tri)
  // =========================================================================
  function renderAdminModeration() {
    const M = window.BOMBO_MUSEUM;
    if (!M) return;

    let activeTab = 'pending';
    let revFilter = 'all';
    let queueData = { pending: [], reviewed: [], aiAutoApprove: false };
    let loading = false;
    let statusMsg = '';
    let statusType = '';

    const loadAndRender = async () => {
      if (M.syncFromServer) await M.syncFromServer();
      const sess = M.getAdminSession();
      if (sess) {
        loading = true;
        renderView();
        const res = await M.getAdminQueue();
        loading = false;
        if (res && res.ok) {
          queueData = {
            pending: res.pending || [],
            reviewed: res.reviewed || [],
            aiAutoApprove: Boolean(res.aiAutoApprove)
          };
        } else {
          statusMsg = (res && res.error) || 'Không tải được hàng đợi duyệt ảnh.';
          statusType = 'is-err';
        }
      }
      renderView();
    };

    const renderView = () => {
      const sess = M.getAdminSession();
      const srv = M.getServerStatus();
      const isLocalHost = ['localhost', '127.0.0.1'].includes(location.hostname);

      appMain.innerHTML = `
        <div class="view-enter">
          <section class="contrib-page-sec">
            <div class="container">
              <div class="contrib-header">
                <div>
                  <h1 class="display-heading-coral">Khu Vực Nội Bộ Duyệt Ảnh</h1>
                  <p class="contrib-sub">
                    Kiểm tra các bức ảnh cộng đồng gửi lên sau bước lọc AI. Khi bấm <b>Duyệt lên Bảo tàng</b>, ảnh sẽ được lưu công khai vào Cơ sở dữ liệu để tất cả người dùng cùng xem.
                  </p>
                  <div class="contrib-db-status ${srv.connected ? 'is-online' : 'is-local'}">
                    <span>${srv.connected ? 'Đã kết nối CSDL chung' : 'Đang chạy bộ nhớ tạm local'}: <b>${srv.dbMode.toUpperCase()}</b></span>
                    <span>· ${srv.geminiConfigured ? 'Gemini Vision AI sẵn sàng' : 'Đang dùng bộ lọc kỹ thuật + Pillow CV'}</span>
                  </div>
                </div>
                <div class="contrib-header-btns">
                  <a href="#dong-gop" class="btn-pill-outline-crimson">← Về trang Đóng góp</a>
                  <a href="#bao-tang" class="btn-pill-outline-crimson">Xem Bảo tàng công khai</a>
                </div>
              </div>

              ${
                !sess
                  ? `
                <div class="contrib-panel admin-login-card">
                  <div class="contrib-panel-head">
                    <h2>Đăng Nhập Quản Trị Viên</h2>
                    <span>Quyền duyệt nội bộ</span>
                  </div>
                  <p class="contrib-hint-p">
                    Nhập tên thành viên ban quản trị và mã truy cập nội bộ (${isLocalHost ? 'mặc định local: <code>stiengbombo2026</code>' : 'cấu hình trong biến môi trường <code>ADMIN_PASSCODE</code>'}).
                  </p>
                  <form id="adminLoginForm" class="contrib-form">
                    <label>
                      <span>Tên người duyệt *</span>
                      <input type="text" id="adminNameInp" required maxlength="40" placeholder="Ví dụ: Nguyễn Ngọc Quỳnh Châu" />
                    </label>
                    <label>
                      <span>Mã truy cập nội bộ *</span>
                      <input type="password" id="adminPassInp" required placeholder="Nhập mã truy cập..." />
                    </label>
                    <button type="submit" class="btn-pill-crimson">Mở Bảng Duyệt Ảnh →</button>
                  </form>
                  <div class="contrib-msg ${statusType}" id="adminMsg">${statusMsg}</div>
                </div>
              `
                  : `
                <div class="contrib-panel">
                  <div class="contrib-user-bar">
                    <div>
                      <strong>Đang duyệt dưới tên: ${sess.adminName}</strong>
                      <small>${queueData.pending.length} ảnh chờ duyệt · ${queueData.reviewed.length} lượt trong lịch sử duyệt</small>
                    </div>
                    <div class="contrib-header-btns">
                      <button type="button" class="rpg-chip-btn" id="btnAdminRefresh">Làm mới</button>
                      <button type="button" class="rpg-chip-btn" id="btnAdminLogout">Đăng xuất</button>
                    </div>
                  </div>

                  <!-- AI AUTO-APPROVE TOGGLE CARD -->
                  <div class="admin-auto-box ${queueData.aiAutoApprove ? 'is-on' : ''}">
                    <div class="admin-auto-info">
                      <strong>Cho phép AI tự duyệt ảnh lên Bảo tàng</strong>
                      <p>
                        ${
                          queueData.aiAutoApprove
                            ? 'ĐANG BẬT: Ảnh đạt kiểm duyệt AI sẽ tự động lên Bảo tàng công khai ngay cho tất cả mọi người xem và lưu vào Lịch sử duyệt.'
                            : 'ĐANG TẮT: Mọi ảnh khách gửi đều giữ ở hàng đợi Chờ duyệt để quản trị viên xem xét trước khi công khai.'
                        }
                      </p>
                    </div>
                    <button type="button" class="admin-switch-btn ${queueData.aiAutoApprove ? 'is-on' : ''}" id="btnToggleAiAuto" role="switch" aria-checked="${queueData.aiAutoApprove}">
                      <span class="admin-switch-knob"></span>
                      <span class="admin-switch-txt">${queueData.aiAutoApprove ? 'ĐANG BẬT' : 'ĐANG TẮT'}</span>
                    </button>
                  </div>

                  <div class="filter-pills" style="margin-bottom:18px;">
                    <button type="button" class="filter-pill ${activeTab === 'pending' ? 'is-active' : ''}" data-atab="pending">
                      Ảnh chờ duyệt (${queueData.pending.length})
                    </button>
                    <button type="button" class="filter-pill ${activeTab === 'reviewed' ? 'is-active' : ''}" data-atab="reviewed">
                      Lịch sử duyệt ảnh (${queueData.reviewed.length})
                    </button>
                  </div>

                  ${statusMsg ? `<div class="contrib-msg ${statusType}" style="margin-bottom:14px;">${statusMsg}</div>` : ''}

                  ${
                    loading
                      ? '<p class="contrib-history-empty">Đang tải dữ liệu từ cơ sở dữ liệu...</p>'
                      : activeTab === 'pending'
                      ? queueData.pending.length
                        ? `<div class="admin-queue-list">
                            ${queueData.pending
                              .map(
                                (item) => `
                              <article class="admin-item-card" data-acode="${item.code}">
                                <div class="admin-item-media">
                                  <img src="${item.img}" alt="${item.title}" />
                                  <span class="museum-code-pill">${item.code}</span>
                                </div>
                                <div class="admin-item-body">
                                  <div class="contrib-history-badges">
                                    <span class="contrib-hist-status is-pending">Chờ duyệt</span>
                                    <span class="contrib-hist-status is-ai">${item.aiEngine || 'Bộ lọc ảnh'}</span>
                                  </div>
                                  <div class="contrib-history-meta" style="margin:6px 0 10px;">
                                    <span>Người gửi: <b>${item.author}</b> (${item.authorContact || ''})</span>
                                    <span>${item.date || ''}${item.time ? ` lúc ${item.time}` : ''}</span>
                                  </div>
                                  ${item.aiReason ? `<p class="admin-ai-note">Đánh giá chất lượng: ${item.aiReason}</p>` : ''}
                                  <div class="admin-edit-grid">
                                    <label>
                                      <span>Mục trưng bày:</span>
                                      <select class="adm-cat">
                                        ${Object.entries(M.CAT_LABELS)
                                          .filter(([k]) => k !== 'all')
                                          .map(([k, v]) => `<option value="${k}" ${item.cat === k ? 'selected' : ''}>${v}</option>`)
                                          .join('')}
                                      </select>
                                    </label>
                                    <label>
                                      <span>Tiêu đề hiện vật:</span>
                                      <input type="text" class="adm-title" value="${(item.title || '').replaceAll('"', '&quot;')}" maxlength="80" />
                                    </label>
                                  </div>
                                  <label class="admin-desc-label">
                                    <span>Mô tả bảo tàng (có thể sửa gọn lại trước khi duyệt):</span>
                                    <textarea class="adm-desc" rows="2" maxlength="320">${item.desc || ''}</textarea>
                                  </label>
                                  <div class="admin-item-actions">
                                    <button type="button" class="btn-admin-approve" data-act="approve" data-code="${item.code}">Duyệt lên Bảo tàng</button>
                                    <button type="button" class="btn-admin-reject" data-act="reject" data-code="${item.code}">Từ chối</button>
                                  </div>
                                </div>
                              </article>
                            `
                              )
                              .join('')}
                          </div>`
                        : '<p class="contrib-history-empty">Hiện không còn bức ảnh nào đang chờ duyệt.</p>'
                      : (() => {
                          const allRev = queueData.reviewed;
                          const manualCount = allRev.filter((x) => x.status === 'approved' && !(x.reviewedBy || '').includes('AI Tự Duyệt')).length;
                          const aiCount = allRev.filter((x) => x.status === 'approved' && (x.reviewedBy || '').includes('AI Tự Duyệt')).length;
                          const rejCount = allRev.filter((x) => x.status === 'rejected').length;
                          const shownRev = allRev.filter((x) => {
                            if (revFilter === 'manual') return x.status === 'approved' && !(x.reviewedBy || '').includes('AI Tự Duyệt');
                            if (revFilter === 'ai') return x.status === 'approved' && (x.reviewedBy || '').includes('AI Tự Duyệt');
                            if (revFilter === 'rejected') return x.status === 'rejected';
                            return true;
                          });
                          return `
                            <div class="filter-pills" style="margin-bottom:14px;">
                              <button type="button" class="filter-pill ${revFilter === 'all' ? 'is-active' : ''}" data-rfilter="all">Tất cả (${allRev.length})</button>
                              <button type="button" class="filter-pill ${revFilter === 'manual' ? 'is-active' : ''}" data-rfilter="manual">Admin duyệt (${manualCount})</button>
                              <button type="button" class="filter-pill ${revFilter === 'ai' ? 'is-active' : ''}" data-rfilter="ai">AI tự duyệt (${aiCount})</button>
                              <button type="button" class="filter-pill ${revFilter === 'rejected' ? 'is-active' : ''}" data-rfilter="rejected">Đã từ chối (${rejCount})</button>
                            </div>
                            ${
                              shownRev.length
                                ? `<div class="admin-queue-list">
                                    ${shownRev
                                      .map((item) => {
                                        const isAiRev = item.status === 'approved' && (item.reviewedBy || '').includes('AI Tự Duyệt');
                                        const revBadge =
                                          item.status === 'rejected'
                                            ? '<span class="contrib-hist-status is-rejected">Đã từ chối</span>'
                                            : isAiRev
                                            ? '<span class="contrib-hist-status is-ai-auto">AI tự duyệt công khai</span>'
                                            : '<span class="contrib-hist-status is-ai">Admin duyệt công khai</span>';
                                        return `
                                        <article class="admin-item-card admin-item-card--compact" data-acode="${item.code}">
                                          <div class="admin-item-media">
                                            <img src="${item.img}" alt="${item.title}" />
                                            <span class="museum-code-pill">${item.code}</span>
                                          </div>
                                          <div class="admin-item-body">
                                            <div class="contrib-history-badges">
                                              ${revBadge}
                                              <span class="contrib-hist-cat">${M.CAT_LABELS[item.cat] || ''}</span>
                                            </div>
                                            <h3>${item.title}</h3>
                                            <p>${item.desc}</p>
                                            <div class="contrib-history-meta" style="margin:6px 0 10px;">
                                              <span>Gửi bởi: <b>${item.author}</b> (${item.date || ''}${item.time ? ` lúc ${item.time}` : ''})</span>
                                              <span>Duyệt bởi: <b>${item.reviewedBy || 'Quản trị viên'}</b> · ${item.reviewedAt || ''}</span>
                                            </div>
                                            <div class="admin-item-actions">
                                              ${
                                                item.status !== 'approved'
                                                  ? `<button type="button" class="btn-admin-approve" data-act="approve" data-code="${item.code}">Duyệt lại lên Bảo tàng</button>`
                                                  : `<button type="button" class="btn-admin-reject" data-act="reject" data-code="${item.code}">Gỡ khỏi Bảo tàng</button>`
                                              }
                                            </div>
                                          </div>
                                        </article>
                                      `;
                                      })
                                      .join('')}
                                  </div>`
                                : '<p class="contrib-history-empty">Chưa có lượt duyệt nào khớp bộ lọc này.</p>'
                            }
                          `;
                        })()
                  }
                </div>
              `
              }
            </div>
          </section>
        </div>
      `;

      document.getElementById('adminLoginForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await M.loginAdmin(
          document.getElementById('adminPassInp').value,
          document.getElementById('adminNameInp').value
        );
        if (!res.ok) {
          statusMsg = res.error;
          statusType = 'is-err';
          renderView();
          return;
        }
        statusMsg = '';
        await loadAndRender();
      });

      document.getElementById('btnAdminLogout')?.addEventListener('click', () => {
        M.logoutAdmin();
        statusMsg = '';
        renderView();
      });

      document.getElementById('btnAdminRefresh')?.addEventListener('click', () => loadAndRender());

      appMain.querySelectorAll('[data-atab]').forEach((b) => {
        b.addEventListener('click', () => {
          activeTab = b.getAttribute('data-atab');
          renderView();
        });
      });

      appMain.querySelectorAll('[data-rfilter]').forEach((b) => {
        b.addEventListener('click', () => {
          revFilter = b.getAttribute('data-rfilter');
          renderView();
        });
      });

      document.getElementById('btnToggleAiAuto')?.addEventListener('click', async () => {
        const nextVal = !queueData.aiAutoApprove;
        const btnT = document.getElementById('btnToggleAiAuto');
        if (btnT) btnT.disabled = true;
        const res = await M.setAiAutoApprove(nextVal);
        if (res && res.ok) {
          queueData.aiAutoApprove = Boolean(res.aiAutoApprove);
          statusMsg = queueData.aiAutoApprove
            ? 'Đã BẬT chế độ AI tự duyệt — ảnh qua bộ lọc AI sẽ lên thẳng Bảo tàng công khai.'
            : 'Đã TẮT AI tự duyệt — ảnh mới sẽ chờ quản trị viên duyệt thủ công.';
          statusType = 'is-ok';
          renderView();
        } else {
          if (btnT) btnT.disabled = false;
          statusMsg = (res && res.error) || 'Không thể lưu cài đặt AI tự duyệt.';
          statusType = 'is-err';
          renderView();
        }
      });

      appMain.querySelectorAll('[data-act]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const code = btn.getAttribute('data-code');
          const action = btn.getAttribute('data-act');
          const card = btn.closest('[data-acode]');
          const cat = card?.querySelector('.adm-cat')?.value;
          const title = card?.querySelector('.adm-title')?.value?.trim();
          const desc = card?.querySelector('.adm-desc')?.value?.trim();
          btn.disabled = true;
          const res = await M.submitAdminDecision({ code, action, cat, title, desc });
          if (res && res.ok) {
            statusMsg =
              action === 'approve'
                ? `Đã duyệt ảnh ${code} lên Bảo tàng thu nhỏ — tất cả mọi người đều đã xem được.`
                : `Đã chuyển ảnh ${code} sang trạng thái từ chối.`;
            statusType = 'is-ok';
            await loadAndRender();
          } else {
            btn.disabled = false;
            statusMsg = (res && res.error) || 'Không cập nhật được trạng thái duyệt.';
            statusType = 'is-err';
            renderView();
          }
        });
      });
    };

    loadAndRender();
  }

  // =========================================================================
  // ROUTER (supports both new 1:1 #villages/* and legacy #di-san/* hashes)
  // =========================================================================
  function route() {
    cleanupView();
    closeMobileDrawer();

    const raw = (location.hash || '#home').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    const head = parts[0] || 'home';

    if ((head === 'villages' || head === 'di-san') && parts[1]) {
      updateNavState('villages');
      renderDetail(parts[1]);
    } else if (head === 'villages' || head === 'di-san') {
      updateNavState('villages');
      renderVillages();
    } else if (head === 'nhap-vai' || head === 'game') {
      updateNavState('nhap-vai');
      renderVillageRPG(parts[1]);
    } else if (head === 'bao-tang' || head === 'museum') {
      updateNavState('bao-tang');
      renderMuseum();
    } else if (head === 'kho-video' || head === 'videos') {
      updateNavState('kho-video');
      renderVideoVault();
    } else if (head === 'dong-gop' || head === 'gop-y') {
      updateNavState('dong-gop');
      renderContribute(head === 'gop-y' ? 'gop-y' : parts[1]);
    } else if (head === 'quan-tri' || head === 'admin') {
      updateNavState('dong-gop');
      renderAdminModeration();
    } else if (head === 'gioi-thieu' || head === 've-bom-bo') {
      updateNavState('gioi-thieu');
      renderAbout();
    } else if (head === 'bai-viet' || head === 'cau-chuyen') {
      updateNavState('bai-viet');
      renderArticles();
    } else {
      updateNavState('home');
      renderHome();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  mobileMenuBtn.addEventListener('click', () => {
    const open = mobileDrawer.hidden;
    mobileDrawer.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  });

  function initVisitTracker() {
    const elTotal = document.getElementById('visitTotalCount');
    if (!elTotal) return;

    let sid = '';
    let isNewVisit = false;
    try {
      sid = sessionStorage.getItem('sbb_visit_sid') || '';
      if (!sid) {
        sid =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem('sbb_visit_sid', sid);
      }
      isNewVisit = !sessionStorage.getItem('sbb_visit_counted');
    } catch (_err) {
      sid = `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      isNewVisit = true;
    }

    const applyStats = (data) => {
      if (!data || !data.ok) return;
      elTotal.textContent = `${Number(data.totalVisits || 3812).toLocaleString('vi-VN')} lượt`;
    };

    fetch('/api/visits/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sid, isNewVisit: Boolean(isNewVisit) })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok) {
          if (isNewVisit) {
            try {
              sessionStorage.setItem('sbb_visit_counted', '1');
            } catch (_err) {}
          }
          applyStats(data);
        }
      })
      .catch(() => {});
  }

  window.addEventListener('hashchange', route);
  route();
  initVisitTracker();
})();
