/* ==========================================================================
   SÓC BOM BO — NHỊP LÀNG 3D (REAL-TIME THREE.JS CULTURAL VILLAGE RPG)
   Third-person 3D interactive village roleplay & realistic S'tiêng craft quests:
     1. 'nha-dai'     — Dựng & giữ lửa nhà dài nền đất trệt (không chân sàn)
     2. 'det-tho-cam' — Dệt khung cửi buộc lưng, mở thanh go, luồn con thoi & dập sợi
     3. 'gia-gao'     — Giã gạo chày đôi nhịp 3 phách "Cắc – Cùm – Cum" & sẩy trấu nia tre
     4. 'ruou-can'    — Chế biến men lá vỏ cây Tôm cray năng & nghi thức khai ché Đ'rắp S'lung
     5. 'dan-gui'     — Chuốt lồ ô tươi 2 năm tuổi, đan gùi Sah & hong khói gác bếp
     6. 'cong-chieng' — Diễn tấu bộ 6 chiêng bằng S'tiêng (ngân mở & hãm âm tay trái)
   Zero combat, persistent localStorage multi-profile save, Day/Night torchlight mode.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'stieng_bombo_rpg_v2';
  const AUDIO = window.BOMBO_AUDIO;
  const DATA = window.BOMBO_DATA;

  const STATIONS = [
    {
      id: 'nha-dai',
      name: "Dựng & Giữ Lửa Nhà Dài Trệt",
      place: 'Nhà Dài Trung Tâm',
      npc: "Già làng Điểu K'Bốt",
      badge: 'Kiến trúc S\'tiêng Bù Lơ',
      x: 0,
      z: -6.8,
      interactZ: -4.3,
      xp: 115,
      riceGold: 55,
      rep: 16,
      npcColor: 0x7a1c24,
      desc: 'Đầm nền đất đỏ không chân, buộc mây kèo chữ A, lợp tranh sát đất & nhóm bếp',
      cultureNote:
        "Người S'tiêng vùng đồi cao đất đỏ Sóc Bom Bo làm nhà dài trệt sát mặt đất (không kê chân sàn) với hai mái cỏ tranh buông thấp chống gió lạnh và vòm cửa tam giác chính giữa."
    },
    {
      id: 'det-tho-cam',
      name: 'Dệt Thổ Cẩm Khung Cửi Lưng',
      place: 'Hiên Khung Cửi Lưng',
      npc: "Nghệ nhân Thị H'Hương",
      badge: 'Di sản Quốc gia · 375/QĐ',
      x: -7.8,
      z: -2.4,
      interactZ: -0.5,
      xp: 110,
      riceGold: 50,
      rep: 15,
      npcColor: 0x9e1b24,
      desc: 'Đạp căng giàn sợi, nâng thanh go tách sợi, phóng con thoi màu rừng & dập khít vải',
      cultureNote:
        "Khung cửi buộc lưng giúp phụ nữ S'tiêng dùng chính tấm lưng và đôi bàn chân điều tiết sức căng hàng trăm sợi dọc, dệt nên hoa văn kỷ hà chàm đen – đỏ – xanh lục."
    },
    {
      id: 'gia-gao',
      name: 'Giã Gạo Chày Tay & Sẩy Nia',
      place: 'Sân Giã Gạo Đuốc Lồ Ô',
      npc: 'Nghệ nhân Điểu Thị Mai',
      badge: 'Dấu son lịch sử 1965',
      x: 7.8,
      z: -2.4,
      interactZ: -0.5,
      xp: 105,
      riceGold: 50,
      rep: 15,
      npcColor: 0x24593a,
      desc: 'Phối nhịp chày đôi "Cắc – Cùm – Cum" trên cối Tơ-pal và hất nia tre đón gió sẩy trấu',
      cultureNote:
        "Tiếng 'cắc' vang lên khi gõ nhẹ chày vào thành cối báo nhịp, tiếp nối hai cú giã sâu 'cùm – cum' luân phiên của đôi chày tay — âm thanh làm nên bản hùng ca Sóc Bom Bo 1965."
    },
    {
      id: 'ruou-can',
      name: "Ủ Rượu Cần Đ'rắp S'lung",
      place: 'Gian Ché Cổ',
      npc: 'Già làng Điểu Đố',
      badge: 'Di sản Quốc gia',
      x: -7.2,
      z: 4.5,
      interactZ: 2.7,
      xp: 95,
      riceGold: 45,
      rep: 14,
      npcColor: 0x8a4820,
      desc: 'Chọn vỏ cây Tôm cray năng giã men, ủ cơm nếp trấu sạch, gài tre & đong cang nước suối',
      cultureNote:
        "Rượu cần Đ'rắp S'lung của người S'tiêng lên men tự nhiên từ vỏ cây rừng Tôm cray năng và nếp rẫy, khi khai ché đong nước suối bằng cang mời khách quý quanh bếp lửa."
    },
    {
      id: 'dan-gui',
      name: 'Chuốt Lồ Ô Tươi & Đan Gùi Sah',
      place: 'Xưởng Đan Gùi Lồ Ô',
      npc: "Nghệ nhân Điểu K'Lâm",
      badge: 'Di sản Quốc gia · 479/QĐ',
      x: 0,
      z: 5.8,
      interactZ: 3.9,
      xp: 115,
      riceGold: 55,
      rep: 16,
      npcColor: 0x3b6032,
      desc: 'Chọn lồ ô 2 năm tuổi, vót nan tươi, đan đáy – thân – vành mây & hong khói gác bếp',
      cultureNote:
        "Khác nhiều nơi phơi khô tre trước khi đan, người S'tiêng chuốt và đan ngay lúc cây lồ ô 2 năm tuổi còn tươi dẻo, sau khi hoàn thiện mới treo gác bếp hong khói chống mối mọt."
    },
    {
      id: 'cong-chieng',
      name: 'Diễn Tấu Bộ 6 Chiêng Bằng',
      place: 'Sân Hội Cồng Chiêng',
      npc: 'Đội trưởng Điểu Sơn',
      badge: 'Âm nhạc đại ngàn',
      x: 7.2,
      z: 4.5,
      interactZ: 2.7,
      xp: 125,
      riceGold: 60,
      rep: 18,
      npcColor: 0x4b2c5e,
      desc: 'Lắng nghe và đánh đối đáp trên bộ 6 chiêng bằng kết hợp kỹ thuật hãm âm tay trái',
      cultureNote:
        "Bộ 6 chiêng bằng không núm của người S'tiêng phân vai từ Chiêng Mẹ trầm hùng đến Chiêng Út thanh thoát; lòng bàn tay trái áp mặt sau chiêng tạo tiếng ngắt gọn đầy biến hóa."
    }
  ];

  // =========================================================================
  // PROCEDURAL TEXTURES FOR THE 3D VILLAGE WORLD
  // =========================================================================
  const RPG_TEX = {};
  function getTex(key, w, h, rx, ry, fn) {
    if (RPG_TEX[key]) return RPG_TEX[key];
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.encoding = THREE.sRGBEncoding;
    RPG_TEX[key] = t;
    return t;
  }

  function texVillageGround() {
    return getTex('vground', 512, 512, 1, 1, (ctx, w, h) => {
      // Lush Sóc Bom Bo highland grass base
      ctx.fillStyle = '#5B873B';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.fillStyle = i % 3 === 0 ? '#699944' : i % 3 === 1 ? '#4E7631' : '#74A44D';
        ctx.fillRect(x, y, 2.5, 2.5);
      }

      // Red-basalt Sóc Bom Bo dirt footpaths radiating from center plaza (256, 256)
      const drawPath = (pts, width) => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#8F5838';
        ctx.lineWidth = width + 8;
        ctx.beginPath();
        pts.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();

        ctx.strokeStyle = '#B8784E';
        ctx.lineWidth = width;
        ctx.beginPath();
        pts.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
      };

      // North-South & East-West village trails connecting all 6 stations
      drawPath([[256, 95], [256, 405]], 34);
      drawPath([[92, 205], [256, 256], [420, 205]], 30);
      drawPath([[104, 345], [256, 256], [408, 345]], 30);
      drawPath([[104, 345], [256, 375], [408, 345]], 24);

      // Central compacted basalt village courtyard circle
      ctx.fillStyle = '#9A603E';
      ctx.beginPath();
      ctx.arc(256, 256, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#BA7B52';
      ctx.beginPath();
      ctx.arc(256, 256, 50, 0, Math.PI * 2);
      ctx.fill();

      // Subtle pebbles along paths
      for (let i = 0; i < 450; i++) {
        ctx.fillStyle = 'rgba(72, 38, 20, 0.25)';
        ctx.beginPath();
        ctx.arc(80 + Math.random() * 352, 80 + Math.random() * 340, 1.5 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function texRpgThatch() {
    return getTex('rpgthatch', 256, 256, 3, 2, (ctx, w, h) => {
      ctx.fillStyle = '#B58445';
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 10; r++) {
        ctx.fillStyle = 'rgba(65, 38, 14, 0.28)';
        ctx.fillRect(0, (r / 10) * h, w, 4);
      }
      const cols = ['#CFA262', '#9D6E34', '#DFB97A', '#7E5422'];
      for (let i = 0; i < 800; i++) {
        ctx.strokeStyle = cols[i % cols.length];
        ctx.lineWidth = 1.4;
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 3, y + 18);
        ctx.stroke();
      }
    });
  }

  function texRpgBamboo() {
    return getTex('rpgbamboo', 128, 128, 3, 2, (ctx, w, h) => {
      ctx.fillStyle = '#A87B43';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 16) {
          ctx.fillStyle = ((x + y) / 16) % 2 === 0 ? '#C79B5E' : '#8A5E2D';
          ctx.fillRect(x + 1, y + 1, 14, 14);
        }
      }
    });
  }

  function texRpgBrocade() {
    return getTex('rpgbrocade', 128, 128, 1, 1, (ctx, w, h) => {
      ctx.fillStyle = '#181416';
      ctx.fillRect(0, 0, w, h);
      [20, 62, 100].forEach((y, idx) => {
        ctx.fillStyle = idx === 1 ? '#1C7840' : '#A81E24';
        ctx.fillRect(0, y, w, 18);
        ctx.fillStyle = '#F5ECD8';
        for (let x = 8; x < w; x += 16) {
          ctx.fillRect(x - 3, y + 6, 6, 6);
        }
      });
    });
  }

  // =========================================================================
  // PERSISTENT SAVE DATA MANAGER
  // =========================================================================
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && Array.isArray(raw.players) && raw.players.length) return raw;
    } catch (_) {}
    return {
      active: 'p-1',
      sound: true,
      night: false,
      players: [
        {
          id: 'p-1',
          name: 'Cư dân mới',
          xp: 0,
          riceGold: 0,
          rep: 0,
          counts: {},
          best: {}
        }
      ]
    };
  }

  function writeSave(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  // Subtle wooden UI feedback chime when BOMBO_AUDIO isn't used directly
  function uiChime(freq = 440, dur = 0.16) {
    if (!AUDIO) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window.__rpgAC) window.__rpgAC = new AC();
      const ctx = window.__rpgAC;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + dur);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  // =========================================================================
  // MAIN 3D VILLAGE RPG CONTROLLER
  // =========================================================================
  class BomboVillageRPG {
    constructor(rootEl) {
      this.root = rootEl;
      this.destroyed = false;
      this.db = loadSave();
      this.player = this.db.players.find((p) => p.id === this.db.active) || this.db.players[0];

      this.keys = new Set();
      this.playerPos = new THREE.Vector3(0, 0, 1.4);
      this.playerYaw = Math.PI;
      this.walkTarget = null;
      this.autoStation = null;
      this.nearStation = null;
      this.walkPhase = 0;

      // Third-person camera orbit
      this.camYaw = 0;
      this.camPitch = 0.54;
      this.camDist = 13.6;
      this.targetCamYaw = 0;
      this.targetCamPitch = 0.54;
      this.targetCamDist = 13.6;

      this.flames = [];
      this.torchLights = [];
      this.npcMeshes = [];
      this.pestleAnim = [];
      this.stationPins = {};
      this.questCleanup = null;
      this.questSession = 0;

      this._renderShell();
      this._initThree();
      this._buildVillageWorld();
      this._buildPlayerAvatar();
      this._applyAtmosphere();
      this._bindUI();
      this._updateHUD();

      this.lastTime = performance.now();
      this._loop(this.lastTime);
    }

    _lvl(p = this.player) {
      return Math.floor(p.xp / 250) + 1;
    }

    _count(stId, p = this.player) {
      return (p.counts && p.counts[stId]) || 0;
    }

    _totalDone(p = this.player) {
      return Object.values(p.counts || {}).reduce((a, b) => a + b, 0);
    }

    _playSound(fn) {
      if (this.db.sound === false) return;
      fn();
    }

    // -----------------------------------------------------------------------
    // HTML SHELL INSIDE #appMain
    // -----------------------------------------------------------------------
    _renderShell() {
      this.root.innerHTML = `
        <section class="rpg-page">
          <div class="container">
            <div class="rpg-topbar">
              <div>
                <h1 class="rpg-main-title">Sóc Bom Bo — Nhịp Làng 3D</h1>
                <p class="rpg-main-sub">Nhập vai cư dân S'tiêng dạo bước giữa buôn sóc 3D, gặp gỡ 6 nghệ nhân và tự tay thực hành các di sản truyền thống.</p>
              </div>
              <div class="rpg-top-actions">
                <button type="button" class="rpg-chip-btn" id="rpgNightBtn">☀ Ban ngày</button>
                <button type="button" class="rpg-chip-btn" id="rpgCamBtn">🎥 Góc nhìn gần</button>
                <button type="button" class="rpg-chip-btn" id="rpgSoundBtn">🔊 Âm thanh: Bật</button>
                <button type="button" class="rpg-chip-btn" id="rpgRankBtn">🏆 Bảng vinh danh</button>
                <button type="button" class="rpg-chip-btn" id="rpgGuideBtn">? Cách chơi</button>
              </div>
            </div>

            <div class="rpg-layout">
              <!-- LEFT: REAL-TIME THREE.JS 3D VILLAGE VIEWPORT -->
              <div class="rpg-world-card">
                <div class="rpg-hud-bar">
                  <div class="rpg-hud-profile">
                    <div>
                      <strong id="rpgPlayerName">Cư dân</strong>
                      <span class="rpg-lvl-pill" id="rpgLevel">Cấp 1</span>
                    </div>
                    <div class="rpg-xp-track"><i id="rpgXpFill"></i></div>
                    <small id="rpgXpText">0 / 250 EXP</small>
                  </div>

                  <div class="rpg-hud-stat">🌾 <strong id="rpgGold">0</strong> <span>lúa vàng</span></div>
                  <div class="rpg-hud-stat">✦ <strong id="rpgRep">0</strong> <span>uy tín sóc</span></div>
                  <button type="button" class="rpg-chip-btn" id="rpgProfileBtn">Đổi cư dân</button>
                </div>

                <div class="rpg-stage-wrap" id="rpgStageWrap">
                  <canvas id="rpgCanvas" class="rpg-canvas"></canvas>
                  <div class="rpg-pins-layer" id="rpgPinsLayer">
                    ${STATIONS.map(
                      (s) => `
                      <button type="button" class="rpg-pin" data-pin="${s.id}">
                        <span class="rpg-pin-mark" id="rpgPinMark-${s.id}">!</span>
                        <span class="rpg-pin-text">${s.place}</span>
                      </button>
                    `
                    ).join('')}
                  </div>

                  <div class="rpg-floating-hint">
                    <strong>Điều khiển 3D:</strong> Phím <b>WASD / ↑↓←→</b> hoặc <b>chạm mặt đất</b> để đi bộ · Kéo chuột để xoay góc nhìn 360°
                  </div>

                  <div class="rpg-toast" id="rpgToast" role="status"></div>
                </div>

                <div class="rpg-controls-foot">
                  <div class="rpg-dpad" aria-label="Phím di chuyển cảm ứng">
                    <button type="button" data-move="up" aria-label="Tiến lên">↑</button>
                    <button type="button" data-move="left" aria-label="Sang trái">←</button>
                    <button type="button" data-move="down" aria-label="Lùi lại">↓</button>
                    <button type="button" data-move="right" aria-label="Sang phải">→</button>
                  </div>
                  <div class="rpg-near-label" id="rpgNearText">Dạo bước đến gặp các nghệ nhân quanh sân làng Sóc Bom Bo.</div>
                  <button type="button" class="btn-pill-crimson rpg-interact-btn" id="rpgInteractBtn" disabled>
                    Trò chuyện &amp; Học nghề (E)
                  </button>
                </div>
              </div>

              <!-- RIGHT: QUEST LOG, CRAFT MASTERY & CULTURAL CODEX -->
              <aside class="rpg-sidebar">
                <div class="rpg-side-card">
                  <div class="rpg-side-head">
                    <h2>Việc Làng Hôm Nay</h2>
                    <span id="rpgDoneCount">0 lượt</span>
                  </div>
                  <p class="rpg-side-sub">Bấm "Đi tới" để nhân vật tự chạy đến gặp nghệ nhân trong làng 3D.</p>
                  <div class="rpg-quest-list" id="rpgQuestList"></div>
                </div>

                <div class="rpg-side-card">
                  <div class="rpg-side-head">
                    <h2>Tay Nghề Di Sản</h2>
                    <span>3 lượt = +1 cấp</span>
                  </div>
                  <div id="rpgSkillList"></div>
                  <p class="rpg-goal-note" id="rpgGoalNote"></p>
                  <button type="button" class="btn-pill-outline-crimson" id="rpgCodexBtn" style="width:100%;margin-top:12px;">
                    📖 Mở Sổ Tay Di Sản Đã Mở Khóa
                  </button>
                </div>
              </aside>
            </div>
          </div>

          <!-- INTERACTIVE CRAFT SIMULATION / PROFILE / RANKING MODAL -->
          <div class="rpg-modal-backdrop" id="rpgModal" hidden role="dialog" aria-modal="true">
            <div class="rpg-modal-card">
              <div class="rpg-modal-head">
                <div>
                  <span class="rpg-modal-badge" id="rpgModalBadge">NHIỆM VỤ DI SẢN</span>
                  <h2 id="rpgModalTitle">Tên nhiệm vụ</h2>
                </div>
                <button type="button" class="rpg-modal-close" id="rpgModalClose" aria-label="Đóng">✕</button>
              </div>
              <div id="rpgModalBody" class="rpg-modal-body"></div>
            </div>
          </div>
        </section>
      `;

      this.canvas = this.root.querySelector('#rpgCanvas');
      this.stageWrap = this.root.querySelector('#rpgStageWrap');
      this.toastEl = this.root.querySelector('#rpgToast');
      this.modalEl = this.root.querySelector('#rpgModal');
      this.modalTitle = this.root.querySelector('#rpgModalTitle');
      this.modalBadge = this.root.querySelector('#rpgModalBadge');
      this.modalBody = this.root.querySelector('#rpgModalBody');

      STATIONS.forEach((s) => {
        this.stationPins[s.id] = this.root.querySelector(`[data-pin="${s.id}"]`);
      });
    }

    // -----------------------------------------------------------------------
    // THREE.JS SCENE & LIGHTING
    // -----------------------------------------------------------------------
    _initThree() {
      const w = Math.max(320, this.stageWrap.clientWidth);
      const h = Math.max(420, this.stageWrap.clientHeight);
      this.w = w;
      this.h = h;

      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.renderer.outputEncoding = THREE.sRGBEncoding;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0xdbe9f4);
      this.scene.fog = new THREE.FogExp2(0xdbe9f4, 0.018);

      this.camera = new THREE.PerspectiveCamera(45, w / h, 0.2, 95);

      this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x6b533b, 1.05);
      this.scene.add(this.hemiLight);

      this.sunLight = new THREE.DirectionalLight(0xffe7c0, 1.25);
      this.sunLight.position.set(14, 22, 12);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 55;
      this.sunLight.shadow.camera.left = -18;
      this.sunLight.shadow.camera.right = 18;
      this.sunLight.shadow.camera.top = 18;
      this.sunLight.shadow.camera.bottom = -18;
      this.sunLight.shadow.bias = -0.0006;
      this.scene.add(this.sunLight);

      this.bonfireLight = new THREE.PointLight(0xff7b24, 1.4, 14, 1.7);
      this.bonfireLight.position.set(0, 1.4, 0);
      this.scene.add(this.bonfireLight);

      this.raycaster = new THREE.Raycaster();
    }

    _applyAtmosphere() {
      const night = Boolean(this.db.night);
      const nightBtn = this.root.querySelector('#rpgNightBtn');
      if (nightBtn) nightBtn.textContent = night ? '🔥 Đêm hội đuốc lồ ô' : '☀ Ban ngày nắng ấm';

      if (night) {
        this.scene.background.setHex(0x161d2b);
        this.scene.fog.color.setHex(0x161d2b);
        this.hemiLight.intensity = 0.34;
        this.hemiLight.color.setHex(0x7c92c4);
        this.sunLight.intensity = 0.22;
        this.sunLight.color.setHex(0x8aa4d6);
        this.bonfireLight.intensity = 2.6;
        this.torchLights.forEach((l) => (l.intensity = 1.65));
      } else {
        this.scene.background.setHex(0xdceaf5);
        this.scene.fog.color.setHex(0xdceaf5);
        this.hemiLight.intensity = 1.05;
        this.hemiLight.color.setHex(0xfffaf0);
        this.sunLight.intensity = 1.25;
        this.sunLight.color.setHex(0xffe7c0);
        this.bonfireLight.intensity = 1.1;
        this.torchLights.forEach((l) => (l.intensity = 0.45));
      }
    }

    // -----------------------------------------------------------------------
    // 3D VILLAGE ARCHITECTURE, STREAM, TREES, STATIONS & NPCS
    // -----------------------------------------------------------------------
    _buildVillageWorld() {
      const thatchMat = new THREE.MeshStandardMaterial({ map: texRpgThatch(), roughness: 0.94 });
      const bambooMat = new THREE.MeshStandardMaterial({ map: texRpgBamboo(), roughness: 0.86, side: THREE.DoubleSide });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c381c, roughness: 0.84 });
      const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b2210, roughness: 0.88 });
      const brocadeMat = new THREE.MeshStandardMaterial({ map: texRpgBrocade(), roughness: 0.82, side: THREE.DoubleSide });

      // 1. Walkable Highland Ground Plane (34 x 28)
      const groundGeo = new THREE.PlaneGeometry(34, 28, 32, 28);
      groundGeo.rotateX(-Math.PI / 2);
      const pos = groundGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const gx = pos.getX(i);
        const gz = pos.getZ(i);
        const dist = Math.hypot(gx, gz);
        if (dist > 11.5) {
          pos.setY(i, Math.sin(gx * 0.4) * Math.cos(gz * 0.4) * 0.25 + (dist - 11.5) * 0.08);
        }
      }
      groundGeo.computeVertexNormals();
      this.groundMesh = new THREE.Mesh(
        groundGeo,
        new THREE.MeshStandardMaterial({ map: texVillageGround(), roughness: 0.94 })
      );
      this.groundMesh.receiveShadow = true;
      this.scene.add(this.groundMesh);

      // 2. Sparkling Southern Stream & Rustic Log Bridge
      const stream = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x3f889e, roughness: 0.22, metalness: 0.15 })
      );
      stream.rotation.x = -Math.PI / 2;
      stream.position.set(0, 0.03, 10.6);
      this.scene.add(stream);
      this.streamMesh = stream;

      for (let b = -3; b <= 3; b++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.34), woodMat);
        plank.position.set(0, 0.12, 10.6 + b * 0.38);
        plank.castShadow = true;
        this.scene.add(plank);
      }

      // 3. Central Village Bonfire & Notice Board at (0, 0)
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c554f, roughness: 0.9 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), stoneMat);
        st.position.set(Math.cos(a) * 0.85, 0.09, Math.sin(a) * 0.85);
        st.castShadow = true;
        this.scene.add(st);
      }
      for (let i = 0; i < 5; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.35, 7), darkWood);
        log.position.set(0, 0.18, 0);
        log.rotation.z = 0.45;
        log.rotation.y = (i / 5) * Math.PI * 2;
        this.scene.add(log);
      }
      const centerFlame = this._makeFlame(1.85);
      centerFlame.position.set(0, 0.16, 0);
      this.scene.add(centerFlame);

      // Walk destination golden ring
      this.targetRing = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.4, 24),
        new THREE.MeshBasicMaterial({ color: 0xffdf72, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      this.targetRing.rotation.x = -Math.PI / 2;
      this.targetRing.position.y = 0.05;
      this.targetRing.visible = false;
      this.scene.add(this.targetRing);

      // 4. STATION 1: NHÀ DÀI TRUNG TÂM (0, -6.8) — Ground-level S'tiêng Longhouse (NO stilts!)
      const mainHouse = this._makeGroundLonghouse(5.6, 2.4, 2.05, thatchMat, bambooMat, darkWood);
      mainHouse.position.set(0, 0, -6.8);
      this.scene.add(mainHouse);

      // 5. STATION 2: HIÊN KHUNG CỬI LƯNG (-7.8, -2.4)
      const weaveHouse = this._makeGroundLonghouse(3.4, 1.8, 1.52, thatchMat, bambooMat, darkWood);
      weaveHouse.position.set(-8.6, 0, -3.5);
      weaveHouse.rotation.y = 0.35;
      this.scene.add(weaveHouse);

      const weaveMat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 1.3), bambooMat);
      weaveMat.position.set(-7.5, 0.02, -1.6);
      weaveMat.receiveShadow = true;
      this.scene.add(weaveMat);

      const loomCloth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.55), brocadeMat);
      loomCloth.position.set(-7.5, 0.16, -1.6);
      loomCloth.castShadow = true;
      this.scene.add(loomCloth);

      // Brocade display rack
      const rack = new THREE.Group();
      rack.position.set(-9.1, 0, -1.4);
      rack.rotation.y = 0.55;
      [-0.55, 0.55].forEach((px) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.45, 7), woodMat);
        p.position.set(px, 0.72, 0);
        rack.add(p);
      });
      const rbar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 7), woodMat);
      rbar.rotation.z = Math.PI / 2;
      rbar.position.set(0, 1.4, 0);
      rack.add(rbar);
      [-0.32, 0, 0.32].forEach((bx) => {
        const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.78, 0.03), brocadeMat);
        cloth.position.set(bx, 0.96, 0.02);
        rack.add(cloth);
      });
      this.scene.add(rack);

      // 6. STATION 3: SÂN GIÃ GẠO ĐUỐC LỒ Ô (7.8, -2.4)
      const riceHouse = this._makeGroundLonghouse(3.4, 1.8, 1.52, thatchMat, bambooMat, darkWood);
      riceHouse.position.set(8.6, 0, -3.5);
      riceHouse.rotation.y = -0.35;
      this.scene.add(riceHouse);

      [-0.65, 0.15].forEach((dx, idx) => {
        const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.62, 14), woodMat);
        mortar.position.set(7.5 + dx, 0.31, -1.55);
        mortar.castShadow = true;
        this.scene.add(mortar);

        const riceTop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.21, 0.21, 0.06, 12),
          new THREE.MeshStandardMaterial({ color: 0xf5ebd2 })
        );
        riceTop.position.set(7.5 + dx, 0.61, -1.55);
        this.scene.add(riceTop);

        const pestle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.25, 8), darkWood);
        pestle.position.set(7.5 + dx, 0.95, -1.55);
        pestle.rotation.z = idx === 0 ? 0.18 : -0.18;
        pestle.castShadow = true;
        this.scene.add(pestle);
        this.pestleAnim.push(pestle);
      });
      this._addTorch(6.4, -1.2);
      this._addTorch(8.9, -1.1);

      // 7. STATION 4: GIAN CHÉ CỔ RƯỢU CẦN (-7.2, 4.5)
      const wineHouse = this._makeGroundLonghouse(3.2, 1.75, 1.48, thatchMat, bambooMat, darkWood);
      wineHouse.position.set(-7.8, 0, 5.4);
      wineHouse.rotation.y = 2.75;
      this.scene.add(wineHouse);

      const jarMat = new THREE.MeshStandardMaterial({ color: 0x6e3116, roughness: 0.28, metalness: 0.08 });
      [-7.8, -7.15, -6.55].forEach((jx, idx) => {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.68, 14), jarMat);
        jar.position.set(jx, 0.34, 3.85);
        jar.scale.setScalar(idx === 1 ? 1.12 : 0.9);
        jar.castShadow = true;
        this.scene.add(jar);
      });

      // 8. STATION 5: XƯỞNG ĐAN GÙI LỒ Ô (0, 5.8)
      const basketMat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 1.5), bambooMat);
      basketMat.position.set(0, 0.02, 5.6);
      basketMat.receiveShadow = true;
      this.scene.add(basketMat);

      [-0.65, 0.05, 0.68].forEach((bx, idx) => {
        const gui = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.16, idx === 1 ? 0.38 : 0.64, 14, 1, true),
          bambooMat
        );
        gui.position.set(bx, idx === 1 ? 0.21 : 0.34, 5.65);
        gui.castShadow = true;
        this.scene.add(gui);
      });
      this._addTorch(-1.45, 5.2);

      // 9. STATION 6: SÂN HỘI CỒNG CHIÊNG (7.2, 4.5)
      const pav = new THREE.Group();
      pav.position.set(7.4, 0, 4.8);
      pav.rotation.y = -0.45;
      [-1.5, 1.5].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.85, 8), woodMat);
        col.position.set(px, 0.92, 0);
        col.castShadow = true;
        pav.add(col);
      });
      const gBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), woodMat);
      gBar.rotation.z = Math.PI / 2;
      gBar.position.set(0, 1.72, 0);
      pav.add(gBar);

      const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xd49b38, metalness: 0.78, roughness: 0.26 });
      for (let g = 0; g < 6; g++) {
        const r = 0.24 - g * 0.018;
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 20), bronzeMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(-1.15 + g * 0.46, 1.12, 0);
        disc.castShadow = true;
        pav.add(disc);
      }
      this.scene.add(pav);
      this._addTorch(5.8, 3.8);

      // 10. Artisan NPCs at each of the 6 stations
      STATIONS.forEach((st, idx) => {
        const npc = this._makeVillagerMesh(st.npcColor, false);
        npc.position.set(st.x + (idx % 2 === 0 ? -0.85 : 0.85), 0, st.interactZ - 0.35);
        npc.lookAt(0, 0, 0);
        this.scene.add(npc);
        this.npcMeshes.push({ group: npc, phase: idx * 1.1, station: st });
      });

      // 11. Perimeter Shade Trees & Banana Groves
      const treeCoords = [
        [-12, -8], [-6, -9.5], [6, -9.5], [12, -8],
        [-13, 0], [13, 0], [-12, 8], [12, 8],
        [-4.2, -3.5], [4.2, -3.5], [-3.8, 7.8], [3.8, 7.8]
      ];
      treeCoords.forEach(([tx, tz], i) => {
        this.scene.add(this._makeTree(tx, tz, 0.88 + (i % 3) * 0.14));
      });
    }

    _makeGroundLonghouse(len, depth, ridgeH, thatchMat, bambooMat, darkWood) {
      const g = new THREE.Group();
      const eaveY = 0.22;
      const halfZ = depth / 2;

      // Red-basalt earthen plinth (NO stilts!)
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(len - 0.2, 0.08, depth * 0.86),
        new THREE.MeshStandardMaterial({ color: 0x7c482b, roughness: 0.94 })
      );
      plinth.position.y = 0.04;
      plinth.receiveShadow = true;
      g.add(plinth);

      // Woven bamboo low cabin walls
      const body = new THREE.Mesh(new THREE.BoxGeometry(len - 0.45, ridgeH * 0.46, depth * 0.62), bambooMat);
      body.position.y = 0.06 + (ridgeH * 0.46) / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      // Sweeping thatched slopes down near the ground
      const dy = ridgeH - eaveY;
      const slopeSpan = Math.hypot(dy, halfZ) + 0.14;
      const angle = Math.atan2(dy, halfZ);

      [-1, 1].forEach((side) => {
        const slope = new THREE.Mesh(new THREE.BoxGeometry(len, 0.11, slopeSpan), thatchMat);
        slope.position.set(0, (ridgeH + eaveY) / 2, side * (halfZ / 2));
        slope.rotation.x = side * angle;
        slope.castShadow = true;
        slope.receiveShadow = true;
        g.add(slope);
      });

      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len + 0.08, 8), thatchMat);
      ridge.rotation.z = Math.PI / 2;
      ridge.position.y = ridgeH + 0.02;
      g.add(ridge);

      // Central A-gable protruding doorway + warm interior hearth glow
      const porchZ = halfZ + 0.06;
      const doorDark = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.82),
        new THREE.MeshBasicMaterial({ color: 0x26140b })
      );
      doorDark.position.set(0, 0.42, porchZ - 0.02);
      g.add(doorDark);

      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.58),
        new THREE.MeshBasicMaterial({ color: 0xffa43b })
      );
      glow.position.set(0, 0.34, porchZ);
      g.add(glow);

      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.09, 0.72), thatchMat);
        wing.position.set(side * 0.31, 0.74, porchZ - 0.05);
        wing.rotation.z = -side * 0.68;
        wing.castShadow = true;
        g.add(wing);
      });

      // Gable end walls
      [-len / 2 + 0.24, len / 2 - 0.24].forEach((gx) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, ridgeH - 0.1, 0.06), darkWood);
        post.position.set(gx, ridgeH / 2, 0);
        g.add(post);
      });

      return g;
    }

    _makeTree(x, z, scale = 1) {
      const t = new THREE.Group();
      t.position.set(x, 0, z);
      t.scale.setScalar(scale);

      const whiteBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.15, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.9 })
      );
      whiteBase.position.y = 0.27;
      whiteBase.castShadow = true;
      t.add(whiteBase);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.12, 1.55, 8),
        new THREE.MeshStandardMaterial({ color: 0x4b321f, roughness: 0.9 })
      );
      trunk.position.y = 1.3;
      trunk.castShadow = true;
      t.add(trunk);

      const cols = [0x2a611c, 0x357424, 0x225116];
      [
        [0, 2.45, 0, 0.85],
        [-0.5, 2.2, 0.25, 0.62],
        [0.52, 2.22, -0.2, 0.65]
      ].forEach(([cx, cy, cz, r], idx) => {
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(r, 1),
          new THREE.MeshStandardMaterial({ color: cols[idx], roughness: 0.8 })
        );
        crown.position.set(cx, cy, cz);
        crown.scale.set(1.12, 0.82, 1.08);
        crown.castShadow = true;
        t.add(crown);
      });
      return t;
    }

    _makeFlame(scale = 1) {
      const g = new THREE.Group();
      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(0.14 * scale, 0.42 * scale, 7),
        new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.86 })
      );
      outer.position.y = 0.2 * scale;
      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(0.08 * scale, 0.26 * scale, 7),
        new THREE.MeshBasicMaterial({ color: 0xffe270, transparent: true, opacity: 0.95 })
      );
      inner.position.y = 0.14 * scale;
      g.add(outer, inner);
      this.flames.push(g);
      return g;
    }

    _addTorch(x, z) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 1.45, 7),
        new THREE.MeshStandardMaterial({ color: 0x9b7a40, roughness: 0.8 })
      );
      pole.position.set(x, 0.72, z);
      pole.castShadow = true;
      this.scene.add(pole);

      const fl = this._makeFlame(0.85);
      fl.position.set(x, 1.46, z);
      this.scene.add(fl);

      const pl = new THREE.PointLight(0xff8a2b, 0.5, 6.5, 1.8);
      pl.position.set(x, 1.6, z);
      this.scene.add(pl);
      this.torchLights.push(pl);
    }

    _makeVillagerMesh(tunicHex, withBackGui = false) {
      const g = new THREE.Group();
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xd49c6b, roughness: 0.72 });
      const tunicMat = new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.82 });
      const skirtMat = new THREE.MeshStandardMaterial({ map: texRpgBrocade(), roughness: 0.84 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x221a17, roughness: 0.88 });

      // Legs
      const legGeo = new THREE.CylinderGeometry(0.055, 0.048, 0.36, 8);
      const leftLeg = new THREE.Mesh(legGeo, skinMat);
      leftLeg.position.set(-0.08, 0.18, 0);
      leftLeg.castShadow = true;
      const rightLeg = new THREE.Mesh(legGeo, skinMat);
      rightLeg.position.set(0.08, 0.18, 0);
      rightLeg.castShadow = true;
      g.add(leftLeg, rightLeg);

      // Lower brocade skirt/wrap + upper tunic
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.28, 12), skirtMat);
      wrap.position.y = 0.42;
      wrap.castShadow = true;
      g.add(wrap);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.145, 0.34, 12), tunicMat);
      torso.position.y = 0.68;
      torso.castShadow = true;
      g.add(torso);

      // Arms
      const armGeo = new THREE.CylinderGeometry(0.042, 0.038, 0.34, 8);
      const leftArm = new THREE.Mesh(armGeo, skinMat);
      leftArm.position.set(-0.19, 0.64, 0);
      leftArm.castShadow = true;
      const rightArm = new THREE.Mesh(armGeo, skinMat);
      rightArm.position.set(0.19, 0.64, 0);
      rightArm.castShadow = true;
      g.add(leftArm, rightArm);

      // Head + S'tiêng crimson headband
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), skinMat);
      head.position.y = 0.99;
      head.castShadow = true;
      g.add(head);

      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
      hair.position.y = 1.01;
      g.add(hair);

      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.142, 0.142, 0.04, 14),
        new THREE.MeshStandardMaterial({ color: 0xc92530, roughness: 0.75 })
      );
      band.position.y = 1.03;
      g.add(band);

      if (withBackGui) {
        // Woven S'tiêng Sah back-basket carried on player's back!
        const gui = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.075, 0.28, 12),
          new THREE.MeshStandardMaterial({ map: texRpgBamboo(), roughness: 0.8 })
        );
        gui.position.set(0, 0.7, -0.19);
        gui.rotation.x = -0.12;
        gui.castShadow = true;
        g.add(gui);
      }

      g.userData = { leftLeg, rightLeg, leftArm, rightArm };
      return g;
    }

    _buildPlayerAvatar() {
      this.avatar = this._makeVillagerMesh(0x1f242d, true);
      this.avatar.position.copy(this.playerPos);
      this.scene.add(this.avatar);
    }

    // -----------------------------------------------------------------------
    // UI EVENTS, MOVEMENT, ORBIT & RAYCAST CLICK-TO-WALK
    // -----------------------------------------------------------------------
    _bindUI() {
      this._onResize = () => {
        if (!this.stageWrap) return;
        const w = Math.max(300, this.stageWrap.clientWidth);
        const h = Math.max(380, this.stageWrap.clientHeight);
        this.w = w;
        this.h = h;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
      };
      window.addEventListener('resize', this._onResize);

      const keyMap = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right'
      };

      this._onKeyDown = (e) => {
        if (this.destroyed) return;
        if (e.target && e.target.matches('input, textarea, select')) return;
        if (!this.modalEl.hidden) {
          if (e.key === 'Escape') this._closeModal();
          return;
        }
        const dir = keyMap[e.key];
        if (dir) {
          this.keys.add(dir);
          this.walkTarget = null;
          this.autoStation = null;
          this.targetRing.visible = false;
          e.preventDefault();
        } else if ((e.key === 'e' || e.key === 'E') && this.nearStation) {
          e.preventDefault();
          this._openQuest(this.nearStation);
        }
      };

      this._onKeyUp = (e) => {
        const dir = keyMap[e.key];
        if (dir) this.keys.delete(dir);
      };

      this._onBlur = () => this.keys.clear();

      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('blur', this._onBlur);

      // Touch D-Pad
      this.root.querySelectorAll('[data-move]').forEach((btn) => {
        const dir = btn.getAttribute('data-move');
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          btn.setPointerCapture(e.pointerId);
          this.keys.add(dir);
          this.walkTarget = null;
          this.autoStation = null;
          this.targetRing.visible = false;
        });
        const clear = () => this.keys.delete(dir);
        btn.addEventListener('pointerup', clear);
        btn.addEventListener('pointercancel', clear);
        btn.addEventListener('lostpointercapture', clear);
      });

      // Pointer drag (orbit camera) vs click (raycast walk to ground)
      let downX = 0;
      let downY = 0;
      let dragged = false;
      let isPointerDown = false;

      this.canvas.addEventListener('pointerdown', (e) => {
        if (!this.modalEl.hidden) return;
        isPointerDown = true;
        dragged = false;
        downX = e.clientX;
        downY = e.clientY;
      });

      this._onPointerMove = (e) => {
        if (!isPointerDown) return;
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        if (Math.hypot(dx, dy) > 6) dragged = true;
        if (dragged) {
          this.targetCamYaw -= dx * 0.0075;
          this.targetCamPitch = Math.max(0.24, Math.min(1.05, this.targetCamPitch + dy * 0.0055));
          downX = e.clientX;
          downY = e.clientY;
        }
      };

      this._onPointerUp = (e) => {
        if (!isPointerDown) return;
        isPointerDown = false;
        if (!dragged && e.target === this.canvas && this.modalEl.hidden) {
          const rect = this.canvas.getBoundingClientRect();
          const ndc = new THREE.Vector2(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -((e.clientY - rect.top) / rect.height) * 2 + 1
          );
          this.raycaster.setFromCamera(ndc, this.camera);
          const hits = this.raycaster.intersectObject(this.groundMesh);
          if (hits.length) {
            const pt = hits[0].point;
            const cx = Math.max(-12.5, Math.min(12.5, pt.x));
            const cz = Math.max(-8.2, Math.min(8.8, pt.z));
            const nearSt = STATIONS.find((s) => Math.hypot(cx - s.x, cz - s.z) < 2.2);
            if (nearSt) {
              this._walkToStation(nearSt);
            } else {
              this.walkTarget = new THREE.Vector3(cx, 0, cz);
              this.autoStation = null;
              this.targetRing.position.set(cx, 0.06, cz);
              this.targetRing.visible = true;
            }
          }
        }
      };

      window.addEventListener('pointermove', this._onPointerMove);
      window.addEventListener('pointerup', this._onPointerUp);

      this.canvas.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          this.targetCamDist = Math.max(6.2, Math.min(17.5, this.targetCamDist + e.deltaY * 0.008));
        },
        { passive: false }
      );

      // Floating 3D station pins
      this.root.querySelectorAll('[data-pin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = STATIONS.find((s) => s.id === btn.getAttribute('data-pin'));
          if (st) this._walkToStation(st);
        });
      });

      this.root.querySelector('#rpgInteractBtn')?.addEventListener('click', () => {
        if (this.nearStation) this._openQuest(this.nearStation);
      });

      this.root.querySelector('#rpgNightBtn')?.addEventListener('click', () => {
        this.db.night = !this.db.night;
        writeSave(this.db);
        this._applyAtmosphere();
        this._toast(this.db.night ? 'Đã thắp sáng đuốc lồ ô đêm hội Sóc Bom Bo!' : 'Bình minh nắng ấm trên buôn sóc.');
      });

      this.root.querySelector('#rpgCamBtn')?.addEventListener('click', (e) => {
        const closeMode = this.targetCamDist > 9.0;
        this.targetCamDist = closeMode ? 7.2 : 12.2;
        this.targetCamPitch = closeMode ? 0.36 : 0.58;
        e.currentTarget.textContent = closeMode ? '🎥 Góc nhìn toàn cảnh' : '🎥 Góc nhìn gần';
      });

      const soundBtn = this.root.querySelector('#rpgSoundBtn');
      if (soundBtn) {
        soundBtn.textContent = this.db.sound === false ? '🔇 Âm thanh: Tắt' : '🔊 Âm thanh: Bật';
        soundBtn.addEventListener('click', () => {
          this.db.sound = this.db.sound === false;
          writeSave(this.db);
          soundBtn.textContent = this.db.sound ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt';
          if (this.db.sound) this._playSound(() => uiChime(520, 0.14));
        });
      }

      this.root.querySelector('#rpgRankBtn')?.addEventListener('click', () => this._openLeaderboard());
      this.root.querySelector('#rpgProfileBtn')?.addEventListener('click', () => this._openProfiles());
      this.root.querySelector('#rpgGuideBtn')?.addEventListener('click', () => this._openGuide());
      this.root.querySelector('#rpgCodexBtn')?.addEventListener('click', () => this._openCodex());

      this.root.querySelector('#rpgModalClose')?.addEventListener('click', () => this._closeModal());
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this._closeModal();
      });
    }

    _toast(msg) {
      if (!this.toastEl) return;
      this.toastEl.textContent = msg;
      this.toastEl.classList.add('is-visible');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => this.toastEl.classList.remove('is-visible'), 2500);
    }

    _walkToStation(st) {
      this.walkTarget = new THREE.Vector3(st.x, 0, st.interactZ);
      this.autoStation = st;
      this.targetRing.position.set(st.x, 0.06, st.interactZ);
      this.targetRing.visible = true;
      this._toast(`Đang đi bộ tới ${st.place} gặp ${st.npc}...`);
    }

    _updateHUD() {
      const p = this.player;
      const lv = this._lvl(p);
      this.root.querySelector('#rpgPlayerName').textContent = p.name;
      this.root.querySelector('#rpgLevel').textContent = `Cấp ${lv}`;
      this.root.querySelector('#rpgXpFill').style.width = `${((p.xp % 250) / 250) * 100}%`;
      this.root.querySelector('#rpgXpText').textContent = `${p.xp % 250} / 250 EXP`;
      this.root.querySelector('#rpgGold').textContent = (p.riceGold || 0).toLocaleString('vi-VN');
      this.root.querySelector('#rpgRep').textContent = (p.rep || 0).toLocaleString('vi-VN');
      this.root.querySelector('#rpgDoneCount').textContent = `${this._totalDone(p)} lượt hoàn thành`;

      const qList = this.root.querySelector('#rpgQuestList');
      qList.innerHTML = STATIONS.map((s) => {
        const c = this._count(s.id);
        return `
          <div class="rpg-quest-row">
            <div class="rpg-quest-info">
              <strong>${c > 0 ? '✓ ' : ''}${s.name}</strong>
              <small>${s.npc} · ${s.place}</small>
              <small class="rpg-quest-reward">+${s.xp} EXP · Đã làm ${c} lượt</small>
            </div>
            <button type="button" class="rpg-go-btn" data-quest-go="${s.id}">Đi tới</button>
          </div>
        `;
      }).join('');

      qList.querySelectorAll('[data-quest-go]').forEach((b) => {
        b.addEventListener('click', () => {
          const st = STATIONS.find((x) => x.id === b.getAttribute('data-quest-go'));
          if (st) this._walkToStation(st);
        });
      });

      const sList = this.root.querySelector('#rpgSkillList');
      sList.innerHTML = STATIONS.map((s) => {
        const c = this._count(s.id);
        const rank = 1 + Math.floor(c / 3);
        const pct = ((c % 3) / 3) * 100;
        return `
          <div class="rpg-skill-item">
            <div class="rpg-skill-top">
              <span>${s.place}</span>
              <b>Bậc ${rank}</b>
            </div>
            <div class="rpg-xp-track"><i style="width:${pct}%"></i></div>
          </div>
        `;
      }).join('');

      const allDone = STATIONS.every((s) => this._count(s.id) > 0);
      this.root.querySelector('#rpgGoalNote').textContent = allDone
        ? "★ Tuyệt vời! Bạn đã thực hành trọn vẹn cả 6 di sản S'tiêng Sóc Bom Bo và mở khóa toàn bộ Sổ Tay Di Sản!"
        : `Mục tiêu cư dân: Thực hành đủ 6 nghề truyền thống (${STATIONS.filter((s) => this._count(s.id) > 0).length}/6 đã mở khóa).`;

      STATIONS.forEach((s) => {
        const mark = this.root.querySelector(`#rpgPinMark-${s.id}`);
        if (mark) {
          const done = this._count(s.id) > 0;
          mark.textContent = done ? '✓' : '!';
          mark.classList.toggle('is-done', done);
        }
      });
    }

    // -----------------------------------------------------------------------
    // MODAL & COMPLETION HANDLER
    // -----------------------------------------------------------------------
    _openModal(badge, title, html) {
      if (this.questCleanup) {
        this.questCleanup();
        this.questCleanup = null;
      }
      this.questSession++;
      this.keys.clear();
      this.modalBadge.textContent = badge;
      this.modalTitle.textContent = title;
      this.modalBody.innerHTML = html;
      this.modalEl.hidden = false;
    }

    _closeModal() {
      if (this.questCleanup) {
        this.questCleanup();
        this.questCleanup = null;
      }
      this.questSession++;
      this.modalEl.hidden = true;
      this.keys.clear();
    }

    _openQuest(st) {
      this._openModal(
        `${st.npc.toUpperCase()} · ${st.place.toUpperCase()}`,
        st.name,
        `
          <div class="rpg-culture-callout">${st.cultureNote}</div>
          <div class="rpg-sim-stage" id="rpgSimStage"></div>
          <div class="rpg-reward-line">Phần thưởng hoàn thành: +${st.xp} EXP · +${st.riceGold} lúa vàng · +${st.rep} uy tín sóc</div>
        `
      );
      const box = this.modalBody.querySelector('#rpgSimStage');
      if (st.id === 'nha-dai') this._simNhaDai(st, box);
      else if (st.id === 'det-tho-cam') this._simDetThoCam(st, box);
      else if (st.id === 'gia-gao') this._simGiaGao(st, box);
      else if (st.id === 'ruou-can') this._simRuouCan(st, box);
      else if (st.id === 'dan-gui') this._simDanGui(st, box);
      else if (st.id === 'cong-chieng') this._simCongChieng(st, box);
    }

    _completeQuest(st, score, summaryNote = '') {
      if (this.questCleanup) {
        this.questCleanup();
        this.questCleanup = null;
      }
      const oldLv = this._lvl();
      this.player.xp += st.xp;
      this.player.riceGold = (this.player.riceGold || 0) + st.riceGold;
      this.player.rep = (this.player.rep || 0) + st.rep;
      this.player.counts[st.id] = this._count(st.id) + 1;
      this.player.best[st.id] = Math.max(this.player.best[st.id] || 0, score);
      writeSave(this.db);
      this._updateHUD();

      this._playSound(() => {
        if (AUDIO && AUDIO.playGong) AUDIO.playGong(3, false);
        else uiChime(587, 0.28);
      });

      const newLv = this._lvl();
      const box = this.modalBody.querySelector('#rpgSimStage');
      if (!box) return;
      const heritageItem = DATA && DATA.heritages && DATA.heritages[st.id];

      box.innerHTML = `
        <div class="rpg-win-box">
          <div class="rpg-win-badge">✦ HOÀN THÀNH XUẤT SẮC · ${score}/100 ĐIỂM</div>
          <h3>${st.npc} gật đầu khen ngợi tay nghề của bạn!</h3>
          <p>${summaryNote || `Bạn đã nắm vững quy trình thực hành "${st.name}" tại ${st.place}.`}</p>
          ${
            heritageItem
              ? `<img src="${heritageItem.heroImage}" alt="${heritageItem.name}" class="rpg-win-photo" />`
              : ''
          }
          <div class="rpg-win-rewards">
            <span>+${st.xp} EXP</span>
            <span>+${st.riceGold} Lúa vàng</span>
            <span>+${st.rep} Uy tín sóc</span>
          </div>
          ${newLv > oldLv ? `<p class="rpg-lvlup-msg">🎉 Chúc mừng! Bạn đã thăng lên <b>Cấp ${newLv}</b>!</p>` : ''}
          <div class="rpg-sim-actions">
            <button type="button" class="rpg-chip-btn" id="rpgBtnRetry">Thực hành lại</button>
            <a href="#villages/${st.id}" class="rpg-chip-btn">Xem tư liệu &amp; 3D chi tiết →</a>
            <button type="button" class="btn-pill-crimson" id="rpgBtnContinue">Tiếp tục dạo làng</button>
          </div>
        </div>
      `;
      box.querySelector('#rpgBtnRetry')?.addEventListener('click', () => this._openQuest(st));
      box.querySelector('#rpgBtnContinue')?.addEventListener('click', () => this._closeModal());
      this._toast(`Hoàn thành "${st.name}" (+${st.xp} EXP)!`);
    }

    // =======================================================================
    // REALISTIC SIMULATION 1: NHÀ DÀI TRỆT KHÔNG CHÂN SÀN ('nha-dai')
    // =======================================================================
    _simNhaDai(st, box) {
      let stage = 0;
      let tamps = 0;
      let joints = new Set();
      let thatchRows = 0;
      let errors = 0;

      const render = () => {
        const roofLayers = Array.from({ length: thatchRows }, (_, i) => {
          const y = 112 - i * 18;
          const halfW = 95 - i * 16;
          return `<polygon points="${130 - halfW},${y} ${130 + halfW},${y} ${130 + halfW - 12},${y - 18} ${130 - halfW + 12},${y - 18}" fill="${i % 2 === 0 ? '#C9984E' : '#B5833B'}" stroke="#78501E" stroke-width="1.2"/>`;
        }).join('');

        const houseSvg = `
          <svg viewBox="0 0 260 155" class="rpg-craft-svg" aria-label="Mô phỏng dựng nhà dài trệt">
            <rect x="12" y="128" width="236" height="18" rx="4" fill="${tamps >= 3 ? '#8B4927' : '#C59A73'}" />
            ${
              stage >= 1
                ? `<g stroke="#5C3618" stroke-width="4" stroke-linecap="round">
                    <line x1="45" y1="128" x2="130" y2="42"/>
                    <line x1="215" y1="128" x2="130" y2="42"/>
                    <line x1="72" y1="128" x2="72" y2="96"/>
                    <line x1="188" y1="128" x2="188" y2="96"/>
                  </g>`
                : ''
            }
            ${roofLayers}
            ${
              thatchRows >= 4
                ? `<polygon points="104,128 130,86 156,128" fill="#3B1E0E" stroke="#D9A95B" stroke-width="3"/>`
                : ''
            }
            ${
              stage === 3
                ? `<circle cx="130" cy="118" r="9" fill="#FF7B1F"/><circle cx="130" cy="119" r="4.5" fill="#FFE875"/>`
                : ''
            }
          </svg>
        `;

        if (stage === 0) {
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-now">1. Đầm nền đất đỏ</span><span>2. Buộc kèo dây mây</span><span>3. Lợp tranh sát đất</span><span>4. Nhóm bếp nhà dài</span>
            </div>
            ${houseSvg}
            <h4>Bước 1: Đầm chặt nền đất đỏ bazan (Không kê chân sàn)</h4>
            <p class="rpg-sim-hint">Nhà dài S'tiêng vùng cao xây trệt thẳng trên mặt đất để giữ ấm. Bấm đầm nền đủ 3 lượt cho nền đất chắc mịn (${tamps}/3).</p>
            <div class="rpg-sim-actions">
              <button type="button" class="btn-pill-crimson" id="btnTamp">🔨 Đầm chặt nền đất đỏ (${tamps}/3)</button>
              <button type="button" class="rpg-chip-btn" id="btnWrongStilt">Kê cột nhà sàn cao chân</button>
            </div>
            <div class="rpg-sim-msg" id="simMsg"></div>
          `;
          box.querySelector('#btnTamp').onclick = () => {
            tamps++;
            this._playSound(() => (AUDIO ? AUDIO.playPestle('cum') : uiChime(180)));
            if (tamps >= 3) stage = 1;
            render();
          };
          box.querySelector('#btnWrongStilt').onclick = () => {
            errors++;
            box.querySelector('#simMsg').textContent =
              "Già làng nhắc: Người S'tiêng Bù Lơ ở vùng đồi cao Sóc Bom Bo làm nhà trệt sát mặt đất, không làm chân sàn cao!";
            box.querySelector('#simMsg').className = 'rpg-sim-msg is-err';
          };
        } else if (stage === 1) {
          const items = ['Nút mây cột cái trung tâm', 'Nút mây đòn tay chịu lực', 'Nút mây chân kèo sát đất'];
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nền đất</span><span class="is-now">2. Buộc kèo dây mây</span><span>3. Lợp tranh sát đất</span><span>4. Nhóm bếp</span>
            </div>
            ${houseSvg}
            <h4>Bước 2: Ràng khung kèo chữ A bằng dây mây rừng (không dùng đinh sắt)</h4>
            <div class="rpg-sim-actions">
              ${items
                .map(
                  (label, idx) => `
                <button type="button" class="${joints.has(idx) ? 'rpg-chip-btn is-done' : 'btn-pill-crimson'}" data-joint="${idx}" ${joints.has(idx) ? 'disabled' : ''}>
                  ${joints.has(idx) ? '✓ ' : '🪢 '}${label}
                </button>
              `
                )
                .join('')}
            </div>
          `;
          box.querySelectorAll('[data-joint]').forEach((b) => {
            b.onclick = () => {
              joints.add(Number(b.getAttribute('data-joint')));
              this._playSound(() => uiChime(380 + joints.size * 60));
              if (joints.size === 3) stage = 2;
              render();
            };
          });
        } else if (stage === 2) {
          const nextLayerNames = [
            'Lớp chân mái buông sát đất (chắn gió lùa)',
            'Lớp thân mái cỏ tranh bện dày',
            'Lớp gần nóc & vòm cửa tam giác chính giữa',
            'Úp bờ nóc & gài thanh tre dằn mái'
          ];
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nền đất</span><span class="is-done">✓ 2. Khung mây</span><span class="is-now">3. Lợp tranh (${thatchRows}/4)</span><span>4. Nhóm bếp</span>
            </div>
            ${houseSvg}
            <h4>Bước 3: Lợp mái cỏ tranh từ dưới thấp lên đỉnh nóc</h4>
            <p class="rpg-sim-hint">Lớp tiếp theo: <b>${nextLayerNames[thatchRows]}</b></p>
            <div class="rpg-sim-actions">
              <button type="button" class="btn-pill-crimson" id="btnLayThatch">🌾 Lợp lớp tranh thứ ${thatchRows + 1}/4</button>
            </div>
          `;
          box.querySelector('#btnLayThatch').onclick = () => {
            thatchRows++;
            this._playSound(() => uiChime(440 + thatchRows * 45));
            if (thatchRows >= 4) stage = 3;
            render();
          };
        } else {
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nền đất</span><span class="is-done">✓ 2. Khung mây</span><span class="is-done">✓ 3. Mái tranh</span><span class="is-now">4. Giữ lửa</span>
            </div>
            ${houseSvg}
            <h4>Bước 4: Thắp bếp lửa gia tộc &amp; treo lúa giống lên gác bếp</h4>
            <p class="rpg-sim-hint">Ngọn lửa trên nền đất nhà dài sưởi ấm đại gia đình và hong khô bắp, lúa rẫy quanh năm.</p>
            <div class="rpg-sim-actions">
              <button type="button" class="btn-pill-crimson" id="btnLightHearth">🔥 Thắp lửa bếp nhà dài hoàn tất</button>
            </div>
          `;
          box.querySelector('#btnLightHearth').onclick = () => {
            this._completeQuest(
              st,
              Math.max(60, 100 - errors * 10),
              'Ngôi nhà dài trệt mái tranh buông sát đất đã vững chãi đón gió đại ngàn, bếp lửa hồng rực sáng bên trong!'
            );
          };
        }
      };
      render();
    }

    // =======================================================================
    // REALISTIC SIMULATION 2: DỆT THỔ CẨM KHUNG CỬI LƯNG ('det-tho-cam')
    // =======================================================================
    _simDetThoCam(st, box) {
      const palette = [
        { name: 'Chàm đen', hex: '#1B1618', note: 'Lá chàm & bùn non' },
        { name: 'Đỏ vỏ cây', hex: '#B21E28', note: 'Vỏ cây rừng' },
        { name: 'Xanh lá rừng', hex: '#1D7A42', note: 'Lá thảo mộc' },
        { name: 'Vàng nghệ', hex: '#DFAA3E', note: 'Củ nghệ rừng' }
      ];
      // 4-row authentic symmetric S'tiêng band (border crimson -> emerald diamond -> gold core -> border crimson)
      const targetRows = [1, 2, 3, 1];
      let rowIdx = 0;
      let stepInRow = 0; // 0: mở thanh go, 1: phóng con thoi màu, 2: dập thanh gỗ
      let woven = [];
      let errors = 0;

      const render = () => {
        const neededColor = palette[targetRows[rowIdx]];
        const loomSvg = `
          <svg viewBox="0 0 280 150" class="rpg-craft-svg" aria-label="Khung cửi lưng đang dệt">
            <!-- Foot beam & breast beam -->
            <rect x="28" y="14" width="224" height="10" rx="4" fill="#6E4221"/>
            <rect x="24" y="126" width="232" height="11" rx="4" fill="#6E4221"/>
            <!-- Warp threads -->
            ${Array.from({ length: 19 }, (_, i) => {
              const x = 44 + i * 10.6;
              const shift = stepInRow >= 1 && i % 2 === rowIdx % 2 ? -2.5 : 0;
              return `<line x1="${x + shift}" y1="24" x2="${x}" y2="126" stroke="${i % 4 === 0 ? '#B21E28' : i % 2 === 0 ? '#1B1618' : '#F3EAD6'}" stroke-width="2.2"/>`;
            }).join('')}
            <!-- Already woven rows at bottom -->
            ${woven
              .map((cIdx, r) => {
                const y = 114 - r * 16;
                return `
                  <rect x="40" y="${y}" width="200" height="14" fill="${palette[cIdx].hex}" rx="2"/>
                  ${Array.from({ length: 8 }, (_, k) => `<polygon points="${56 + k * 24},${y + 2} ${62 + k * 24},${y + 7} ${56 + k * 24},${y + 12} ${50 + k * 24},${y + 7}" fill="#F7EFE0"/>`).join('')}
                `;
              })
              .join('')}
            <!-- Shuttle thread preview before beating -->
            ${
              stepInRow === 2
                ? `<rect x="38" y="${114 - woven.length * 16 - 14}" width="204" height="8" fill="${neededColor.hex}" stroke="#FFF" stroke-dasharray="4 2"/>`
                : ''
            }
          </svg>
        `;

        box.innerHTML = `
          <div class="rpg-step-pills">
            <span class="${stepInRow === 0 ? 'is-now' : 'is-done'}">1. Mở thanh go</span>
            <span class="${stepInRow === 1 ? 'is-now' : stepInRow > 1 ? 'is-done' : ''}">2. Phóng con thoi</span>
            <span class="${stepInRow === 2 ? 'is-now' : ''}">3. Dập thanh gỗ</span>
          </div>
          ${loomSvg}
          <h4>Hàng hoa văn ${rowIdx + 1}/4 — Màu mẫu cần dệt: <span style="color:${neededColor.hex}">■ ${neededColor.name} (${neededColor.note})</span></h4>
          <div class="rpg-sim-actions">
            ${
              stepInRow === 0
                ? `<button type="button" class="btn-pill-crimson" id="btnHeddle">↕ Đạp căng chân &amp; nâng thanh go ${rowIdx % 2 === 0 ? 'Lẻ' : 'Chẵn'}</button>`
                : stepInRow === 1
                  ? palette
                      .map(
                        (p, idx) => `
                    <button type="button" class="rpg-swatch-btn" data-shuttle="${idx}" style="background:${p.hex};">
                      Con thoi ${p.name}
                    </button>
                  `
                      )
                      .join('')
                  : `<button type="button" class="btn-pill-crimson" id="btnBeat">🪵 Kéo thanh đập gỗ dập khít hàng sợi</button>`
            }
          </div>
          <div class="rpg-sim-msg" id="simMsg">${
            stepInRow === 0
              ? 'Đạp thẳng bàn chân giữ căng giàn sợi dọc rồi nhấc thanh go để mở miệng vải.'
              : stepInRow === 1
                ? `Chọn đúng con thoi "${neededColor.name}" luồn ngang qua miệng vải.`
                : 'Kéo mạnh bản gỗ phẳng (thanh đập) về phía người để hàng hoa văn khít đều!'
          }</div>
        `;

        const btnHeddle = box.querySelector('#btnHeddle');
        if (btnHeddle) {
          btnHeddle.onclick = () => {
            stepInRow = 1;
            this._playSound(() => uiChime(360, 0.1));
            render();
          };
        }

        box.querySelectorAll('[data-shuttle]').forEach((b) => {
          b.onclick = () => {
            const picked = Number(b.getAttribute('data-shuttle'));
            if (picked === targetRows[rowIdx]) {
              stepInRow = 2;
              this._playSound(() => uiChime(510, 0.14));
              render();
            } else {
              errors++;
              const msg = box.querySelector('#simMsg');
              msg.textContent = `Nhầm màu chỉ! Hàng ${rowIdx + 1} cần con thoi "${neededColor.name}".`;
              msg.className = 'rpg-sim-msg is-err';
            }
          };
        });

        const btnBeat = box.querySelector('#btnBeat');
        if (btnBeat) {
          btnBeat.onclick = () => {
            this._playSound(() => (AUDIO ? AUDIO.playPestle('cac') : uiChime(240)));
            woven.push(targetRows[rowIdx]);
            rowIdx++;
            stepInRow = 0;
            if (rowIdx >= targetRows.length) {
              this._completeQuest(
                st,
                Math.max(55, 100 - errors * 10),
                'Bốn hàng hoa văn kỷ hà đỏ – xanh – vàng đã hiện lên sắc nét và khít đều trên khung cửi buộc lưng!'
              );
            } else {
              render();
            }
          };
        }
      };
      render();
    }

    // =======================================================================
    // REALISTIC SIMULATION 3: GIÃ GẠO CHÀY ĐÔI & SẨY TRẤU ('gia-gao')
    // =======================================================================
    _simGiaGao(st, box) {
      let phase = 0; // 0: 3-beat pounding, 1: winnowing husks
      let beatStep = 0; // 0='cac' (zone 22%), 1='cum' (zone 52%), 2='cum2' (zone 80%)
      let cycles = 0;
      let misses = 0;
      let cursor = 10;
      let dir = 1;
      let rafId = 0;
      let lastT = performance.now();

      const targets = [
        { kind: 'cac', pos: 22, label: '“CẮC” — Gõ nhẹ chày vào thành cối báo nhịp!' },
        { kind: 'cum', pos: 52, label: '“CÙM” — Chày thứ nhất giã sâu xuống lòng cối!' },
        { kind: 'cum2', pos: 80, label: '“CUM” — Chày thứ hai luân phiên tiếp nhịp!' }
      ];

      const mountPhase1 = () => {
        box.innerHTML = `
          <div class="rpg-step-pills">
            <span class="is-now">Pha 1: Phối chày đôi Cắc – Cùm – Cum (0/3 vòng)</span>
            <span>Pha 2: Sẩy trấu bằng nia tre</span>
          </div>
          <h4 id="ricePrompt">${targets[0].label}</h4>
          <div class="rpg-rhythm-bar">
            <div class="rpg-rhythm-zone is-active" data-z="0" style="left:15%;width:14%;">CẮC</div>
            <div class="rpg-rhythm-zone" data-z="1" style="left:45%;width:14%;">CÙM</div>
            <div class="rpg-rhythm-zone" data-z="2" style="left:73%;width:14%;">CUM</div>
            <div class="rpg-rhythm-needle" id="riceNeedle"></div>
          </div>
          <div class="rpg-sim-actions">
            <button type="button" class="btn-pill-crimson" id="btnHitPestle">🪵 Thả nhịp chày (Phím Space / Click)</button>
          </div>
          <div class="rpg-sim-msg" id="riceMsg">Canh vạch chạy đúng ô sáng màu để giữ nhịp chày đôi không chạm nhau!</div>
        `;

        const needle = box.querySelector('#riceNeedle');
        const promptEl = box.querySelector('#ricePrompt');
        const msgEl = box.querySelector('#riceMsg');
        const zones = box.querySelectorAll('.rpg-rhythm-zone');
        const pill1 = box.querySelector('.rpg-step-pills span');

        const tick = (now) => {
          const dt = Math.min(0.04, (now - lastT) / 1000);
          lastT = now;
          cursor += dir * dt * 56;
          if (cursor >= 96) {
            cursor = 96;
            dir = -1;
          } else if (cursor <= 4) {
            cursor = 4;
            dir = 1;
          }
          if (needle) needle.style.left = `${cursor}%`;
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);

        const onSpace = (e) => {
          if (e.code === 'Space' && phase === 0) {
            e.preventDefault();
            strike();
          }
        };
        window.addEventListener('keydown', onSpace);
        this.questCleanup = () => {
          cancelAnimationFrame(rafId);
          window.removeEventListener('keydown', onSpace);
        };

        const strike = () => {
          const tgt = targets[beatStep];
          if (Math.abs(cursor - tgt.pos) <= 10.5) {
            this._playSound(() => (AUDIO ? AUDIO.playPestle(tgt.kind) : uiChime(220)));
            beatStep++;
            if (beatStep >= 3) {
              beatStep = 0;
              cycles++;
              pill1.textContent = `Pha 1: Phối chày đôi Cắc – Cùm – Cum (${cycles}/3 vòng)`;
              if (cycles >= 3) {
                this.questCleanup();
                this.questCleanup = null;
                phase = 1;
                mountPhase2();
                return;
              }
            }
            zones.forEach((z, idx) => z.classList.toggle('is-active', idx === beatStep));
            promptEl.textContent = targets[beatStep].label;
            msgEl.textContent = `Chuẩn nhịp! Đã hoàn thành ${cycles}/3 chu kỳ Cắc – Cùm – Cum.`;
            msgEl.className = 'rpg-sim-msg';
          } else {
            misses++;
            msgEl.textContent = 'Hơi lệch nhịp — chờ vạch đi vào đúng ô sáng màu!';
            msgEl.className = 'rpg-sim-msg is-err';
          }
        };

        box.querySelector('#btnHitPestle').onclick = strike;
      };

      const mountPhase2 = () => {
        let tosses = 0;
        const renderWinnow = () => {
          const huskLeft = Math.max(0, 12 - tosses * 4);
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ Pha 1: Giã chày đôi</span>
              <span class="is-now">Pha 2: Sẩy trấu nia tre (${tosses}/3)</span>
            </div>
            <svg viewBox="0 0 240 130" class="rpg-craft-svg">
              <ellipse cx="115" cy="72" rx="68" ry="44" fill="#C99B59" stroke="#7A5224" stroke-width="5"/>
              ${Array.from({ length: 18 }, (_, i) => `<circle cx="${82 + (i % 6) * 13}" cy="${56 + Math.floor(i / 6) * 14}" r="3.5" fill="#FFFDF7"/>`).join('')}
              ${Array.from({ length: huskLeft }, (_, i) => `<ellipse cx="${95 + (i % 4) * 16 + tosses * 18}" cy="${48 + Math.floor(i / 4) * 16 - tosses * 6}" rx="4.5" ry="2" fill="#8C5B2B"/>`).join('')}
            </svg>
            <h4>Hất nhẹ chiếc nia đan lồ ô theo chiều gió để vỏ trấu bay sạch (${tosses}/3)</h4>
            <div class="rpg-sim-actions">
              <button type="button" class="btn-pill-crimson" id="btnTossNia">🌬 Hất nia đón gió sẩy trấu</button>
            </div>
          `;
          box.querySelector('#btnTossNia').onclick = () => {
            tosses++;
            this._playSound(() => uiChime(480 + tosses * 60, 0.14));
            if (tosses >= 3) {
              this._completeQuest(
                st,
                Math.max(50, 100 - misses * 6),
                'Mẻ gạo nếp rẫy giã tay trắng thơm nguyên cám đã sẵn sàng cho đêm hội Sóc Bom Bo!'
              );
            } else {
              renderWinnow();
            }
          };
        };
        renderWinnow();
      };

      mountPhase1();
    }

    // =======================================================================
    // REALISTIC SIMULATION 4: RƯỢU CẦN Đ'RẮP S'LUNG ('ruou-can')
    // =======================================================================
    _simRuouCan(st, box) {
      const pool = [
        { id: 'bark', label: '🌿 Vỏ cây rừng Tôm cray năng & thảo mộc', good: true },
        { id: 'rice', label: '🍚 Cơm nếp rẫy đồ chín để nguội', good: true },
        { id: 'husk', label: '🌾 Vỏ trấu sạch tơi xốp dẫn hương', good: true },
        { id: 'chem', label: '⚗ Men cồn công nghiệp', good: false },
        { id: 'raw', label: '🥣 Gạo tẻ sống chưa đồ chín', good: false }
      ];
      let picked = new Set();
      let stepIdx = 0;
      let errors = 0;

      const jarSteps = [
        'Giã nhuyễn vỏ Tôm cray năng làm men lá, trộn đều cùng cơm nếp nguội và trấu sạch',
        'Nén hỗn hợp vào ché gốm cổ (Yàng) và phủ kín lá chuối rừng ủ tự nhiên 30 ngày',
        'Mở ché, đặt lá tươi mới, gài thanh tre chữ thập chặn cái và cắm cần trúc cong chạm đáy',
        'Dùng cang (sừng trâu / ống tre) châm nước suối trong tinh khiết và khấn tạ ơn Yàng'
      ];
      const shuffled = [2, 0, 3, 1];

      const render = () => {
        if (picked.size < 3) {
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-now">Bước 1: Chọn 3 nguyên liệu men rừng chuẩn (${picked.size}/3)</span>
              <span>Bước 2: Quy trình ủ &amp; khai ché</span>
            </div>
            <h4>Chọn đúng 3 nguyên liệu tự nhiên truyền thống để ủ rượu cần Đ'rắp S'lung:</h4>
            <div class="rpg-choice-grid">
              ${pool
                .map(
                  (it) => `
                <button type="button" class="rpg-choice-btn ${picked.has(it.id) ? 'is-done' : ''}" data-ing="${it.id}" ${picked.has(it.id) ? 'disabled' : ''}>
                  ${picked.has(it.id) ? '✓ ' : ''}${it.label}
                </button>
              `
                )
                .join('')}
            </div>
            <div class="rpg-sim-msg" id="wineMsg">Người S'tiêng tuyệt đối không dùng phụ gia công nghiệp khi làm bánh men lá.</div>
          `;
          box.querySelectorAll('[data-ing]').forEach((b) => {
            b.onclick = () => {
              const item = pool.find((x) => x.id === b.getAttribute('data-ing'));
              if (item.good) {
                picked.add(item.id);
                this._playSound(() => uiChime(440 + picked.size * 50));
                render();
              } else {
                errors++;
                const m = box.querySelector('#wineMsg');
                m.textContent = 'Không đúng nguyên liệu truyền thống — hãy chọn vỏ Tôm cray năng, cơm nếp chín nguội và trấu sạch!';
                m.className = 'rpg-sim-msg is-err';
              }
            };
          });
        } else {
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ Bước 1: Nguyên liệu rừng</span>
              <span class="is-now">Bước 2: Thứ tự ủ &amp; khai ché (${stepIdx}/4)</span>
            </div>
            <h4>Thực hiện lần lượt 4 công đoạn chuẩn bị ché rượu cần trưng bày lễ hội:</h4>
            <div class="rpg-order-stack">
              ${shuffled
                .map(
                  (idx) => `
                <button type="button" class="rpg-order-btn ${idx < stepIdx ? 'is-done' : ''}" data-wstep="${idx}" ${idx < stepIdx ? 'disabled' : ''}>
                  ${idx < stepIdx ? `✓ BƯỚC ${idx + 1}: ` : '○ '}${jarSteps[idx]}
                </button>
              `
                )
                .join('')}
            </div>
            <div class="rpg-sim-msg" id="wineMsg">Đã hoàn thành ${stepIdx}/4 công đoạn.</div>
          `;
          box.querySelectorAll('[data-wstep]').forEach((b) => {
            b.onclick = () => {
              const idx = Number(b.getAttribute('data-wstep'));
              if (idx === stepIdx) {
                stepIdx++;
                this._playSound(() => uiChime(420 + stepIdx * 55));
                if (stepIdx >= 4) {
                  this._completeQuest(
                    st,
                    Math.max(55, 100 - errors * 10),
                    "Ché rượu cần Đ'rắp S'lung thơm hương lá rừng đã được bài trí trang trọng bên bếp lửa nhà dài!"
                  );
                } else {
                  render();
                }
              } else {
                errors++;
                const m = box.querySelector('#wineMsg');
                m.textContent = 'Chưa đúng trình tự thời gian — hãy suy nghĩ công đoạn nào cần làm trước!';
                m.className = 'rpg-sim-msg is-err';
              }
            };
          });
        }
      };
      render();
    }

    // =======================================================================
    // REALISTIC SIMULATION 5: ĐAN GÙI LỒ Ô TƯƠI ('dan-gui')
    // =======================================================================
    _simDanGui(st, box) {
      let stage = 0; // 0: chọn lồ ô tươi + dây mây, 1: đan đáy & thân nong mốt/nong hai, 2: hong khói gác bếp
      let mats = new Set();
      let weaveIdx = 0;
      const weaveNeed = 8;
      let smoke = 0;
      let errors = 0;

      const basketSvg = (progress, smoked) => {
        const rows = Math.floor(progress / 2);
        const bodyCol = smoked >= 3 ? '#B67B36' : '#D8C382';
        const darkCol = smoked >= 3 ? '#73451A' : '#8F6A3A';
        return `
          <svg viewBox="0 0 240 155" class="rpg-craft-svg">
            <rect x="84" y="132" width="72" height="10" rx="2" fill="#4B2C14"/>
            <path d="M68 34 L172 34 L154 132 L86 132 Z" fill="#EFE4CC" stroke="#9B8462" stroke-dasharray="4 3"/>
            ${Array.from({ length: rows }, (_, r) => {
              const y = 108 - r * 23;
              return `
                <rect x="74" y="${y}" width="92" height="21" fill="${bodyCol}" rx="2"/>
                ${
                  r === 2
                    ? `<rect x="74" y="${y + 4}" width="92" height="12" fill="#1E1716"/><rect x="74" y="${y + 8}" width="92" height="4" fill="#A61E26"/>`
                    : Array.from({ length: 7 }, (_, k) => `<rect x="${78 + k * 12.5}" y="${y + ((k + r) % 2) * 10}" width="9" height="10" fill="${darkCol}"/>`).join('')
                }
              `;
            }).join('')}
            ${progress >= weaveNeed ? `<ellipse cx="120" cy="34" rx="53" ry="9" fill="none" stroke="#2B1C14" stroke-width="5"/>` : ''}
          </svg>
        `;
      };

      const render = () => {
        if (stage === 0) {
          const opts = [
            { id: 'loo', label: '🎍 Cây lồ ô bánh tẻ 2 năm tuổi (đan ngay khi còn tươi)', ok: true },
            { id: 'may', label: '🪢 Sợi dây mây rừng dẻo bền cạp vành & bện quai', ok: true },
            { id: 'dry', label: '🍂 Tre già phơi khô cứng giòn dễ gãy góc', ok: false },
            { id: 'wire', label: '🔩 Dây kẽm sắt công nghiệp', ok: false }
          ];
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-now">1. Chọn lồ ô tươi (${mats.size}/2)</span><span>2. Đan đáy &amp; thân gùi</span><span>3. Hong khói gác bếp</span>
            </div>
            <h4>Chọn đúng 2 nguyên liệu truyền thống của nghệ nhân đan gùi ("Tanh") S'tiêng:</h4>
            <div class="rpg-choice-grid">
              ${opts
                .map(
                  (o) => `
                <button type="button" class="rpg-choice-btn ${mats.has(o.id) ? 'is-done' : ''}" data-bmat="${o.id}" ${mats.has(o.id) ? 'disabled' : ''}>
                  ${mats.has(o.id) ? '✓ ' : ''}${o.label}
                </button>
              `
                )
                .join('')}
            </div>
            <div class="rpg-sim-msg" id="guiMsg"></div>
          `;
          box.querySelectorAll('[data-bmat]').forEach((b) => {
            b.onclick = () => {
              const found = opts.find((x) => x.id === b.getAttribute('data-bmat'));
              if (found.ok) {
                mats.add(found.id);
                this._playSound(() => uiChime(460));
                if (mats.size === 2) stage = 1;
                render();
              } else {
                errors++;
                const m = box.querySelector('#guiMsg');
                m.textContent = "Người S'tiêng chọn lồ ô 2 năm tuổi đan tươi kết hợp dây mây rừng để không bị gãy góc đáy!";
                m.className = 'rpg-sim-msg is-err';
              }
            };
          });
        } else if (stage === 1) {
          const expect = weaveIdx % 2; // alternating over/under braid
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Lồ ô tươi</span><span class="is-now">2. Đan nan (${weaveIdx}/${weaveNeed})</span><span>3. Hong khói bếp</span>
            </div>
            ${basketSvg(weaveIdx, 0)}
            <h4>Luồn nan xen kẽ đều tay: Nhịp tiếp theo cần <b>${expect === 0 ? '↑ Luồn nan trên' : '↓ Đè nan dưới'}</b></h4>
            <div class="rpg-sim-actions">
              <button type="button" class="${expect === 0 ? 'btn-pill-crimson' : 'rpg-chip-btn'}" data-weave-dir="0">↑ Luồn nan trên</button>
              <button type="button" class="${expect === 1 ? 'btn-pill-crimson' : 'rpg-chip-btn'}" data-weave-dir="1">↓ Đè nan dưới</button>
            </div>
            <div class="rpg-sim-msg" id="guiMsg">Đan từ đế vuông 4 góc lên thân hoa văn đen – đỏ rồi cạp vành mây miệng gùi.</div>
          `;
          box.querySelectorAll('[data-weave-dir]').forEach((b) => {
            b.onclick = () => {
              if (Number(b.getAttribute('data-weave-dir')) === expect) {
                weaveIdx++;
                this._playSound(() => uiChime(390 + weaveIdx * 30, 0.1));
                if (weaveIdx >= weaveNeed) stage = 2;
                render();
              } else {
                errors++;
                const m = box.querySelector('#guiMsg');
                m.textContent = 'Sai nhịp cài nan — hãy luồn xen kẽ trên/dưới để mắt gùi khít chắc!';
                m.className = 'rpg-sim-msg is-err';
              }
            };
          });
        } else {
          box.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Lồ ô tươi</span><span class="is-done">✓ 2. Đan thân &amp; vành</span><span class="is-now">3. Hong khói (${smoke}/3)</span>
            </div>
            ${basketSvg(weaveNeed, smoke)}
            <h4>Treo gùi mới đan lên gác bếp nhà dài hong khói chống mối mọt (${smoke}/3)</h4>
            <p class="rpg-sim-hint">Vì đan bằng lồ ô tươi nên khói bếp ấm sẽ giúp nan khô từ từ, không co ngót và ngả màu vàng hổ phách óng ả.</p>
            <div class="rpg-sim-actions">
              <button type="button" class="btn-pill-crimson" id="btnSmokeGui">🔥 Hong khói bếp củi (${smoke}/3)</button>
            </div>
          `;
          box.querySelector('#btnSmokeGui').onclick = () => {
            smoke++;
            this._playSound(() => uiChime(500 + smoke * 50));
            if (smoke >= 3) {
              this._completeQuest(
                st,
                Math.max(55, 100 - errors * 8),
                'Chiếc gùi Sah lồ ô tươi đã lên màu vàng nâu bóng đẹp sau khi hong khói bếp, bền bỉ suốt hàng chục mùa rẫy!'
              );
            } else {
              render();
            }
          };
        }
      };
      render();
    }

    // =======================================================================
    // REALISTIC SIMULATION 6: BỘ 6 CHIÊNG BẰNG & HÃM ÂM ('cong-chieng')
    // =======================================================================
    _simCongChieng(st, box) {
      const scale = (AUDIO && AUDIO.GONG_SCALE) || [
        { name: 'Chiêng Mẹ', note: 'Mi trầm' },
        { name: 'Chiêng Cha', note: 'Sol trầm' },
        { name: 'Chiêng Chị', note: 'La trung' },
        { name: 'Chiêng Anh', note: 'Đô trung' },
        { name: 'Chiêng Em', note: 'Rê cao' },
        { name: 'Chiêng Út', note: 'Mi cao' }
      ];

      const phraseLen = Math.min(6, 4 + Math.floor(this._count(st.id) / 2));
      const pattern = Array.from({ length: phraseLen }, (_, i) => ({
        idx: i === 0 ? 0 : Math.floor(Math.random() * 6),
        muted: i % 2 === 1
      }));

      let cursor = 0;
      let handMuted = false;
      let playingDemo = false;
      let ready = false;
      let errors = 0;
      const timers = [];
      const mySession = this.questSession;

      const schedule = (fn, ms) => {
        timers.push(
          setTimeout(() => {
            if (this.questSession === mySession) fn();
          }, ms)
        );
      };
      this.questCleanup = () => timers.forEach(clearTimeout);

      box.innerHTML = `
        <p class="rpg-sim-hint">Lắng nghe câu chiêng mẫu của đội nghệ nhân (chú ý cả số chiêng <b>1–6</b> và thế tay <b>○ Ngân mở</b> hay <b>✋ Hãm âm tay trái</b>), rồi đánh đáp lại!</p>
        <div class="rpg-gong-phrase" id="gongPhraseStrip">
          ${pattern
            .map(
              (step, i) => `
            <span class="rpg-phrase-chip" data-pchip="${i}">
              <b>Chiêng ${step.idx + 1}</b>
              <small>${step.muted ? '✋ Hãm gọn' : '○ Ngân mở'}</small>
            </span>
          `
            )
            .join('')}
        </div>

        <div class="rpg-gong-mode-bar">
          <span>Thế tay trái của bạn:</span>
          <button type="button" class="rpg-chip-btn is-active" id="btnModeOpen">○ Ngân mở (Buông vang)</button>
          <button type="button" class="rpg-chip-btn" id="btnModeMute">✋ Hãm âm (Áp lòng bàn tay sau chiêng)</button>
        </div>

        <div class="rpg-6gong-rack">
          ${scale
            .map(
              (g, idx) => `
            <button type="button" class="rpg-gong-btn" data-rgong="${idx}" disabled>
              <span class="rpg-gong-circle" style="width:${64 - idx * 4}px;height:${64 - idx * 4}px;">${idx + 1}</span>
              <strong>${g.name}</strong>
              <small>${g.note}</small>
            </button>
          `
            )
            .join('')}
        </div>

        <div class="rpg-sim-actions">
          <button type="button" class="btn-pill-crimson" id="btnListenGong">▶ Nghe đội chiêng đánh mẫu</button>
        </div>
        <div class="rpg-sim-msg" id="gongMsg">Bấm "Nghe đội chiêng đánh mẫu" để bắt đầu hòa tấu.</div>
      `;

      const gongBtns = Array.from(box.querySelectorAll('[data-rgong]'));
      const chips = Array.from(box.querySelectorAll('[data-pchip]'));
      const btnOpen = box.querySelector('#btnModeOpen');
      const btnMute = box.querySelector('#btnModeMute');
      const btnListen = box.querySelector('#btnListenGong');
      const msgEl = box.querySelector('#gongMsg');

      const setMuteMode = (m) => {
        handMuted = m;
        btnOpen.classList.toggle('is-active', !m);
        btnMute.classList.toggle('is-active', m);
      };
      btnOpen.onclick = () => setMuteMode(false);
      btnMute.onclick = () => setMuteMode(true);

      const triggerVisualAndSound = (idx, muted) => {
        if (this.db.sound !== false && AUDIO && AUDIO.playGong) {
          AUDIO.playGong(idx, muted);
        }
        const b = gongBtns[idx];
        if (b) {
          b.classList.add('is-lit');
          schedule(() => b.classList.remove('is-lit'), 280);
        }
      };

      const playDemo = () => {
        if (playingDemo) return;
        playingDemo = true;
        ready = false;
        cursor = 0;
        chips.forEach((c) => c.classList.remove('is-done', 'is-now'));
        gongBtns.forEach((b) => (b.disabled = true));
        btnListen.disabled = true;
        msgEl.textContent = 'Đang ngân câu chiêng mẫu...';
        msgEl.className = 'rpg-sim-msg';

        pattern.forEach((step, i) => {
          schedule(() => {
            chips.forEach((c, k) => c.classList.toggle('is-now', k === i));
            triggerVisualAndSound(step.idx, step.muted);
          }, 300 + i * 680);
        });

        schedule(() => {
          playingDemo = false;
          ready = true;
          gongBtns.forEach((b) => (b.disabled = false));
          btnListen.disabled = false;
          chips.forEach((c, k) => c.classList.toggle('is-now', k === 0));
          setMuteMode(pattern[0].muted);
          msgEl.textContent = `Đến lượt bạn! Nhịp 1/${pattern.length}: Gõ Chiêng ${pattern[0].idx + 1} (${pattern[0].muted ? '✋ Hãm gọn' : '○ Ngân mở'}).`;
        }, 350 + pattern.length * 680);
      };

      btnListen.onclick = playDemo;

      gongBtns.forEach((btn, idx) => {
        btn.onclick = () => {
          if (!ready) return;
          const expected = pattern[cursor];
          triggerVisualAndSound(idx, handMuted);

          if (idx === expected.idx && handMuted === expected.muted) {
            chips[cursor].classList.remove('is-now');
            chips[cursor].classList.add('is-done');
            cursor++;
            if (cursor >= pattern.length) {
              ready = false;
              this._completeQuest(
                st,
                Math.max(55, 100 - errors * 10),
                'Sáu tiếng chiêng bằng ngân mở và hãm gọn hòa quyện vang vọng khắp núi rừng Sóc Bom Bo!'
              );
            } else {
              const nxt = pattern[cursor];
              chips[cursor].classList.add('is-now');
              setMuteMode(nxt.muted);
              msgEl.textContent = `Chuẩn xác! Nhịp ${cursor + 1}/${pattern.length}: Gõ Chiêng ${nxt.idx + 1} (${nxt.muted ? '✋ Hãm gọn' : '○ Ngân mở'}).`;
              msgEl.className = 'rpg-sim-msg';
            }
          } else {
            errors++;
            msgEl.textContent =
              idx !== expected.idx
                ? `Nhầm chiếc chiêng! Nhịp này cần gõ Chiêng ${expected.idx + 1}.`
                : `Đúng Chiêng ${idx + 1} nhưng cần chuyển thế tay sang "${expected.muted ? '✋ Hãm âm' : '○ Ngân mở'}"!`;
            msgEl.className = 'rpg-sim-msg is-err';
          }
        };
      });
    }

    // -----------------------------------------------------------------------
    // PROFILES, LEADERBOARD, GUIDE & UNLOCKED CULTURAL CODEX
    // -----------------------------------------------------------------------
    _openProfiles() {
      this._openModal(
        'HỒ SƠ CƯ DÂN SÓC BOM BO',
        'Đổi hoặc tạo cư dân mới',
        `
          <p class="rpg-sim-hint">Nhiều người chơi trên cùng thiết bị có thể tạo hồ sơ riêng để lưu cấp độ, tay nghề và bảng vinh danh độc lập.</p>
          <div class="rpg-profile-form">
            <input type="text" id="rpgNewName" maxlength="24" placeholder="Nhập tên cư dân mới..." />
            <button type="button" class="btn-pill-crimson" id="rpgCreateProfile">Tạo cư dân</button>
          </div>
          <div class="rpg-choice-grid" id="rpgProfileRows"></div>
        `
      );
      const listEl = this.modalBody.querySelector('#rpgProfileRows');
      this.db.players.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `rpg-choice-btn ${p.id === this.player.id ? 'is-done' : ''}`;
        btn.textContent = `${p.name} · Cấp ${this._lvl(p)} · ${p.rep || 0} uy tín ${p.id === this.player.id ? '(Đang chọn)' : ''}`;
        btn.onclick = () => {
          this.player = p;
          this.db.active = p.id;
          writeSave(this.db);
          this._updateHUD();
          this._closeModal();
          this._toast(`Chào mừng ${p.name} trở lại Sóc Bom Bo!`);
        };
        listEl.appendChild(btn);
      });

      const input = this.modalBody.querySelector('#rpgNewName');
      const createBtn = this.modalBody.querySelector('#rpgCreateProfile');
      const create = () => {
        const name = (input.value || '').trim();
        if (!name) return input.focus();
        if (this.db.players.some((x) => x.name.toLowerCase() === name.toLowerCase())) {
          this._toast('Tên cư dân này đã có trong sóc!');
          return;
        }
        const np = {
          id: `p-${Date.now()}`,
          name,
          xp: 0,
          riceGold: 0,
          rep: 0,
          counts: {},
          best: {}
        };
        this.db.players.push(np);
        this.player = np;
        this.db.active = np.id;
        writeSave(this.db);
        this._updateHUD();
        this._closeModal();
        this._toast(`Chào đón cư dân mới ${name}!`);
      };
      createBtn.onclick = create;
      input.onkeydown = (e) => {
        if (e.key === 'Enter') create();
      };
    }

    _openLeaderboard() {
      this._openModal(
        'BẢNG VINH DANH CỘNG ĐỒNG',
        'Xếp Hạng Cư Dân Trên Thiết Bị',
        `
          <p class="rpg-sim-hint">Ghi nhận đóng góp gìn giữ tay nghề truyền thống Sóc Bom Bo (lưu trực tiếp trên trình duyệt).</p>
          <div id="rpgRankRows" class="rpg-order-stack"></div>
        `
      );
      const wrap = this.modalBody.querySelector('#rpgRankRows');
      const sorted = [...this.db.players].sort((a, b) => (b.rep || 0) - (a.rep || 0) || b.xp - a.xp);
      wrap.innerHTML = sorted
        .map(
          (p, i) => `
          <div class="rpg-rank-item ${p.id === this.player.id ? 'is-me' : ''}">
            <b>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</b>
            <span>${p.name} ${p.id === this.player.id ? '(Bạn)' : ''} · Cấp ${this._lvl(p)}</span>
            <strong>${(p.rep || 0).toLocaleString('vi-VN')} uy tín · ${this._totalDone(p)} lượt</strong>
          </div>
        `
        )
        .join('');
    }

    _openGuide() {
      this._openModal(
        'HƯỚNG DẪN NHẬP VAI 3D',
        'Khám Phá Sóc Bom Bo — Nhịp Làng 3D',
        `
          <div class="rpg-culture-callout">
            <b>Cách di chuyển &amp; góc nhìn 3D:</b><br/>
            • Dùng phím <b>W, A, S, D</b> hoặc <b>Mũi tên ↑↓←→</b> (hoặc cụm phím cảm ứng trên điện thoại) để đi bộ quanh buôn sóc.<br/>
            • <b>Chạm/click trực tiếp lên mặt đất 3D</b> hoặc nhãn địa điểm để nhân vật tự đi bộ đến nơi.<br/>
            • <b>Giữ và kéo chuột</b> trên khung cảnh 3D để xoay camera 360° quanh nhân vật; cuộn con lăn chuột để phóng gần / thu xa.<br/>
            • Bấm nút <b>"☀ Ban ngày / 🔥 Đêm hội đuốc lồ ô"</b> trên đầu trang để trải nghiệm không gian lửa trại ban đêm!
          </div>
          <p class="rpg-sim-hint">Mỗi nhiệm vụ mô phỏng sát quy trình thực tế của đồng bào S'tiêng tại Sóc Bom Bo (xã Bom Bo, Thành phố Đồng Nai): dựng nhà dài trệt không chân sàn, dệt khung cửi buộc lưng, giã gạo nhịp 3 phách "Cắc – Cùm – Cum", ủ men lá vỏ cây Tôm cray năng, chuốt đan lồ ô tươi và diễn tấu bộ 6 chiêng bằng.</p>
        `
      );
    }

    _openCodex() {
      this._openModal(
        'SỔ TAY DI SẢN SÓC BOM BO',
        'Tư Liệu Thực Tế Mở Khóa Theo Tay Nghề',
        `
          <div class="rpg-codex-grid">
            ${STATIONS.map((s) => {
              const unlocked = this._count(s.id) > 0;
              const h = DATA && DATA.heritages && DATA.heritages[s.id];
              return `
                <div class="rpg-codex-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
                  ${
                    unlocked && h
                      ? `<img src="${h.heroImage}" alt="${h.name}" />`
                      : `<div class="rpg-codex-lock">🔒 Hoàn thành "${s.name}" 1 lần để mở khóa ảnh khảo sát</div>`
                  }
                  <div class="rpg-codex-body">
                    <strong>${s.place}</strong>
                    <p>${s.cultureNote}</p>
                    ${unlocked ? `<a href="#villages/${s.id}">Đọc chuyên khảo &amp; xem video thực tế →</a>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `
      );
    }

    // -----------------------------------------------------------------------
    // REAL-TIME GAME LOOP
    // -----------------------------------------------------------------------
    _loop(now) {
      if (this.destroyed) return;
      const dt = Math.min(0.045, (now - this.lastTime) / 1000 || 0.016);
      this.lastTime = now;
      const t = now * 0.001;

      // 1. Player movement (camera-relative WASD or click-to-walk target)
      let moving = false;
      if (this.modalEl.hidden) {
        const fwdInput = (this.keys.has('up') ? 1 : 0) - (this.keys.has('down') ? 1 : 0);
        const sideInput = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);

        if (fwdInput || sideInput) {
          const moveAngle = Math.atan2(sideInput, -fwdInput) + this.camYaw;
          const speed = 5.4 * dt;
          this.playerPos.x += Math.sin(moveAngle) * speed;
          this.playerPos.z += Math.cos(moveAngle) * speed;
          this.playerYaw = moveAngle;
          moving = true;
        } else if (this.walkTarget) {
          const dx = this.walkTarget.x - this.playerPos.x;
          const dz = this.walkTarget.z - this.playerPos.z;
          const dist = Math.hypot(dx, dz);
          const step = 5.6 * dt;
          if (dist <= Math.max(step, 0.14)) {
            this.playerPos.copy(this.walkTarget);
            this.walkTarget = null;
            this.targetRing.visible = false;
            if (this.autoStation) {
              const st = this.autoStation;
              this.autoStation = null;
              this._openQuest(st);
            }
          } else {
            this.playerPos.x += (dx / dist) * step;
            this.playerPos.z += (dz / dist) * step;
            this.playerYaw = Math.atan2(dx, dz);
            moving = true;
          }
        }

        // Clamp within walkable village bounds (north of stream)
        this.playerPos.x = Math.max(-12.6, Math.min(12.6, this.playerPos.x));
        this.playerPos.z = Math.max(-8.2, Math.min(8.8, this.playerPos.z));
      }

      // Update 3D player avatar pose & limb swing
      this.avatar.position.copy(this.playerPos);
      this.avatar.rotation.y = this.playerYaw;
      const limbs = this.avatar.userData;
      if (moving) {
        this.walkPhase += dt * 11;
        const sw = Math.sin(this.walkPhase) * 0.55;
        limbs.leftLeg.rotation.x = sw;
        limbs.rightLeg.rotation.x = -sw;
        limbs.leftArm.rotation.x = -sw * 0.75;
        limbs.rightArm.rotation.x = sw * 0.75;
        this.avatar.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.045;
      } else {
        limbs.leftLeg.rotation.x *= 0.8;
        limbs.rightLeg.rotation.x *= 0.8;
        limbs.leftArm.rotation.x *= 0.8;
        limbs.rightArm.rotation.x *= 0.8;
        this.avatar.position.y = 0;
      }

      // 2. Check proximity to nearest station artisan
      let closest = null;
      let minD = 2.65;
      STATIONS.forEach((s) => {
        const d = Math.hypot(this.playerPos.x - s.x, this.playerPos.z - s.interactZ);
        if (d < minD) {
          minD = d;
          closest = s;
        }
      });
      if (closest !== this.nearStation) {
        this.nearStation = closest;
        const btn = this.root.querySelector('#rpgInteractBtn');
        const txt = this.root.querySelector('#rpgNearText');
        if (btn) btn.disabled = !closest;
        if (txt) {
          txt.textContent = closest
            ? `Đang đứng cạnh ${closest.npc} (${closest.place}) — Bấm E để thực hành!`
            : 'Dạo bước đến gần các nghệ nhân quanh sân làng để trò chuyện & học nghề.';
        }
      }

      // 3. Ambient village animations (fire, pestles, NPC idle breathing)
      this.flames.forEach((fl, i) => {
        fl.scale.set(1, 0.88 + Math.sin(t * 11 + i * 1.7) * 0.16, 1);
        fl.rotation.y = t * 2.2 + i;
      });
      this.pestleAnim.forEach((p, i) => {
        p.position.y = 0.92 + Math.max(0, Math.sin(t * 3.4 + i * Math.PI)) * 0.22;
      });
      this.npcMeshes.forEach(({ group, phase }) => {
        group.userData.rightArm.rotation.z = -0.12 - Math.sin(t * 2.2 + phase) * 0.08;
      });
      if (this.targetRing.visible) {
        const pulse = 0.9 + Math.sin(t * 6) * 0.14;
        this.targetRing.scale.setScalar(pulse);
      }

      // 4. Smooth third-person follow camera
      this.camYaw += (this.targetCamYaw - this.camYaw) * 0.12;
      this.camPitch += (this.targetCamPitch - this.camPitch) * 0.12;
      this.camDist += (this.targetCamDist - this.camDist) * 0.12;

      const horiz = Math.cos(this.camPitch) * this.camDist;
      const camX = this.playerPos.x + Math.sin(this.camYaw) * horiz;
      const camZ = this.playerPos.z + Math.cos(this.camYaw) * horiz;
      const camY = this.playerPos.y + 0.8 + Math.sin(this.camPitch) * this.camDist;

      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(this.playerPos.x, this.playerPos.y + 0.85, this.playerPos.z);

      this.renderer.render(this.scene, this.camera);

      // 5. Project 3D station nameplates onto HUD (clamped safely inside viewport)
      STATIONS.forEach((s) => {
        const pin = this.stationPins[s.id];
        if (!pin) return;
        const v = new THREE.Vector3(s.x, 2.15, s.z);
        v.project(this.camera);
        if (v.z > 1 || Math.abs(v.x) > 1.12 || Math.abs(v.y) > 1.08) {
          pin.style.display = 'none';
        } else {
          pin.style.display = 'inline-flex';
          const rawX = (v.x * 0.5 + 0.5) * this.w;
          const rawY = (-v.y * 0.5 + 0.5) * this.h;
          const padX = Math.min(92, this.w * 0.14);
          pin.style.left = `${Math.max(padX, Math.min(this.w - padX, rawX))}px`;
          pin.style.top = `${Math.max(66, Math.min(this.h - 14, rawY))}px`;
          pin.classList.toggle('is-near', this.nearStation === s);
        }
      });

      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this.questCleanup) this.questCleanup();
      clearTimeout(this._toastTimer);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('blur', this._onBlur);
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
      if (this.renderer) this.renderer.dispose();
    }
  }

  window.BomboVillageRPG = BomboVillageRPG;
})();

