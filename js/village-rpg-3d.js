/* ==========================================================================
   SÓC BOM BO — NHỊP LÀNG 3D (IMMERSIVE KEYBOARD-DRIVEN 3D ACTION-CRAFT RPG)
   Real-time Three.js third-person / first-person S'tiêng cultural RPG:
     • WASD / Arrows to move, Shift to sprint (stamina), Space to jump
     • Mouse drag or [M] Pointer-Lock mouse-look, Q/C yaw, [V] TPS / FPS / Wide camera
     • [1–4] Tool Belt (Tay không · Cái rựa · Chày gỗ · Đuốc lồ ô)
     • 4 Outer Gathering Zones (Rừng lồ ô, Đồi lúa rẫy, Rừng Tôm cray năng, Bến suối)
     • NPC Roleplay Dialogue ([E], [1–3] choices) + 6 Live Keyboard-Driven 3D Quests:
         1. 'nha-dai'     — Đầm nền đất trệt [A/D], buộc mây [WASD], lợp tranh [Space], đánh lửa [F]
         2. 'det-tho-cam' — Mở thanh go [W], phóng thoi [A/D], dập thanh gỗ [S] trên khung cửi 3D
         3. 'gia-gao'     — Nhịp chày đôi 3 phách [J/K/L] "Cắc – Cùm – Cum" & hất nia [W/D]
         4. 'ruou-can'    — Giã men vỏ cây [Space], ủ ché [WASD/E] & giữ [Space] đong cang nước suối
         5. 'dan-gui'     — Chuốt lồ ô tươi [S], đan cài nan [WASD] & quạt khói gác bếp [F]
         6. 'cong-chieng' — Đánh bộ 6 chiêng bằng bằng phím [1–6] + [Space/Shift] hãm âm tay trái
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'stieng_bombo_rpg_v3';
  const AUDIO = window.BOMBO_AUDIO;
  const DATA = window.BOMBO_DATA;

  const TOOLS = [
    { id: 'hand', key: '1', icon: '✋', name: 'Tay không' },
    { id: 'xagac', key: '2', icon: '🪓', name: 'Cái rựa' },
    { id: 'pestle', key: '3', icon: '🔨', name: 'Chày Nơ-rê' },
    { id: 'torch', key: '4', icon: '🔥', name: 'Đuốc lồ ô' }
  ];

  const ITEMS_META = {
    thatch: { icon: '🌾', name: 'Bó cỏ tranh & mây' },
    bamboo: { icon: '🎋', name: 'Ống lồ ô tươi 2 năm' },
    rice: { icon: '🌾', name: 'Lúa nếp rẫy chín' },
    bark: { icon: '🌿', name: 'Vỏ Tôm cray năng' },
    dye: { icon: '🍃', name: 'Lá chàm & nghệ rừng' },
    water: { icon: '💧', name: 'Cang nước suối trong' }
  };

  const RESOURCE_ZONES = [
    {
      id: 'zone-bamboo',
      name: 'Rừng Lồ Ô & Bãi Cỏ Tranh',
      x: -15.8,
      z: -10.2,
      prompt: 'Chặt lồ ô tươi & cắt cỏ tranh',
      tool: 'xagac',
      gives: { bamboo: 1, thatch: 1 },
      nodes: [
        [-14.6, -9.2],
        [-16.8, -10.6],
        [-15.2, -12.0]
      ]
    },
    {
      id: 'zone-rice',
      name: 'Đồi Lúa Nếp Rẫy Chín Vàng',
      x: 15.8,
      z: -10.2,
      prompt: 'Gặt bó lúa nếp rẫy bằng cái rựa',
      tool: 'xagac',
      gives: { rice: 1 },
      nodes: [
        [14.5, -9.4],
        [16.6, -10.4],
        [15.4, -11.9]
      ]
    },
    {
      id: 'zone-forest',
      name: 'Rừng Già Cây Tôm Cray Năng',
      x: -15.5,
      z: 9.8,
      prompt: 'Hái vỏ Tôm cray năng & lá nhuộm',
      tool: 'xagac',
      gives: { bark: 1, dye: 1 },
      nodes: [
        [-14.3, 8.8],
        [-16.6, 10.2],
        [-15.0, 11.4]
      ]
    },
    {
      id: 'zone-stream',
      name: 'Bến Suối Đá Trong Đầu Nguồn',
      x: 8.6,
      z: 12.2,
      prompt: 'Múc nước suối trong vào cang tre',
      tool: 'hand',
      gives: { water: 1 },
      nodes: [
        [6.8, 12.4],
        [8.8, 12.4],
        [10.8, 12.4]
      ]
    }
  ];

  const STATIONS = [
    {
      id: 'nha-dai',
      name: 'Dựng & Giữ Lửa Nhà Dài Trệt',
      place: 'Nhà Dài Trung Tâm',
      npc: "Già làng Điểu K'Bốt",
      role: 'Chủ làng Sóc Bom Bo',
      x: 0,
      z: -9.0,
      interactX: 0,
      interactZ: -5.8,
      xp: 140,
      riceGold: 65,
      rep: 20,
      npcColor: 0x7a1c24,
      needItem: 'thatch',
      needQty: 2,
      needZone: 'zone-bamboo',
      greeting:
        "Chào con! Người S'tiêng Bù Lơ vùng đồi cao Sóc Bom Bo làm nhà dài trệt sát mặt đất, không kê chân sàn để tránh gió lạnh. Con giúp già cắt cỏ tranh, dây mây ngoài rừng Tây Bắc về dựng gian nhà mới nhé?",
      lore:
        "Nhà dài S'tiêng kết nối toàn bộ bằng dây mây rừng dẻo bền, hai mái cỏ tranh buông thấp gần chạm đất đỏ bazan, chính giữa mở vòm cửa hình tam giác đón ánh nắng vào dãy bếp lửa gia tộc.",
      cultureNote:
        "Kiến trúc nhà dài nền đất trệt (không chân sàn) là nét nhận diện độc đáo của đồng bào S'tiêng vùng cao Sóc Bom Bo, xã Bom Bo, Thành phố Đồng Nai."
    },
    {
      id: 'det-tho-cam',
      name: 'Dệt Thổ Cẩm Khung Cửi Lưng',
      place: 'Hiên Khung Cửi Lưng',
      npc: "Nghệ nhân Thị H'Hương",
      role: 'Nghệ nhân dệt thổ cẩm',
      x: -9.8,
      z: -2.6,
      interactX: -7.2,
      interactZ: -1.8,
      xp: 130,
      riceGold: 60,
      rep: 18,
      npcColor: 0x9e1b24,
      needItem: 'dye',
      needQty: 2,
      needZone: 'zone-forest',
      greeting:
        "Khung cửi buộc lưng đang căng sẵn sợi bông! Em chịu khó chạy vào rừng Tây Nam hái giúp chị 2 nắm lá chàm và củ nghệ rừng để nhuộm chỉ, rồi chị truyền tay nhịp dệt W – A/D – S nhé.",
      lore:
        "Từ tuổi 13–15, phụ nữ S'tiêng đã học phối hợp chân giữ căng sợi, lưng tựa khung và đôi tay đưa thoi để dệt váy K'Nát, khố T'Roanh và tấm chăn gia truyền Niêng Tâk (Di sản quốc gia 375/QĐ-BVHTTDL ngày 21/02/2024).",
      cultureNote:
        "Nghề dệt thổ cẩm của người S'tiêng đã được công nhận Di sản văn hóa phi vật thể quốc gia với kỹ thuật khung cửi buộc lưng và màu nhuộm hoàn toàn từ cây rừng."
    },
    {
      id: 'gia-gao',
      name: 'Giã Gạo Nuôi Quân Đêm Đuốc Lồ Ô',
      place: 'Sân Giã Gạo Đuốc Lồ Ô',
      npc: 'Nghệ nhân Điểu Thị Mai',
      role: 'Đội trưởng giã gạo nuôi quân',
      x: 9.8,
      z: -2.6,
      interactX: 7.2,
      interactZ: -1.8,
      xp: 145,
      riceGold: 65,
      rep: 22,
      npcColor: 0x24593a,
      needItem: 'rice',
      needQty: 2,
      needZone: 'zone-rice',
      greeting:
        "Năm 1965 chuẩn bị Chiến dịch Đồng Xoài – Phước Long, chỉ trong 3 ngày đêm bà con Sóc Bom Bo đã thắp đuốc lồ ô giã 5 tấn gạo nuôi bộ đội! Em cầm cái rựa lên đồi Đông Bắc gặt 2 bó lúa về cùng giã nhịp J – K – L nhé!",
      lore:
        "Ban ngày lên rẫy trồng lúa trồng mì, ban đêm cả sóc giã chày ba, chày tư trên cối gỗ dài nhiều lỗ cối để đảm bảo tới 6 tấn gạo mỗi tuần cho tiền tuyến — tấm lòng yêu nước đã truyền cảm hứng cho ca khúc 'Tiếng chày trên Sóc Bom Bo' (1966) và được ghi danh Di sản quốc gia ngày 27/06/2025.",
      cultureNote:
        "Tập quán giã gạo chày tay S'tiêng (Di sản quốc gia 27/06/2025) là biểu tượng sáng ngời của văn hóa yêu nước, tình quân dân và tấm gương những du kích kiên trung như Già làng Điểu Lên."
    },
    {
      id: 'ruou-can',
      name: "Ủ Rượu Cần Đ'rắp S'lung",
      place: 'Gian Ché Cổ',
      npc: 'Già làng Điểu Đố',
      role: 'Nghệ nhân men lá rừng',
      x: -9.0,
      z: 5.0,
      interactX: -6.8,
      interactZ: 3.6,
      xp: 130,
      riceGold: 55,
      rep: 17,
      npcColor: 0x8a4820,
      needItem: 'bark',
      needQty: 1,
      extraItem: 'water',
      extraQty: 1,
      needZone: 'zone-forest',
      greeting:
        "Muốn ché rượu cần Đ'rắp S'lung thơm thanh tự nhiên, con hãy vào rừng Tây Nam lấy 1 phần vỏ cây Tôm cray năng và ghé Bến Suối Đông Nam múc 1 cang nước trong mang về đây!",
      lore:
        "Rượu cần Đ'rắp S'lung (hay Rơ nơm Đ'rắp, Di sản quốc gia năm 2019) làm từ vỏ cây rừng Tôm cray năng ủ 20–30 ngày trong ché cổ, hội tụ 6 giá trị văn hóa từ lễ Mừng Lúa Mới đến tinh thần đoàn kết, bình đẳng và hiếu khách.",
      cultureNote:
        "Khi khai ché lễ hội, người S'tiêng cài thanh tre chữ thập giữ lá chuối tươi, cắm cần trúc cong chạm đáy và dùng cang đong nước suối mời khách quý quanh bếp lửa."
    },
    {
      id: 'dan-gui',
      name: 'Chuốt Lồ Ô Tươi & Đan Gùi Sah',
      place: 'Xưởng Đan Gùi Lồ Ô',
      npc: "Nghệ nhân Điểu K'Lâm",
      role: 'Nghệ nhân đan gùi Tanh',
      x: 0,
      z: 6.6,
      interactX: 0,
      interactZ: 4.3,
      xp: 135,
      riceGold: 65,
      rep: 19,
      npcColor: 0x3b6032,
      needItem: 'bamboo',
      needQty: 2,
      needZone: 'zone-bamboo',
      greeting:
        "Nghề đan gùi ('Tanh') của người S'tiêng phải đan ngay khi cây lồ ô 2 năm tuổi còn tươi dẻo mới không gãy góc! Con ra rừng lồ ô Tây Bắc chặt 2 ống tươi về đây chú bày cách cài nan nhé.",
      lore:
        "Từ khoảng 13 tuổi, các cậu bé S'tiêng đã được ông, cha truyền dạy nghề đan gùi 'Tanh' bên bếp lửa nhà dài — đan nan khít đựng lúa, nan thưa mang củi rồi hong khói bếp (Di sản quốc gia ngày 06/03/2023).",
      cultureNote:
        "Nghề đan gùi của người S'tiêng tỉnh Bình Phước (nay thuộc Thành phố Đồng Nai) là Di sản văn hóa phi vật thể quốc gia tiêu biểu."
    },
    {
      id: 'cong-chieng',
      name: 'Hòa Tấu Bộ 6 Chiêng Bằng',
      place: 'Sân Hội Cồng Chiêng',
      npc: 'Đội trưởng Điểu Sơn',
      role: 'Nghệ nhân cồng chiêng',
      x: 9.0,
      z: 5.0,
      interactX: 6.8,
      interactZ: 3.6,
      xp: 150,
      riceGold: 70,
      rep: 22,
      npcColor: 0x4b2c5e,
      needItem: null,
      needQty: 0,
      needZone: null,
      greeting:
        "Lửa hội đã bùng sáng! Bộ 6 chiêng bằng S'tiêng từ Chiêng Mẹ đến Chiêng Út sẵn sàng rồi — em đặt tay lên dãy phím 1–6 và phím Space (Hãm âm) để hòa tấu đối đáp cùng đội chiêng nhé!",
      lore:
        "Đồng bào S'tiêng gọi cồng là 'gong' và chiêng là 'ching'; nhóm S'tiêng Bù Lơ lưu giữ dàn 5 cồng có núm và dàn 6 chiêng bằng không núm — vật thiêng đánh thức hồn cốt đại ngàn và nối kết các thế hệ.",
      cultureNote:
        "Sáu chiếc chiêng bằng đại diện cho các thành viên trong đại gia đình S'tiêng, luôn ngân vang trong lễ mừng lúa mới và đêm hội Sóc Bom Bo."
    }
  ];

  // =========================================================================
  // PROCEDURAL TEXTURES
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

  function texOpenWorldGround() {
    return getTex('vground3', 1024, 1024, 1, 1, (ctx, w, h) => {
      ctx.fillStyle = '#537E35';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.fillStyle = i % 3 === 0 ? '#62913F' : i % 3 === 1 ? '#456B2B' : '#6FA049';
        ctx.fillRect(x, y, 3, 3);
      }

      // Northeast golden rice terrace patch
      ctx.fillStyle = 'rgba(178, 134, 52, 0.55)';
      ctx.beginPath();
      ctx.arc(810, 235, 118, 0, Math.PI * 2);
      ctx.fill();

      // Northwest bamboo grove mossy earth
      ctx.fillStyle = 'rgba(54, 78, 38, 0.55)';
      ctx.beginPath();
      ctx.arc(210, 235, 118, 0, Math.PI * 2);
      ctx.fill();

      // Southwest deep forest humus
      ctx.fillStyle = 'rgba(72, 54, 34, 0.52)';
      ctx.beginPath();
      ctx.arc(215, 735, 115, 0, Math.PI * 2);
      ctx.fill();

      const drawTrail = (pts, width) => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#824D2E';
        ctx.lineWidth = width + 10;
        ctx.beginPath();
        pts.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();

        ctx.strokeStyle = '#B57449';
        ctx.lineWidth = width;
        ctx.beginPath();
        pts.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
      };

      // Village plaza & radiating basalt trails to 6 stations + 4 outer zones
      drawTrail([[512, 512], [512, 290]], 42); // North Longhouse
      drawTrail([[512, 512], [315, 445], [210, 250]], 32); // Loom -> Bamboo grove
      drawTrail([[512, 512], [710, 445], [810, 250]], 32); // Rice mortar -> Rice hill
      drawTrail([[512, 512], [325, 625], [215, 735]], 32); // Wine -> Forest
      drawTrail([[512, 512], [512, 665]], 36); // Basketry
      drawTrail([[512, 512], [695, 625], [685, 795]], 32); // Gongs -> Stream bank

      // Central compacted red-basalt festival courtyard
      ctx.fillStyle = '#8F5636';
      ctx.beginPath();
      ctx.arc(512, 512, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#BA7A50';
      ctx.beginPath();
      ctx.arc(512, 512, 98, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function texRpgThatch() {
    return getTex('rpgthatch3', 256, 256, 3, 2, (ctx, w, h) => {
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
    return getTex('rpgbamboo3', 128, 128, 3, 2, (ctx, w, h) => {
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
    return getTex('rpgbrocade3', 128, 128, 1, 1, (ctx, w, h) => {
      ctx.fillStyle = '#181416';
      ctx.fillRect(0, 0, w, h);
      [18, 60, 100].forEach((y, idx) => {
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
  // SAVE DATA & SOUND HELPERS
  // =========================================================================
  function defaultPlayer(id = 'p-1', name = 'Điểu K\' Minh') {
    return {
      id,
      name,
      xp: 0,
      riceGold: 0,
      rep: 0,
      counts: {},
      best: {},
      bag: { thatch: 0, bamboo: 0, rice: 0, bark: 0, dye: 0, water: 0 }
    };
  }

  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && Array.isArray(raw.players) && raw.players.length) {
        raw.players.forEach((p) => {
          p.bag = Object.assign({ thatch: 0, bamboo: 0, rice: 0, bark: 0, dye: 0, water: 0 }, p.bag || {});
          p.counts = p.counts || {};
          p.best = p.best || {};
        });
        return raw;
      }
    } catch (_) {}
    return {
      active: 'p-1',
      sound: true,
      night: false,
      players: [defaultPlayer()]
    };
  }

  function writeSave(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  // Physical scan-code normalizer (100% immune to Vietnamese UniKey/EVKey Telex & Shift/CapsLock!)
  function normKey(e) {
    const c = e.code || '';
    if (c === 'ArrowUp') return 'ARROWUP';
    if (c === 'ArrowDown') return 'ARROWDOWN';
    if (c === 'ArrowLeft') return 'ARROWLEFT';
    if (c === 'ArrowRight') return 'ARROWRIGHT';
    if (c.startsWith('Key') && c.length === 4) return c.slice(3);
    if (c.startsWith('Digit') && c.length === 6) return c.slice(5);
    if (c.startsWith('Numpad') && c.length === 7 && c[6] >= '0' && c[6] <= '9') return c.slice(6);
    if (c === 'Space') return 'SPACE';
    if (c === 'ShiftLeft' || c === 'ShiftRight') return 'SHIFT';
    if (c === 'Escape') return 'ESCAPE';
    if (c === 'Enter' || c === 'NumpadEnter') return 'ENTER';
    return (e.key || '').toUpperCase();
  }

  function sfxTone(freq = 440, dur = 0.14, type = 'triangle', vol = 0.12) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window.__rpgAC) window.__rpgAC = new AC();
      const ctx = window.__rpgAC;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.22, now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  // =========================================================================
  // MAIN 3D ACTION-CRAFT RPG ENGINE
  // =========================================================================
  class BomboVillageRPG {
    constructor(rootEl, initialTarget = '') {
      this.root = rootEl;
      this.destroyed = false;
      this.db = loadSave();
      this.player = this.db.players.find((p) => p.id === this.db.active) || this.db.players[0];

      // Movement & Physics state
      this.keys = new Set();
      this.keyLastSeen = {};
      this.touchDirs = new Set();
      this.playerPos = new THREE.Vector3(0, 0, -2.2);
      this.playerVelY = 0;
      this.onGround = true;
      this.playerYaw = Math.PI; // facing North toward village bonfire & main longhouse
      this.walkPhase = 0;
      this.swingTimer = 0;
      this.stamina = 100;
      this.equippedIdx = 0;

      // Camera: 0 = Close Over-Shoulder RPG, 1 = First-Person (FPS), 2 = Wide Village TPS
      this.camMode = 0;
      this.camYaw = 0;
      this.camPitch = 0.24;
      this.camDist = 5.2;
      this.targetCamYaw = 0;
      this.targetCamPitch = 0.24;
      this.targetCamDist = 5.2;
      this.camFocusOverride = null; // { pos: Vector3, look: Vector3 } during dialogue or 3D craft

      // Interaction & Quest tracking
      this.mode = 'explore'; // 'explore' | 'dialogue' | 'craft' | 'win' | 'menu'
      this.activeQuest = null; // { stationId, step: 'gather' | 'return' }
      this.nearTarget = null; // { kind: 'station' | 'node', data, dist }
      this.walkTarget = null;

      // 3D World dynamic collections
      this.flames = [];
      this.torchLights = [];
      this.npcMeshes = [];
      this.resourceNodes = [];
      this.particles = [];
      this.shockwaves = [];
      this.stationPins = {};
      this.craftCleanup = null;
      this.craftSession = 0;

      // Interactive 3D Station Rigs
      this.houseRig = null;
      this.loomRig = null;
      this.riceRig = null;
      this.wineRig = null;
      this.basketRig = null;
      this.gongDiscs = [];

      this._renderShell();
      this._initThree();
      this._buildOpenVillageWorld();
      this._buildPlayerAvatar();
      this._applyAtmosphere();
      this._bindEvents();
      this._selectTool(0, true);
      this._refreshHUD();

      if (initialTarget) {
        const craftPrefix = initialTarget.startsWith('craft-') ? initialTarget.slice(6) : '';
        const st = STATIONS.find((s) => s.id === (craftPrefix || initialTarget));
        if (st) {
          if (craftPrefix) this._start3DCraft(st, false);
          else this._openNpcDialogue(st);
        }
      }

      this.lastTime = performance.now();
      this._loop(this.lastTime);
    }

    _lvl(p = this.player) {
      return Math.floor((p.xp || 0) / 250) + 1;
    }

    _count(stId, p = this.player) {
      return (p.counts && p.counts[stId]) || 0;
    }

    _totalDone(p = this.player) {
      return Object.values(p.counts || {}).reduce((a, b) => a + b, 0);
    }

    _sound(fn) {
      if (this.db.sound !== false) fn();
    }

    // -----------------------------------------------------------------------
    // FULL-SCREEN / WIDE IMMERSIVE RPG VIEWPORT + OVERLAY HUD
    // -----------------------------------------------------------------------
    _renderShell() {
      this.root.innerHTML = `
        <section class="rpg-page">
          <div class="container rpg-container">
            <div class="rpg-header-strip">
              <div>
                <h1 class="rpg-main-title">Sóc Bom Bo — Nhịp Làng 3D</h1>
                <p class="rpg-main-sub">Nhập vai cư dân S'tiêng đi rừng thu hoạch nguyên liệu, trò chuyện cùng nghệ nhân và dùng bàn phím thực hành 6 nghề truyền thống ngay trong không gian 3D.</p>
              </div>
              <div class="rpg-top-actions">
                <button type="button" class="rpg-chip-btn" id="rpgCamBtn" title="Phím V">🎥 Góc nhìn: Sau vai (V)</button>
                <button type="button" class="rpg-chip-btn" id="rpgNightBtn" title="Phím N">☀ Ban ngày (N)</button>
                <button type="button" class="rpg-chip-btn" id="rpgQuestLogBtn" title="Phím J">📜 Việc làng (J)</button>
                <button type="button" class="rpg-chip-btn" id="rpgCodexBtn" title="Phím B">📖 Sổ tay (B)</button>
                <button type="button" class="rpg-chip-btn" id="rpgProfileBtn" title="Phím P">👤 Cư dân &amp; Hạng (P)</button>
                <button type="button" class="rpg-chip-btn" id="rpgSoundBtn">🔊 Âm thanh</button>
                <button type="button" class="rpg-full-cta" id="rpgFullBtn" title="Phím Z">⛶ Toàn màn hình (Z)</button>
              </div>
            </div>

            <!-- MAIN IMMERSIVE 3D RPG STAGE -->
            <div class="rpg-viewport" id="rpgViewport" tabindex="-1">
              <canvas id="rpgCanvas" class="rpg-canvas"></canvas>

              <!-- 3D Projected World Pins -->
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

              <!-- TOP-LEFT HUD: CHARACTER STATUS, STAMINA & GÙI SAH BAG -->
              <div class="rpg-hud-tl">
                <div class="rpg-char-box">
                  <div class="rpg-avatar-emblem" id="rpgAvatarEmblem">🏹</div>
                  <div class="rpg-char-bars">
                    <div class="rpg-char-row">
                      <strong id="rpgPlayerName">Điểu K' Minh</strong>
                      <span class="rpg-lvl-pill" id="rpgLevel">Cấp 1</span>
                    </div>
                    <div class="rpg-bar-row" title="Kinh nghiệm (EXP)">
                      <span>EXP</span>
                      <div class="rpg-bar-track"><i id="rpgXpFill"></i></div>
                      <small id="rpgXpText">0/250</small>
                    </div>
                    <div class="rpg-bar-row" title="Thể lực chạy nhanh (Shift)">
                      <span>SỨC</span>
                      <div class="rpg-bar-track rpg-bar-track--stam"><i id="rpgStamFill" style="width:100%"></i></div>
                      <small id="rpgGoldRep">🌾 0 · ✦ 0</small>
                    </div>
                  </div>
                </div>

                <div class="rpg-bag-strip" id="rpgBagStrip" title="Nguyên liệu trong Gùi Sah đeo lưng"></div>
              </div>

              <!-- TOP-RIGHT HUD: FULLSCREEN BUTTON + LIVE MINIMAP RADAR + ACTIVE QUEST TRACKER -->
              <div class="rpg-hud-tr">
                <div class="rpg-tr-toprow">
                  <button type="button" class="rpg-inner-full-btn" id="rpgInnerFullBtn" title="Bật / Tắt toàn màn hình (Phím Z)">
                    <span>⛶</span> <b id="rpgInnerFullText">Toàn màn hình</b> <kbd>Z</kbd>
                  </button>
                  <div class="rpg-radar-wrap">
                    <canvas id="rpgMinimap" width="136" height="136" class="rpg-minimap"></canvas>
                    <span class="rpg-radar-north">BẮC</span>
                  </div>
                </div>
                <div class="rpg-tracker-box" id="rpgTrackerBox">
                  <div class="rpg-tracker-head">★ MỤC TIÊU HIỆN TẠI</div>
                  <div class="rpg-tracker-body" id="rpgTrackerBody">
                    Dạo bước bằng <b>WASD</b> đến gặp một nghệ nhân có dấu <b>[!]</b> quanh sân làng và nhấn <b>[E]</b>.
                  </div>
                </div>
              </div>

              <!-- CENTER INTERACTION PROMPT PILL (WHEN NEAR NPC OR RESOURCE NODE) -->
              <div class="rpg-interact-prompt" id="rpgInteractPrompt" hidden>
                <kbd>E</kbd> <span id="rpgPromptLabel">Trò chuyện</span>
              </div>

              <!-- TOAST BANNER -->
              <div class="rpg-toast" id="rpgToast" role="status"></div>

              <!-- BOTTOM EXPLORE HUD: KEYBOARD CONTROLS BAR + 4-SLOT TOOL HOTBAR + TOUCH DPAD -->
              <div class="rpg-hud-bottom" id="rpgExploreHud">
                <div class="rpg-dpad" aria-label="Di chuyển cảm ứng">
                  <button type="button" data-move="up">W</button>
                  <button type="button" data-move="left">A</button>
                  <button type="button" data-move="down">S</button>
                  <button type="button" data-move="right">D</button>
                  <button type="button" class="rpg-dpad-act" id="rpgTouchActBtn">E</button>
                </div>

                <div class="rpg-hotbar" id="rpgHotbar" role="toolbar" aria-label="Công cụ cầm tay (Phím 1-4)">
                  ${TOOLS.map(
                    (t, idx) => `
                    <button type="button" class="rpg-slot ${idx === 0 ? 'is-active' : ''}" data-tool-idx="${idx}">
                      <kbd>${t.key}</kbd>
                      <span class="rpg-slot-ico">${t.icon}</span>
                      <small>${t.name}</small>
                    </button>
                  `
                  ).join('')}
                </div>

                <div class="rpg-key-legend">
                  <span><kbd>WASD</kbd> Đi bộ</span>
                  <span><kbd>Shift</kbd> Chạy</span>
                  <span><kbd>Space</kbd> Nhảy</span>
                  <span><kbd>Q/C</kbd> Xoay cam</span>
                  <span><kbd>Z</kbd> Toàn màn hình</span>
                  <span><kbd>E</kbd> Tương tác</span>
                </div>
              </div>

              <!-- RPG NPC DIALOGUE OVERLAY (KEYBOARD [1][2][3][Esc]) -->
              <div class="rpg-dialogue-panel" id="rpgDialoguePanel" hidden>
                <div class="rpg-dialogue-header">
                  <span class="rpg-dialogue-npc" id="rpgDlgNpc">Nghệ nhân</span>
                  <span class="rpg-dialogue-place" id="rpgDlgPlace">Địa điểm</span>
                </div>
                <p class="rpg-dialogue-text" id="rpgDlgText"></p>
                <div class="rpg-dialogue-choices" id="rpgDlgChoices"></div>
              </div>

              <!-- IN-WORLD 3D KEYBOARD CRAFT ACTION HUD (NO FULLSCREEN POPUP BLOCKING 3D!) -->
              <div class="rpg-craft-hud" id="rpgCraftHud" hidden>
                <div class="rpg-craft-top">
                  <div>
                    <span class="rpg-craft-tag" id="rpgCraftTag">THỰC HÀNH NGHỀ</span>
                    <h3 id="rpgCraftTitle">Tên nhiệm vụ</h3>
                  </div>
                  <button type="button" class="rpg-chip-btn" id="rpgCraftExitBtn">✕ Rời trạm (Esc)</button>
                </div>
                <div id="rpgCraftBody" class="rpg-craft-body"></div>
              </div>

              <!-- QUEST LOG / CODEX / PROFILE OVERLAY DRAWER -->
              <div class="rpg-modal-backdrop" id="rpgModal" hidden role="dialog" aria-modal="true">
                <div class="rpg-modal-card">
                  <div class="rpg-modal-head">
                    <div>
                      <span class="rpg-modal-badge" id="rpgModalBadge">NHẬT KÝ SÓC BOM BO</span>
                      <h2 id="rpgModalTitle">Việc làng</h2>
                    </div>
                    <button type="button" class="rpg-modal-close" id="rpgModalClose" aria-label="Đóng (Esc)">✕</button>
                  </div>
                  <div id="rpgModalBody" class="rpg-modal-body"></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      `;

      this.viewport = this.root.querySelector('#rpgViewport');
      this.canvas = this.root.querySelector('#rpgCanvas');
      this.minimapCtx = this.root.querySelector('#rpgMinimap').getContext('2d');
      this.promptEl = this.root.querySelector('#rpgInteractPrompt');
      this.promptLabel = this.root.querySelector('#rpgPromptLabel');
      this.toastEl = this.root.querySelector('#rpgToast');
      this.exploreHud = this.root.querySelector('#rpgExploreHud');
      this.dlgPanel = this.root.querySelector('#rpgDialoguePanel');
      this.craftHud = this.root.querySelector('#rpgCraftHud');
      this.craftBody = this.root.querySelector('#rpgCraftBody');
      this.modalEl = this.root.querySelector('#rpgModal');
      this.modalBadge = this.root.querySelector('#rpgModalBadge');
      this.modalTitle = this.root.querySelector('#rpgModalTitle');
      this.modalBody = this.root.querySelector('#rpgModalBody');

      STATIONS.forEach((s) => {
        this.stationPins[s.id] = this.root.querySelector(`[data-pin="${s.id}"]`);
      });
    }

    // -----------------------------------------------------------------------
    // THREE.JS INITIALIZATION
    // -----------------------------------------------------------------------
    _initThree() {
      const w = Math.max(320, this.viewport.clientWidth);
      const h = Math.max(480, this.viewport.clientHeight);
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
      this.scene.background = new THREE.Color(0xd6e8f6);
      this.scene.fog = new THREE.FogExp2(0xd6e8f6, 0.015);

      this.camera = new THREE.PerspectiveCamera(54, w / h, 0.15, 120);

      this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x6b533b, 1.05);
      this.scene.add(this.hemiLight);

      this.sunLight = new THREE.DirectionalLight(0xffe7c0, 1.28);
      this.sunLight.position.set(16, 26, 14);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 70;
      this.sunLight.shadow.camera.left = -24;
      this.sunLight.shadow.camera.right = 24;
      this.sunLight.shadow.camera.top = 24;
      this.sunLight.shadow.camera.bottom = -24;
      this.sunLight.shadow.bias = -0.0005;
      this.scene.add(this.sunLight);

      this.bonfireLight = new THREE.PointLight(0xff7b24, 1.4, 16, 1.7);
      this.bonfireLight.position.set(0, 1.5, 0);
      this.scene.add(this.bonfireLight);

      this.raycaster = new THREE.Raycaster();
    }

    _terrainHeight(x, z) {
      // Gentle upland rise on Northeast rice hill & outer perimeter ridges
      let y = 0;
      const dRice = Math.hypot(x - 16.0, z + 10.5);
      if (dRice < 6.2) {
        y += Math.cos((dRice / 6.2) * (Math.PI / 2)) * 0.65;
      }
      const dist = Math.hypot(x, z);
      if (dist > 19.5) {
        y += (dist - 19.5) * 0.16;
      }
      return y;
    }

    _applyAtmosphere() {
      const night = Boolean(this.db.night);
      const btn = this.root.querySelector('#rpgNightBtn');
      if (btn) btn.textContent = night ? '🔥 Đêm đuốc (N)' : '☀ Ban ngày (N)';

      if (night) {
        this.scene.background.setHex(0x131926);
        this.scene.fog.color.setHex(0x131926);
        this.hemiLight.intensity = 0.36;
        this.hemiLight.color.setHex(0x7c92c4);
        this.sunLight.intensity = 0.2;
        this.sunLight.color.setHex(0x8aa4d6);
        this.bonfireLight.intensity = 2.8;
        this.torchLights.forEach((l) => (l.intensity = 1.7));
      } else {
        this.scene.background.setHex(0xd6e8f6);
        this.scene.fog.color.setHex(0xd6e8f6);
        this.hemiLight.intensity = 1.05;
        this.hemiLight.color.setHex(0xfffaf0);
        this.sunLight.intensity = 1.28;
        this.sunLight.color.setHex(0xffe7c0);
        this.bonfireLight.intensity = 1.1;
        this.torchLights.forEach((l) => (l.intensity = 0.45));
      }
    }

    // -----------------------------------------------------------------------
    // 3D OPEN VILLAGE + 6 LIVE CRAFT RIGS + 4 NATURAL GATHERING ZONES
    // -----------------------------------------------------------------------
    _buildOpenVillageWorld() {
      const thatchMat = new THREE.MeshStandardMaterial({ map: texRpgThatch(), roughness: 0.94 });
      const bambooMat = new THREE.MeshStandardMaterial({ map: texRpgBamboo(), roughness: 0.86, side: THREE.DoubleSide });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c381c, roughness: 0.84 });
      const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b2210, roughness: 0.88 });
      const brocadeMat = new THREE.MeshStandardMaterial({ map: texRpgBrocade(), roughness: 0.82, side: THREE.DoubleSide });
      this.sharedMats = { thatchMat, bambooMat, woodMat, darkWood, brocadeMat };

      // 1. Sculpted Open-World Terrain (52 x 46)
      const groundGeo = new THREE.PlaneGeometry(52, 46, 52, 46);
      groundGeo.rotateX(-Math.PI / 2);
      const pos = groundGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const gx = pos.getX(i);
        const gz = pos.getZ(i);
        pos.setY(i, this._terrainHeight(gx, gz));
      }
      groundGeo.computeVertexNormals();
      this.groundMesh = new THREE.Mesh(
        groundGeo,
        new THREE.MeshStandardMaterial({ map: texOpenWorldGround(), roughness: 0.94 })
      );
      this.groundMesh.receiveShadow = true;
      this.scene.add(this.groundMesh);

      // 2. Southern Stream & Log Bridge (z = 13.6)
      const stream = new THREE.Mesh(
        new THREE.PlaneGeometry(52, 2.8),
        new THREE.MeshStandardMaterial({ color: 0x37839c, roughness: 0.2, metalness: 0.18 })
      );
      stream.rotation.x = -Math.PI / 2;
      stream.position.set(0, 0.04, 13.8);
      this.scene.add(stream);

      for (let b = -4; b <= 4; b++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.34), woodMat);
        plank.position.set(0, 0.14, 13.8 + b * 0.36);
        plank.castShadow = true;
        this.scene.add(plank);
      }

      // 3. Central Village Bonfire & S'tiêng Festival Pole (0, 0)
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c554f, roughness: 0.9 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), stoneMat);
        st.position.set(Math.cos(a) * 0.95, 0.09, Math.sin(a) * 0.95);
        st.castShadow = true;
        this.scene.add(st);
      }
      for (let i = 0; i < 6; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.5, 7), darkWood);
        log.position.set(0, 0.2, 0);
        log.rotation.z = 0.45;
        log.rotation.y = (i / 6) * Math.PI * 2;
        this.scene.add(log);
      }
      const centerFlame = this._makeFlame(2.0);
      centerFlame.position.set(0, 0.18, 0);
      this.scene.add(centerFlame);

      // Waypoint Objective Beacon (glowing ring + floating diamond)
      this.waypointGroup = new THREE.Group();
      const wpRing = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.75, 28),
        new THREE.MeshBasicMaterial({ color: 0xffdf6b, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      wpRing.rotation.x = -Math.PI / 2;
      wpRing.position.y = 0.06;
      const wpBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.58, 3.8, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffdf6b, side: THREE.DoubleSide, transparent: true, opacity: 0.16 })
      );
      wpBeam.position.y = 1.9;
      const wpGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshBasicMaterial({ color: 0xffe885 })
      );
      wpGem.position.y = 2.6;
      this.waypointGem = wpGem;
      this.waypointGroup.add(wpRing, wpBeam, wpGem);
      this.waypointGroup.visible = false;
      this.scene.add(this.waypointGroup);

      // 4. STATION 1: NHÀ DÀI TRUNG TÂM (0, -9.0) + Interactive Build Frame
      const mainHouse = this._makeGroundLonghouse(6.4, 2.7, 2.25, thatchMat, bambooMat, darkWood);
      mainHouse.position.set(0, 0, -9.6);
      this.scene.add(mainHouse);

      // Interactive new bay frame right beside main longhouse for live construction!
      const buildGroup = new THREE.Group();
      buildGroup.position.set(2.4, 0, -6.2);
      const buildPlinth = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.1, 1.6),
        new THREE.MeshStandardMaterial({ color: 0xb5835a, roughness: 0.95 })
      );
      buildPlinth.position.y = 0.05;
      buildPlinth.receiveShadow = true;
      buildGroup.add(buildPlinth);

      const buildRafters = new THREE.Group();
      [-0.75, 0, 0.75].forEach((rx) => {
        [-1, 1].forEach((side) => {
          const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.45, 6), darkWood);
          beam.position.set(rx, 0.65, side * 0.36);
          beam.rotation.x = side * 0.56;
          buildRafters.add(beam);
        });
      });
      buildRafters.visible = false;
      buildGroup.add(buildRafters);

      const buildRoof = new THREE.Group();
      [-1, 1].forEach((side) => {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 1.5), thatchMat);
        sl.position.set(0, 0.68, side * 0.42);
        sl.rotation.x = side * 0.62;
        buildRoof.add(sl);
      });
      buildRoof.visible = false;
      buildGroup.add(buildRoof);

      const buildFire = this._makeFlame(0.85);
      buildFire.position.set(0, 0.12, 0.45);
      buildFire.visible = false;
      buildGroup.add(buildFire);
      this.scene.add(buildGroup);
      this.houseRig = { plinth: buildPlinth, rafters: buildRafters, roof: buildRoof, fire: buildFire };

      // 5. STATION 2: HIÊN KHUNG CỬI LƯNG (-9.8, -2.6)
      const weaveHouse = this._makeGroundLonghouse(3.8, 2.0, 1.65, thatchMat, bambooMat, darkWood);
      weaveHouse.position.set(-10.8, 0, -3.6);
      weaveHouse.rotation.y = 0.32;
      this.scene.add(weaveHouse);

      const weaveMat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.03, 1.5), bambooMat);
      weaveMat.position.set(-8.9, 0.02, -2.0);
      weaveMat.receiveShadow = true;
      this.scene.add(weaveMat);

      const loomCloth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.035, 0.62), brocadeMat);
      loomCloth.position.set(-8.9, 0.18, -2.0);
      this.scene.add(loomCloth);

      const heddleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 8), woodMat);
      heddleBar.rotation.x = Math.PI / 2;
      heddleBar.position.set(-8.9, 0.25, -2.0);
      this.scene.add(heddleBar);

      const shuttleMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.04, 0.26),
        new THREE.MeshStandardMaterial({ color: 0xc92530, roughness: 0.6 })
      );
      shuttleMesh.position.set(-8.9, 0.22, -2.28);
      this.scene.add(shuttleMesh);
      this.loomRig = { cloth: loomCloth, heddle: heddleBar, shuttle: shuttleMesh };

      // 6. STATION 3: SÂN GIÃ GẠO ĐUỐC LỒ Ô (9.8, -2.6)
      const riceHouse = this._makeGroundLonghouse(3.8, 2.0, 1.65, thatchMat, bambooMat, darkWood);
      riceHouse.position.set(10.8, 0, -3.6);
      riceHouse.rotation.y = -0.32;
      this.scene.add(riceHouse);

      const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.66, 16), woodMat);
      mortar.position.set(8.8, 0.33, -2.0);
      mortar.castShadow = true;
      this.scene.add(mortar);

      const riceFill = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.07, 14),
        new THREE.MeshStandardMaterial({ color: 0xf7eed7 })
      );
      riceFill.position.set(8.8, 0.65, -2.0);
      this.scene.add(riceFill);

      const pestle1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.38, 8), darkWood);
      pestle1.position.set(8.62, 1.05, -2.0);
      pestle1.rotation.z = 0.16;
      pestle1.castShadow = true;
      const pestle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.38, 8), darkWood);
      pestle2.position.set(8.98, 1.05, -2.0);
      pestle2.rotation.z = -0.16;
      pestle2.castShadow = true;
      this.scene.add(pestle1, pestle2);

      const niaTray = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.05, 18), bambooMat);
      niaTray.position.set(8.1, 0.32, -1.25);
      this.scene.add(niaTray);
      this.riceRig = { mortar, pestle1, pestle2, niaTray };

      this._addTorch(7.5, -1.2);
      this._addTorch(10.2, -1.1);

      // 7. STATION 4: GIAN CHÉ CỔ RƯỢU CẦN (-9.0, 5.0)
      const wineHouse = this._makeGroundLonghouse(3.5, 1.9, 1.56, thatchMat, bambooMat, darkWood);
      wineHouse.position.set(-9.8, 0, 6.2);
      wineHouse.rotation.y = 2.75;
      this.scene.add(wineHouse);

      const jarMat = new THREE.MeshStandardMaterial({ color: 0x6e3116, roughness: 0.26, metalness: 0.1 });
      const mainJar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.78, 16), jarMat);
      mainJar.position.set(-8.2, 0.39, 4.5);
      mainJar.castShadow = true;
      this.scene.add(mainJar);

      [-8.9, -7.5].forEach((jx) => {
        const j = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.62, 14), jarMat);
        j.position.set(jx, 0.31, 4.7);
        j.castShadow = true;
        this.scene.add(j);
      });

      const reedGroup = new THREE.Group();
      [-0.25, 0.25].forEach((rx) => {
        const reed = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 0.95, 6),
          new THREE.MeshStandardMaterial({ color: 0xd8b45c })
        );
        reed.position.set(-8.2 + rx * 0.5, 0.95, 4.5);
        reed.rotation.z = rx * 0.9;
        reedGroup.add(reed);
      });
      this.scene.add(reedGroup);
      this.wineRig = { mainJar, reedGroup };

      // 8. STATION 5: XƯỞNG ĐAN GÙI LỒ Ô (0, 6.6)
      const basketMatPlane = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 1.6), bambooMat);
      basketMatPlane.position.set(0, 0.02, 6.2);
      basketMatPlane.receiveShadow = true;
      this.scene.add(basketMatPlane);

      const liveBasket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.18, 0.68, 16, 1, true),
        new THREE.MeshStandardMaterial({ map: texRpgBamboo(), roughness: 0.8, side: THREE.DoubleSide })
      );
      liveBasket.position.set(0, 0.35, 6.1);
      liveBasket.castShadow = true;
      this.scene.add(liveBasket);

      [-0.78, 0.78].forEach((bx) => {
        const g = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.54, 14, 1, true), bambooMat);
        g.position.set(bx, 0.28, 6.25);
        g.castShadow = true;
        this.scene.add(g);
      });
      this.basketRig = { liveBasket };
      this._addTorch(-1.6, 5.6);

      // 9. STATION 6: SÂN HỘI CỒNG CHIÊNG (9.0, 5.0)
      const pav = new THREE.Group();
      pav.position.set(8.6, 0, 4.9);
      pav.rotation.y = -0.48;
      [-1.65, 1.65].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.95, 8), woodMat);
        col.position.set(px, 0.97, 0);
        col.castShadow = true;
        pav.add(col);
      });
      const gBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.5, 8), woodMat);
      gBar.rotation.z = Math.PI / 2;
      gBar.position.set(0, 1.82, 0);
      pav.add(gBar);

      for (let g = 0; g < 6; g++) {
        const r = 0.25 - g * 0.018;
        const mat = new THREE.MeshStandardMaterial({
          color: 0xd9a13b,
          emissive: 0x000000,
          metalness: 0.8,
          roughness: 0.24
        });
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.045, 22), mat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(-1.25 + g * 0.5, 1.18, 0);
        disc.castShadow = true;
        pav.add(disc);
        this.gongDiscs.push(disc);
      }
      this.scene.add(pav);
      this._addTorch(6.8, 4.0);

      // 10. Artisan NPCs at all 6 stations
      STATIONS.forEach((st, idx) => {
        const npc = this._makeVillagerMesh(st.npcColor, false);
        const ny = this._terrainHeight(st.interactX, st.interactZ);
        npc.position.set(st.interactX + (idx % 2 === 0 ? -0.9 : 0.9), ny, st.interactZ - 0.4);
        npc.lookAt(0, ny + 0.8, 0);
        this.scene.add(npc);
        this.npcMeshes.push({ group: npc, phase: idx * 1.1, station: st });
      });

      // 11. Build 4 Outer Natural Gathering Zones (Interactive 3D Nodes!)
      this._buildResourceZones();

      // 12. Perimeter Trees
      const treeCoords = [
        [-20, -4], [-19, 3], [-8, -14], [8, -14], [20, -3], [19, 4],
        [-5, -4.2], [5, -4.2], [-4.5, 9.5], [4.5, 9.5], [-12, 14.8], [16, 15.2]
      ];
      treeCoords.forEach(([tx, tz], i) => {
        const ty = this._terrainHeight(tx, tz);
        const tr = this._makeTree(tx, tz, 0.92 + (i % 3) * 0.16);
        tr.position.y = ty;
        this.scene.add(tr);
      });
    }

    _buildResourceZones() {
      RESOURCE_ZONES.forEach((zone) => {
        zone.nodes.forEach(([nx, nz], idx) => {
          const g = new THREE.Group();
          const ny = this._terrainHeight(nx, nz);
          g.position.set(nx, ny, nz);

          if (zone.id === 'zone-bamboo') {
            // Tall green 2-year Lồ ô culms + golden thatch grass clump
            const bambooGreen = new THREE.MeshStandardMaterial({ color: 0x3b7d33, roughness: 0.65 });
            for (let c = 0; c < 4; c++) {
              const culm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.7 + c * 0.25, 7), bambooGreen);
              culm.position.set((c - 1.5) * 0.16, 1.35, (c % 2) * 0.14);
              culm.rotation.z = (c - 1.5) * 0.06;
              culm.castShadow = true;
              g.add(culm);
            }
            const grass = new THREE.Mesh(
              new THREE.ConeGeometry(0.45, 0.75, 8),
              new THREE.MeshStandardMaterial({ color: 0xc89d46, roughness: 0.9 })
            );
            grass.position.set(0.35, 0.35, 0.25);
            g.add(grass);
          } else if (zone.id === 'zone-rice') {
            // Golden upland sticky rice stalks
            const stalkMat = new THREE.MeshStandardMaterial({ color: 0xdbaa3b, roughness: 0.82 });
            for (let sx = -2; sx <= 2; sx++) {
              for (let sz = -1; sz <= 1; sz++) {
                const sheaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.78, 6), stalkMat);
                sheaf.position.set(sx * 0.22, 0.39, sz * 0.24);
                sheaf.castShadow = true;
                g.add(sheaf);
              }
            }
          } else if (zone.id === 'zone-forest') {
            // Ancient Tôm cray năng bark tree + dye herb bush
            const tree = this._makeTree(0, 0, 1.15);
            g.add(tree);
            const herb = new THREE.Mesh(
              new THREE.DodecahedronGeometry(0.38, 1),
              new THREE.MeshStandardMaterial({ color: 0x1e6b48, roughness: 0.78 })
            );
            herb.position.set(0.55, 0.3, 0.3);
            g.add(herb);
          } else {
            // Sparkling stream stepping stones & bamboo water spout
            const rock = new THREE.Mesh(
              new THREE.DodecahedronGeometry(0.32, 0),
              new THREE.MeshStandardMaterial({ color: 0x677278, roughness: 0.85 })
            );
            rock.position.y = 0.14;
            const ripple = new THREE.Mesh(
              new THREE.RingGeometry(0.28, 0.44, 18),
              new THREE.MeshBasicMaterial({ color: 0xbef0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
            );
            ripple.rotation.x = -Math.PI / 2;
            ripple.position.set(0, 0.08, 0.55);
            g.add(rock, ripple);
          }

          // Subtle golden sparkle indicator above gatherable node
          const spark = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.11, 0),
            new THREE.MeshBasicMaterial({ color: 0xffe484 })
          );
          spark.position.y = zone.id === 'zone-stream' ? 0.85 : 1.55;
          g.add(spark);

          this.scene.add(g);
          this.resourceNodes.push({
            id: `${zone.id}-${idx}`,
            zone,
            x: nx,
            z: nz,
            group: g,
            spark,
            cooldown: 0,
            hits: 0
          });
        });
      });
    }

    _makeGroundLonghouse(len, depth, ridgeH, thatchMat, bambooMat, darkWood) {
      const g = new THREE.Group();
      const eaveY = 0.22;
      const halfZ = depth / 2;

      // Red-basalt earthen plinth (NO stilts!)
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(len - 0.16, 0.09, depth * 0.88),
        new THREE.MeshStandardMaterial({ color: 0x7c482b, roughness: 0.94 })
      );
      plinth.position.y = 0.045;
      plinth.receiveShadow = true;
      g.add(plinth);

      const body = new THREE.Mesh(new THREE.BoxGeometry(len - 0.45, ridgeH * 0.46, depth * 0.62), bambooMat);
      body.position.y = 0.06 + (ridgeH * 0.46) / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const dy = ridgeH - eaveY;
      const slopeSpan = Math.hypot(dy, halfZ) + 0.16;
      const angle = Math.atan2(dy, halfZ);

      [-1, 1].forEach((side) => {
        const slope = new THREE.Mesh(new THREE.BoxGeometry(len, 0.11, slopeSpan), thatchMat);
        slope.position.set(0, (ridgeH + eaveY) / 2, side * (halfZ / 2));
        slope.rotation.x = side * angle;
        slope.castShadow = true;
        slope.receiveShadow = true;
        g.add(slope);
      });

      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len + 0.1, 8), thatchMat);
      ridge.rotation.z = Math.PI / 2;
      ridge.position.y = ridgeH + 0.02;
      g.add(ridge);

      const porchZ = halfZ + 0.06;
      const doorDark = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.86),
        new THREE.MeshBasicMaterial({ color: 0x26140b })
      );
      doorDark.position.set(0, 0.43, porchZ - 0.02);
      g.add(doorDark);

      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.48, 0.58),
        new THREE.MeshBasicMaterial({ color: 0xffa43b })
      );
      glow.position.set(0, 0.34, porchZ);
      g.add(glow);

      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.09, 0.74), thatchMat);
        wing.position.set(side * 0.32, 0.76, porchZ - 0.05);
        wing.rotation.z = -side * 0.68;
        wing.castShadow = true;
        g.add(wing);
      });

      return g;
    }

    _makeTree(x, z, scale = 1) {
      const t = new THREE.Group();
      t.position.set(x, 0, z);
      t.scale.setScalar(scale);

      const whiteBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.16, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.9 })
      );
      whiteBase.position.y = 0.27;
      t.add(whiteBase);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.13, 1.65, 8),
        new THREE.MeshStandardMaterial({ color: 0x4b321f, roughness: 0.9 })
      );
      trunk.position.y = 1.35;
      trunk.castShadow = true;
      t.add(trunk);

      const cols = [0x2a611c, 0x357424, 0x225116];
      [
        [0, 2.55, 0, 0.88],
        [-0.52, 2.28, 0.25, 0.64],
        [0.54, 2.3, -0.2, 0.66]
      ].forEach(([cx, cy, cz, r], idx) => {
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(r, 1),
          new THREE.MeshStandardMaterial({ color: cols[idx], roughness: 0.8 })
        );
        crown.position.set(cx, cy, cz);
        crown.scale.set(1.12, 0.84, 1.08);
        crown.castShadow = true;
        t.add(crown);
      });
      return t;
    }

    _makeFlame(scale = 1) {
      const g = new THREE.Group();
      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(0.14 * scale, 0.42 * scale, 7),
        new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.88 })
      );
      outer.position.y = 0.2 * scale;
      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(0.08 * scale, 0.26 * scale, 7),
        new THREE.MeshBasicMaterial({ color: 0xffe270, transparent: true, opacity: 0.96 })
      );
      inner.position.y = 0.14 * scale;
      g.add(outer, inner);
      this.flames.push(g);
      return g;
    }

    _addTorch(x, z) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 1.5, 7),
        new THREE.MeshStandardMaterial({ color: 0x9b7a40, roughness: 0.8 })
      );
      pole.position.set(x, 0.75, z);
      pole.castShadow = true;
      this.scene.add(pole);

      const fl = this._makeFlame(0.88);
      fl.position.set(x, 1.52, z);
      this.scene.add(fl);

      const pl = new THREE.PointLight(0xff8a2b, 0.5, 7, 1.8);
      pl.position.set(x, 1.65, z);
      this.scene.add(pl);
      this.torchLights.push(pl);
    }

    _spawnParticles(x, y, z, colorHex, count = 10) {
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(0.07, 0.07, 0.07),
          new THREE.MeshBasicMaterial({ color: colorHex })
        );
        m.position.set(x, y, z);
        this.scene.add(m);
        this.particles.push({
          mesh: m,
          vx: (Math.random() - 0.5) * 3.2,
          vy: 1.4 + Math.random() * 2.6,
          vz: (Math.random() - 0.5) * 3.2,
          life: 0.55 + Math.random() * 0.35
        });
      }
    }

    _spawnShockwave(x, y, z, colorHex = 0xffdf72) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.28, 24),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      ring.position.set(x, y, z);
      ring.rotation.x = -Math.PI / 2;
      this.scene.add(ring);
      this.shockwaves.push({ mesh: ring, age: 0 });
    }

    // -----------------------------------------------------------------------
    // ARTICULATED S'TIÊNG PLAYER AVATAR + HELD 3D TOOLS IN RIGHT HAND
    // -----------------------------------------------------------------------
    _makeVillagerMesh(tunicHex, isPlayer = false) {
      const g = new THREE.Group();
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xd49c6b, roughness: 0.72 });
      const tunicMat = new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.82 });
      const skirtMat = new THREE.MeshStandardMaterial({ map: texRpgBrocade(), roughness: 0.84 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x201815, roughness: 0.88 });

      const legGeo = new THREE.CylinderGeometry(0.058, 0.048, 0.38, 8);
      const leftLeg = new THREE.Mesh(legGeo, skinMat);
      leftLeg.position.set(-0.085, 0.19, 0);
      leftLeg.castShadow = true;
      const rightLeg = new THREE.Mesh(legGeo, skinMat);
      rightLeg.position.set(0.085, 0.19, 0);
      rightLeg.castShadow = true;
      g.add(leftLeg, rightLeg);

      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.175, 0.3, 12), skirtMat);
      wrap.position.y = 0.44;
      wrap.castShadow = true;
      g.add(wrap);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.15, 0.36, 12), tunicMat);
      torso.position.y = 0.71;
      torso.castShadow = true;
      g.add(torso);

      // Pivoted arms at shoulder so tool swings look natural!
      const leftArmPivot = new THREE.Group();
      leftArmPivot.position.set(-0.2, 0.84, 0);
      const armGeo = new THREE.CylinderGeometry(0.044, 0.038, 0.36, 8);
      const leftArm = new THREE.Mesh(armGeo, skinMat);
      leftArm.position.y = -0.17;
      leftArm.castShadow = true;
      leftArmPivot.add(leftArm);
      g.add(leftArmPivot);

      const rightArmPivot = new THREE.Group();
      rightArmPivot.position.set(0.2, 0.84, 0);
      const rightArm = new THREE.Mesh(armGeo, skinMat);
      rightArm.position.y = -0.17;
      rightArm.castShadow = true;
      rightArmPivot.add(rightArm);
      g.add(rightArmPivot);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), skinMat);
      head.position.y = 1.03;
      head.castShadow = true;
      g.add(head);

      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.146, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
      hair.position.y = 1.05;
      g.add(hair);

      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.148, 0.148, 0.042, 14),
        new THREE.MeshStandardMaterial({ color: 0xc92530, roughness: 0.72 })
      );
      band.position.y = 1.07;
      g.add(band);

      let toolMeshes = null;
      let backCargo = null;

      if (isPlayer) {
        // Sah woven basket strapped on player's back (-Z when facing +Z? Wait: avatar faces +Z in local space!)
        const gui = new THREE.Mesh(
          new THREE.CylinderGeometry(0.115, 0.08, 0.3, 12),
          new THREE.MeshStandardMaterial({ map: texRpgBamboo(), roughness: 0.8 })
        );
        gui.position.set(0, 0.73, -0.2);
        gui.rotation.x = -0.14;
        gui.castShadow = true;
        g.add(gui);

        backCargo = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 8, 6),
          new THREE.MeshStandardMaterial({ color: 0xdbaa3b, roughness: 0.85 })
        );
        backCargo.position.set(0, 0.89, -0.21);
        backCargo.visible = false;
        g.add(backCargo);

        // Held tools attached to right hand!
        const handAnchor = new THREE.Group();
        handAnchor.position.set(0, -0.34, 0.05);
        rightArmPivot.add(handAnchor);

        // 1. Curved Billhook Rựa (long wooden handle + ferrule + curved hooked blade)
        const xagac = new THREE.Group();
        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.024, 0.42, 7),
          new THREE.MeshStandardMaterial({ color: 0x5c3618, roughness: 0.85 })
        );
        handle.rotation.x = Math.PI / 2;
        handle.position.z = 0.14;

        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.026, 0.026, 0.045, 8),
          new THREE.MeshStandardMaterial({ color: 0x8b6e3c, metalness: 0.55, roughness: 0.4 })
        );
        collar.rotation.x = Math.PI / 2;
        collar.position.z = 0.34;

        const ruaShape = new THREE.Shape();
        ruaShape.moveTo(0.0, -0.016);
        ruaShape.lineTo(0.14, -0.024);
        ruaShape.lineTo(0.30, -0.044);
        ruaShape.quadraticCurveTo(0.41, -0.02, 0.44, 0.068);
        ruaShape.quadraticCurveTo(0.41, 0.115, 0.35, 0.102);
        ruaShape.quadraticCurveTo(0.36, 0.062, 0.28, 0.05);
        ruaShape.lineTo(0.10, 0.026);
        ruaShape.lineTo(0.0, 0.016);
        ruaShape.closePath();

        const blade = new THREE.Mesh(
          new THREE.ExtrudeGeometry(ruaShape, {
            depth: 0.014,
            bevelEnabled: true,
            bevelThickness: 0.002,
            bevelSize: 0.002,
            bevelSegments: 1
          }),
          new THREE.MeshStandardMaterial({ color: 0xbac3cc, metalness: 0.78, roughness: 0.28 })
        );
        blade.rotation.y = -Math.PI / 2;
        blade.position.set(0.007, 0.0, 0.34);
        xagac.add(handle, collar, blade);
        xagac.visible = false;
        handAnchor.add(xagac);

        // 2. Wooden Pestle (Chày Nơ-rê)
        const pestle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.026, 0.026, 0.85, 8),
          new THREE.MeshStandardMaterial({ color: 0x6b4222 })
        );
        pestle.rotation.x = 1.15;
        pestle.position.z = 0.2;
        pestle.visible = false;
        handAnchor.add(pestle);

        // 3. Handheld Bamboo Torch (Đuốc lồ ô) with live dynamic PointLight!
        const torch = new THREE.Group();
        const tStick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.028, 0.52, 6),
          new THREE.MeshStandardMaterial({ color: 0x9b7a40 })
        );
        tStick.rotation.x = 0.85;
        tStick.position.set(0, 0.12, 0.16);
        const tFlame = this._makeFlame(0.55);
        tFlame.position.set(0, 0.3, 0.34);
        const tLight = new THREE.PointLight(0xff9234, 0, 8.5, 1.7);
        tLight.position.set(0, 0.38, 0.36);
        torch.add(tStick, tFlame, tLight);
        torch.visible = false;
        handAnchor.add(torch);

        toolMeshes = { xagac, pestle, torch, torchLight: tLight };
      }

      g.userData = { leftLeg, rightLeg, leftArm: leftArmPivot, rightArm: rightArmPivot, toolMeshes, backCargo };
      return g;
    }

    _buildPlayerAvatar() {
      this.avatar = this._makeVillagerMesh(0x1f242d, true);
      this.avatar.position.copy(this.playerPos);
      this.scene.add(this.avatar);
    }

    _selectTool(idx, silent = false) {
      this.equippedIdx = idx;
      const tm = this.avatar && this.avatar.userData.toolMeshes;
      if (tm) {
        tm.xagac.visible = idx === 1;
        tm.pestle.visible = idx === 2;
        tm.torch.visible = idx === 3;
        tm.torchLight.intensity = idx === 3 ? 1.85 : 0;
      }
      this.root.querySelectorAll('.rpg-slot').forEach((el, i) => {
        el.classList.toggle('is-active', i === idx);
      });
      if (!silent) {
        this._sound(() => sfxTone(380 + idx * 55, 0.09));
        this._toast(`Đang cầm: ${TOOLS[idx].icon} ${TOOLS[idx].name}`);
      }
    }

    _triggerArmSwing() {
      this.swingTimer = 0.28;
    }

    // -----------------------------------------------------------------------
    // KEYBOARD-FIRST CONTROLS, POINTER-LOCK MOUSE LOOK & UI EVENTS
    // -----------------------------------------------------------------------
    _bindEvents() {
      this._onResize = () => {
        if (!this.viewport) return;
        const w = Math.max(320, this.viewport.clientWidth);
        const h = Math.max(460, this.viewport.clientHeight);
        this.w = w;
        this.h = h;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
      };
      window.addEventListener('resize', this._onResize);

      const moveCodeMap = {
        KeyW: 'up', ArrowUp: 'up',
        KeyS: 'down', ArrowDown: 'down',
        KeyA: 'left', ArrowLeft: 'left',
        KeyD: 'right', ArrowRight: 'right'
      };
      const moveKeyFallback = {
        w: 'up', W: 'up', ư: 'up', Ư: 'up', ArrowUp: 'up',
        s: 'down', S: 'down', ArrowDown: 'down',
        a: 'left', A: 'left', ă: 'left', Ă: 'left', â: 'left', Â: 'left', ArrowLeft: 'left',
        d: 'right', D: 'right', đ: 'right', Đ: 'right', ArrowRight: 'right'
      };
      const getMoveDir = (e) => moveCodeMap[e.code] || moveKeyFallback[e.key] || null;

      this._onKeyDown = (e) => {
        if (this.destroyed) return;
        if (e.target && e.target.matches('input, textarea, select')) return;

        const nk = normKey(e);

        // Prevent Space & Arrow keys from EVER scrolling the page while on #nhap-vai!
        if (
          nk === 'SPACE' ||
          e.key === ' ' ||
          nk === 'ARROWUP' ||
          nk === 'ARROWDOWN' ||
          nk === 'ARROWLEFT' ||
          nk === 'ARROWRIGHT'
        ) {
          e.preventDefault();
        }

        // Pseudo-fullscreen Esc exit when in explore mode and no modal open
        if (nk === 'ESCAPE' && this.mode === 'explore' && this.modalEl.hidden && this.viewport.classList.contains('is-pseudo-fullscreen')) {
          e.preventDefault();
          this._toggleFullscreen(false);
          return;
        }

        // 1. Modal open
        if (!this.modalEl.hidden) {
          if (nk === 'ESCAPE' || nk === 'J' || nk === 'B') {
            this._closeModal();
          }
          return;
        }

        // 2. NPC Dialogue choices via keyboard!
        if (this.mode === 'dialogue') {
          if (nk === 'ESCAPE') {
            e.preventDefault();
            this._exitSubMode();
          } else if (nk === '1' || nk === 'E' || nk === 'ENTER') {
            e.preventDefault();
            this.dlgPanel.querySelector('[data-dlg-idx="0"]')?.click();
          } else if (nk === '2') {
            e.preventDefault();
            this.dlgPanel.querySelector('[data-dlg-idx="1"]')?.click();
          } else if (nk === '3') {
            e.preventDefault();
            this.dlgPanel.querySelector('[data-dlg-idx="2"]')?.click();
          }
          return;
        }

        // 3. Active 3D Craft or Win Banner
        if (this.mode === 'craft' || this.mode === 'win') {
          if (nk === 'ESCAPE') {
            e.preventDefault();
            this._exitSubMode();
            return;
          }
          if (this.mode === 'win') {
            if (nk === 'E' || nk === 'ENTER' || nk === 'SPACE') {
              e.preventDefault();
              this._exitSubMode();
            } else if (nk === 'R') {
              e.preventDefault();
              this.craftBody.querySelector('#rpgWinRetry')?.click();
            }
          }
          return;
        }

        // 4. Explore Mode Global Hotkeys (using physical e.code so UniKey/Telex never sticks!)
        const dir = getMoveDir(e);
        if (dir) {
          this.keys.add(dir);
          this.keyLastSeen[dir] = performance.now();
          this.walkTarget = null;
          e.preventDefault();
          return;
        }
        if (nk === 'SHIFT') {
          this.keys.add('sprint');
          this.keyLastSeen.sprint = performance.now();
          return;
        }
        if (nk === 'Q') {
          this.keys.add('camL');
          this.keyLastSeen.camL = performance.now();
          return;
        }
        if (nk === 'C') {
          this.keys.add('camR');
          this.keyLastSeen.camR = performance.now();
          return;
        }
        if (nk === 'SPACE') {
          e.preventDefault();
          if (this.onGround) {
            this.playerVelY = 4.9;
            this.onGround = false;
            this._sound(() => sfxTone(260, 0.08));
          }
          return;
        }
        if (nk >= '1' && nk <= '4' && nk.length === 1) {
          this._selectTool(Number(nk) - 1);
          return;
        }
        if (nk === 'E' || nk === 'F') {
          e.preventDefault();
          this._interactNearest();
          return;
        }
        if (nk === 'V') {
          this._cycleCameraMode();
          return;
        }
        if (nk === 'N') {
          this._toggleNight();
          return;
        }
        if (nk === 'J') {
          this._openQuestLogModal();
          return;
        }
        if (nk === 'B') {
          this._openCodex();
          return;
        }
        if (nk === 'P') {
          this._openProfilesAndRank();
          return;
        }
        if (nk === 'Z') {
          this._toggleFullscreen();
          return;
        }
        if (nk === 'M') {
          if (document.pointerLockElement === this.canvas) {
            document.exitPointerLock?.();
          } else {
            this.canvas.requestPointerLock?.();
            this._toast('Đã khóa chuột xoay góc nhìn 3D (Nhấn Esc hoặc M để mở chuột).');
          }
        }
      };

      this._onKeyUp = (e) => {
        if (e.target && e.target.matches('input, textarea, select')) return;
        const nk = normKey(e);
        if (nk === 'SPACE' || e.key === ' ') e.preventDefault();
        const dirByCode = moveCodeMap[e.code];
        const dirByKey = moveKeyFallback[e.key];
        if (dirByCode) this.keys.delete(dirByCode);
        if (dirByKey) this.keys.delete(dirByKey);
        if (nk === 'SHIFT' || e.key === 'Shift') this.keys.delete('sprint');
        if (nk === 'Q') this.keys.delete('camL');
        if (nk === 'C') this.keys.delete('camR');
      };

      this._clearAllMove = () => {
        this.keys.clear();
        this.touchDirs.clear();
        this.keyLastSeen = {};
        this.walkTarget = null;
      };

      this._onVisibility = () => {
        if (document.hidden) this._clearAllMove();
      };

      this._onFullscreenChange = () => {
        this._clearAllMove();
        this._syncFullscreenUI();
        this._onResize();
        requestAnimationFrame(() => this._onResize());
      };

      // Blur clicked buttons inside RPG so Space never re-clicks focused buttons
      this.root.addEventListener('click', (ev) => {
        const b = ev.target && ev.target.closest && ev.target.closest('button');
        if (b && document.activeElement === b) b.blur();
      });

      window.addEventListener('keydown', this._onKeyDown, { capture: true });
      window.addEventListener('keyup', this._onKeyUp, { capture: true });
      window.addEventListener('blur', this._clearAllMove);
      window.addEventListener('contextmenu', this._clearAllMove);
      document.addEventListener('visibilitychange', this._onVisibility);
      document.addEventListener('pointerlockchange', this._clearAllMove);
      document.addEventListener('fullscreenchange', this._onFullscreenChange);

      // Pointer drag OR PointerLock mouse-look + click ground to walk
      let isDown = false;
      let dragged = false;
      let lastX = 0;
      let lastY = 0;

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.mode !== 'explore' || !this.modalEl.hidden) return;
        isDown = true;
        dragged = false;
        lastX = e.clientX;
        lastY = e.clientY;
      });

      this._onPointerMove = (e) => {
        if (document.pointerLockElement === this.canvas && this.mode === 'explore') {
          this.targetCamYaw -= (e.movementX || 0) * 0.0042;
          this.targetCamPitch = Math.max(-0.18, Math.min(0.95, this.targetCamPitch + (e.movementY || 0) * 0.0034));
          return;
        }
        if (!isDown) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.hypot(dx, dy) > 5) dragged = true;
        if (dragged) {
          this.targetCamYaw -= dx * 0.0068;
          this.targetCamPitch = Math.max(-0.12, Math.min(0.95, this.targetCamPitch + dy * 0.005));
          lastX = e.clientX;
          lastY = e.clientY;
        }
      };

      this._onPointerUp = () => {
        isDown = false;
      };

      window.addEventListener('pointermove', this._onPointerMove);
      window.addEventListener('pointerup', this._onPointerUp);

      this.canvas.addEventListener(
        'wheel',
        (e) => {
          if (this.camMode === 1) return;
          e.preventDefault();
          this.targetCamDist = Math.max(3.2, Math.min(15.5, this.targetCamDist + e.deltaY * 0.006));
        },
        { passive: false }
      );

      // Touch D-Pad
      this.root.querySelectorAll('[data-move]').forEach((btn) => {
        const dir = btn.getAttribute('data-move');
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          btn.setPointerCapture(e.pointerId);
          this.touchDirs.add(dir);
          this.walkTarget = null;
        });
        const clr = () => this.touchDirs.delete(dir);
        btn.addEventListener('pointerup', clr);
        btn.addEventListener('pointercancel', clr);
        btn.addEventListener('lostpointercapture', clr);
      });
      this.root.querySelector('#rpgTouchActBtn')?.addEventListener('click', () => this._interactNearest());
      this.promptEl?.addEventListener('click', () => this._interactNearest());

      // Tool hotbar clicks
      this.root.querySelectorAll('[data-tool-idx]').forEach((btn) => {
        btn.addEventListener('click', () => this._selectTool(Number(btn.getAttribute('data-tool-idx'))));
      });

      // Station pin clicks
      this.root.querySelectorAll('[data-pin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = STATIONS.find((s) => s.id === btn.getAttribute('data-pin'));
          if (st && this.mode === 'explore') {
            this.walkTarget = new THREE.Vector3(st.interactX, 0, st.interactZ);
            this._toast(`Đang chạy tới ${st.place} gặp ${st.npc}...`);
          }
        });
      });

      // Top buttons
      this.root.querySelector('#rpgCamBtn')?.addEventListener('click', () => this._cycleCameraMode());
      this.root.querySelector('#rpgNightBtn')?.addEventListener('click', () => this._toggleNight());
      this.root.querySelector('#rpgQuestLogBtn')?.addEventListener('click', () => this._openQuestLogModal());
      this.root.querySelector('#rpgCodexBtn')?.addEventListener('click', () => this._openCodex());
      this.root.querySelector('#rpgProfileBtn')?.addEventListener('click', () => this._openProfilesAndRank());

      const soundBtn = this.root.querySelector('#rpgSoundBtn');
      if (soundBtn) {
        soundBtn.textContent = this.db.sound === false ? '🔇 Tắt tiếng' : '🔊 Âm thanh';
        soundBtn.addEventListener('click', () => {
          this.db.sound = this.db.sound === false;
          writeSave(this.db);
          soundBtn.textContent = this.db.sound ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
          if (this.db.sound) sfxTone(520, 0.12);
        });
      }

      this.root.querySelector('#rpgFullBtn')?.addEventListener('click', () => this._toggleFullscreen());
      this.root.querySelector('#rpgInnerFullBtn')?.addEventListener('click', () => this._toggleFullscreen());

      this.root.querySelector('#rpgCraftExitBtn')?.addEventListener('click', () => this._exitSubMode());
      this.root.querySelector('#rpgModalClose')?.addEventListener('click', () => this._closeModal());
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this._closeModal();
      });
    }

    _isFullscreen() {
      return document.fullscreenElement === this.viewport || this.viewport.classList.contains('is-pseudo-fullscreen');
    }

    _syncFullscreenUI() {
      const full = this._isFullscreen();
      const topBtn = this.root.querySelector('#rpgFullBtn');
      const innerTxt = this.root.querySelector('#rpgInnerFullText');
      const innerBtn = this.root.querySelector('#rpgInnerFullBtn');
      if (topBtn) topBtn.textContent = full ? '🗗 Thu nhỏ màn hình (Z)' : '⛶ Toàn màn hình (Z)';
      if (innerTxt) innerTxt.textContent = full ? 'Thu nhỏ' : 'Toàn màn hình';
      if (innerBtn) innerBtn.classList.toggle('is-active', full);
    }

    _toggleFullscreen(forceState) {
      const currentlyFull = this._isFullscreen();
      const wantFull = typeof forceState === 'boolean' ? forceState : !currentlyFull;

      if (wantFull) {
        if (this.viewport.requestFullscreen) {
          this.viewport.requestFullscreen().catch(() => {
            this.viewport.classList.add('is-pseudo-fullscreen');
            document.body.style.overflow = 'hidden';
            this._syncFullscreenUI();
            this._onResize();
          });
        } else {
          this.viewport.classList.add('is-pseudo-fullscreen');
          document.body.style.overflow = 'hidden';
        }
      } else {
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
        this.viewport.classList.remove('is-pseudo-fullscreen');
        document.body.style.overflow = '';
      }

      this._syncFullscreenUI();
      this._onResize();
      setTimeout(() => this._onResize(), 80);
    }

    _cycleCameraMode() {
      this.camMode = (this.camMode + 1) % 3;
      const btn = this.root.querySelector('#rpgCamBtn');
      if (this.camMode === 0) {
        this.targetCamDist = 5.2;
        this.targetCamPitch = 0.24;
        if (this.avatar) this.avatar.visible = true;
        if (btn) btn.textContent = '🎥 Góc nhìn: Sau vai (V)';
        this._toast('Góc nhìn Nhập vai sau vai (Third-Person RPG).');
      } else if (this.camMode === 1) {
        this.targetCamDist = 0.1;
        this.targetCamPitch = 0.08;
        if (this.avatar) this.avatar.visible = false;
        if (btn) btn.textContent = '👁 Góc nhìn: Thứ nhất (V)';
        this._toast('Góc nhìn Thứ nhất (First-Person) — hóa thân trực tiếp!');
      } else {
        this.targetCamDist = 9.8;
        this.targetCamPitch = 0.44;
        if (this.avatar) this.avatar.visible = true;
        if (btn) btn.textContent = '🏞 Góc nhìn: Rộng (V)';
        this._toast('Góc nhìn Rộng bao quát buôn sóc.');
      }
    }

    _toggleNight() {
      this.db.night = !this.db.night;
      writeSave(this.db);
      this._applyAtmosphere();
      if (this.db.night && this.equippedIdx === 0) {
        this._selectTool(3, true);
      }
      this._toast(this.db.night ? '🔥 Đêm hội Sóc Bom Bo — Đã thắp đuốc lồ ô trên tay!' : '☀ Bình minh nắng ấm trên đồi đất đỏ Sóc Bom Bo.');
    }

    _toast(msg) {
      if (!this.toastEl) return;
      this.toastEl.textContent = msg;
      this.toastEl.classList.add('is-visible');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => this.toastEl.classList.remove('is-visible'), 2700);
    }

    // -----------------------------------------------------------------------
    // INTERACTION: GATHER IN 3D FOREST/STREAM OR TALK TO ARTISAN NPC
    // -----------------------------------------------------------------------
    _interactNearest() {
      if (!this.nearTarget) {
        this._triggerArmSwing();
        return;
      }
      if (this.nearTarget.kind === 'node') {
        this._harvestNode(this.nearTarget.data);
      } else if (this.nearTarget.kind === 'station') {
        this._openNpcDialogue(this.nearTarget.data);
      }
    }

    _harvestNode(node) {
      if (node.cooldown > 0) return;
      if (node.zone.tool === 'xagac' && this.equippedIdx !== 1) {
        this._selectTool(1, true);
      }
      this._triggerArmSwing();
      this.stamina = Math.max(5, this.stamina - 8);

      const ny = this._terrainHeight(node.x, node.z);
      const pCol = node.zone.id === 'zone-stream' ? 0x7fd8ff : node.zone.id === 'zone-rice' ? 0xf2c14e : 0x5da644;
      this._spawnParticles(node.x, ny + 0.7, node.z, pCol, 12);
      this._sound(() => (AUDIO && node.zone.tool === 'xagac' ? AUDIO.playPestle('cac') : sfxTone(520, 0.12)));

      // Stream scoops in 1 press; bamboo/rice/trees take 2 lively chops!
      const needHits = node.zone.id === 'zone-stream' ? 1 : 2;
      node.hits++;
      node.group.position.x = node.x + (node.hits % 2 === 0 ? 0.08 : -0.08);
      setTimeout(() => {
        if (!this.destroyed) node.group.position.x = node.x;
      }, 90);

      if (node.hits < needHits) {
        this._toast(`Đang khai thác tại ${node.zone.name}... Nhấn [E] thêm 1 nhịp nữa!`);
        return;
      }

      node.hits = 0;
      node.cooldown = 7.5;
      node.group.scale.setScalar(0.32);
      node.spark.visible = false;

      const gainedLabels = [];
      Object.entries(node.zone.gives).forEach(([itemKey, qty]) => {
        this.player.bag[itemKey] = (this.player.bag[itemKey] || 0) + qty;
        gainedLabels.push(`+${qty} ${ITEMS_META[itemKey].icon} ${ITEMS_META[itemKey].name}`);
      });
      this.player.xp += 15;
      writeSave(this.db);
      this._refreshHUD();
      this._toast(`Thu hoạch vào Gùi Sah: ${gainedLabels.join(' · ')} (+15 EXP)`);
    }

    _hasQuestMaterials(st) {
      if (!st.needItem) return true;
      const ok1 = (this.player.bag[st.needItem] || 0) >= st.needQty;
      const ok2 = !st.extraItem || (this.player.bag[st.extraItem] || 0) >= st.extraQty;
      return ok1 && ok2;
    }

    _consumeQuestMaterials(st) {
      if (st.needItem && (this.player.bag[st.needItem] || 0) >= st.needQty) {
        this.player.bag[st.needItem] -= st.needQty;
      }
      if (st.extraItem && (this.player.bag[st.extraItem] || 0) >= st.extraQty) {
        this.player.bag[st.extraItem] -= st.extraQty;
      }
    }

    // -----------------------------------------------------------------------
    // NPC ROLEPLAY DIALOGUE (WITH CINEMATIC CAMERA + KEYBOARD [1][2][3])
    // -----------------------------------------------------------------------
    _openNpcDialogue(st) {
      if (document.pointerLockElement === this.canvas) document.exitPointerLock?.();
      this.keys.clear();
      this.walkTarget = null;
      this.mode = 'dialogue';
      this.exploreHud.hidden = true;
      this.promptEl.hidden = true;
      this.dlgPanel.hidden = false;
      if (this.avatar) this.avatar.visible = true;

      // Smoothly position camera to frame artisan & player above the dialogue box
      const ny = this._terrainHeight(st.interactX, st.interactZ);
      this.playerPos.set(st.interactX, ny, st.interactZ);
      this.playerYaw = Math.atan2(st.x - st.interactX, st.z - st.interactZ);
      this.camFocusOverride = {
        pos: new THREE.Vector3(st.interactX * 0.72, ny + 1.65, st.interactZ + 3.25),
        look: new THREE.Vector3(st.interactX, ny + 0.35, st.interactZ - 0.6)
      };

      this.root.querySelector('#rpgDlgNpc').textContent = st.npc;
      this.root.querySelector('#rpgDlgPlace').textContent = `${st.role} · ${st.place}`;
      const textEl = this.root.querySelector('#rpgDlgText');
      const choicesEl = this.root.querySelector('#rpgDlgChoices');

      const hasMats = this._hasQuestMaterials(st);
      textEl.textContent = hasMats && st.needItem
        ? `“Hay lắm! Trong Gùi Sah của con đã có đủ nguyên liệu tươi từ núi rừng Sóc Bom Bo rồi. Bắt tay vào thực hành ${st.name} ngay thôi!”`
        : `“${st.greeting}”`;

      const opts = [];
      if (hasMats) {
        opts.push({
          label: `Thực hành "${st.name}" bằng bàn phím ngay${st.needItem ? ' (Thưởng +40 EXP tự thu hoạch!)' : ''}`,
          action: () => {
            const gatheredBonus = Boolean(st.needItem);
            this._consumeQuestMaterials(st);
            this._start3DCraft(st, gatheredBonus);
          }
        });
      } else {
        const zObj = RESOURCE_ZONES.find((z) => z.id === st.needZone);
        opts.push({
          label: `Nhận việc đi ${zObj ? zObj.name : 'rừng'} thu hoạch nguyên liệu (+40 EXP thưởng nhập vai)`,
          action: () => {
            this.activeQuest = { stationId: st.id };
            this._exitSubMode();
            this._refreshHUD();
            this._toast(`Đã nhận việc làng! Đi theo cột sáng vàng tới ${zObj ? zObj.name : 'khu khai thác'}.`);
          }
        });
        opts.push({
          label: 'Dùng nguyên liệu có sẵn tại trạm để thực hành nghề ngay',
          action: () => this._start3DCraft(st, false)
        });
      }

      opts.push({
        label: 'Hỏi chuyện văn hóa & bí quyết truyền đời của người S\'tiêng',
        action: () => {
          textEl.textContent = `“${st.lore}”`;
          this._sound(() => sfxTone(460, 0.12));
        }
      });

      choicesEl.innerHTML = opts
        .map(
          (o, i) => `
          <button type="button" class="rpg-dlg-btn" data-dlg-idx="${i}">
            <kbd>${i + 1}</kbd> <span>${o.label}</span>
          </button>
        `
        )
        .join('') +
        `<button type="button" class="rpg-dlg-btn rpg-dlg-btn--muted" id="rpgDlgBye"><kbd>Esc</kbd> <span>Tạm biệt, dạo bước tiếp</span></button>`;

      opts.forEach((o, i) => {
        choicesEl.querySelector(`[data-dlg-idx="${i}"]`)?.addEventListener('click', o.action);
      });
      choicesEl.querySelector('#rpgDlgBye')?.addEventListener('click', () => this._exitSubMode());
    }

    _exitSubMode() {
      if (this.craftCleanup) {
        this.craftCleanup();
        this.craftCleanup = null;
      }
      this.craftSession++;
      this.keys.clear();
      this.walkTarget = null;
      this.mode = 'explore';
      this.camFocusOverride = null;
      this.dlgPanel.hidden = true;
      this.craftHud.hidden = true;
      this.exploreHud.hidden = false;
      if (this.camMode === 1 && this.avatar) this.avatar.visible = false;
      this._refreshHUD();
    }

    // -----------------------------------------------------------------------
    // LIVE 3D KEYBOARD CRAFT DISPATCHER & COMPLETION
    // -----------------------------------------------------------------------
    _start3DCraft(st, gatheredBonus = false) {
      if (this.craftCleanup) {
        this.craftCleanup();
        this.craftCleanup = null;
      }
      this.craftSession++;
      this.keys.clear();
      this.walkTarget = null;
      this.mode = 'craft';
      this.dlgPanel.hidden = true;
      this.exploreHud.hidden = true;
      this.promptEl.hidden = true;
      this.craftHud.hidden = false;
      if (this.avatar) this.avatar.visible = true;

      // Place player right at the station and frame the 3D craft rig cleanly!
      this.playerPos.set(st.interactX, this._terrainHeight(st.interactX, st.interactZ), st.interactZ);
      this.playerYaw = Math.atan2(st.x - st.interactX, st.z - st.interactZ);

      this.camFocusOverride = {
        pos: new THREE.Vector3(st.interactX * 0.72, 2.35, st.interactZ + 3.45),
        look: new THREE.Vector3((st.x + st.interactX) * 0.5, 0.82, (st.z + st.interactZ) * 0.5)
      };

      this.root.querySelector('#rpgCraftTag').textContent = `${st.npc.toUpperCase()} · ĐIỀU KHIỂN BẰNG BÀN PHÍM`;
      this.root.querySelector('#rpgCraftTitle').textContent = st.name;

      if (st.id === 'nha-dai') this._craftNhaDai(st, gatheredBonus);
      else if (st.id === 'det-tho-cam') this._craftDetThoCam(st, gatheredBonus);
      else if (st.id === 'gia-gao') this._craftGiaGao(st, gatheredBonus);
      else if (st.id === 'ruou-can') this._craftRuouCan(st, gatheredBonus);
      else if (st.id === 'dan-gui') this._craftDanGui(st, gatheredBonus);
      else if (st.id === 'cong-chieng') this._craftCongChieng(st, gatheredBonus);
    }

    _finish3DCraft(st, score, gatheredBonus, noteText) {
      if (this.craftCleanup) {
        this.craftCleanup();
        this.craftCleanup = null;
      }
      this.mode = 'win';
      const oldLv = this._lvl();
      const bonusXp = gatheredBonus ? 40 : 0;
      const bonusGold = gatheredBonus ? 20 : 0;
      const totalXp = st.xp + bonusXp;
      const totalGold = st.riceGold + bonusGold;

      this.player.xp += totalXp;
      this.player.riceGold = (this.player.riceGold || 0) + totalGold;
      this.player.rep = (this.player.rep || 0) + st.rep;
      this.player.counts[st.id] = this._count(st.id) + 1;
      this.player.best[st.id] = Math.max(this.player.best[st.id] || 0, score);
      if (this.activeQuest && this.activeQuest.stationId === st.id) {
        this.activeQuest = null;
      }
      writeSave(this.db);
      this._refreshHUD();

      this._spawnParticles(st.x, 1.4, st.z, 0xffe066, 22);
      this._spawnShockwave(st.x, 0.15, st.z, 0xffe066);
      this._sound(() => (AUDIO && AUDIO.playGong ? AUDIO.playGong(3, false) : sfxTone(587, 0.25)));

      const newLv = this._lvl();
      const rank = score >= 92 ? 'S' : score >= 80 ? 'A' : 'B';
      const hItem = DATA && DATA.heritages && DATA.heritages[st.id];

      this.craftBody.innerHTML = `
        <div class="rpg-win-banner">
          <div class="rpg-win-left">
            <div class="rpg-win-pills">
              <span class="rpg-rank-badge">HẠNG ${rank} · ${score} ĐIỂM</span>
              <span>+${totalXp} EXP${gatheredBonus ? ' (gồm +40 đi rừng)' : ''}</span>
              <span>+${totalGold} 🌾 Lúa vàng</span>
              <span>+${st.rep} ✦ Uy tín</span>
            </div>
            <h4>${st.npc}: “Đôi tay con khéo lắm! ${noteText}”</h4>
            ${newLv > oldLv ? `<p class="rpg-lvlup-inline">🎉 Thăng cấp cư dân: <b>Cấp ${newLv}</b>!</p>` : ''}
            <div class="rpg-win-actions">
              <button type="button" class="btn-pill-crimson" id="rpgWinDone"><kbd>E</kbd> Tiếp tục phiêu lưu</button>
              <button type="button" class="rpg-chip-btn" id="rpgWinRetry"><kbd>R</kbd> Rèn lại tay nghề</button>
              <a href="#villages/${st.id}" class="rpg-chip-btn">Tư liệu thực tế →</a>
            </div>
          </div>
          ${hItem ? `<img src="${hItem.heroImage}" alt="${hItem.name}" class="rpg-win-thumb" />` : ''}
        </div>
      `;
      this.craftBody.querySelector('#rpgWinDone')?.addEventListener('click', () => this._exitSubMode());
      this.craftBody.querySelector('#rpgWinRetry')?.addEventListener('click', () => this._start3DCraft(st, false));
    }

    // =======================================================================
    // CRAFT 1: NHÀ DÀI TRỆT KHÔNG CHÂN SÀN ('nha-dai')
    //   Step 0: Alternate [A] <-> [D] to stomp/compact red-basalt earth
    //   Step 1: 6-key directional rattan lashing combo [W/A/S/D]
    //   Step 2: Sweet-spot timing [Space] x3 to lay low thatch slopes
    //   Step 3: Rapidly tap [F] to strike flint & light hearth fire
    // =======================================================================
    _craftNhaDai(st, bonus) {
      this.camFocusOverride = {
        pos: new THREE.Vector3(2.2, 2.3, -2.5),
        look: new THREE.Vector3(2.0, 0.75, -6.0)
      };
      this.houseRig.plinth.material.color.setHex(0xb8865c);
      this.houseRig.rafters.visible = false;
      this.houseRig.roof.visible = false;
      this.houseRig.fire.visible = false;

      let stage = 0;
      let stomps = 0;
      let expectKey = 'A';
      const combo = ['W', 'D', 'S', 'A', 'W', 'S'];
      let comboIdx = 0;
      let thatchCount = 0;
      let gauge = 15;
      let gaugeDir = 1;
      let firePower = 0;
      let errors = 0;
      let raf = 0;
      let last = performance.now();

      const renderUI = (msg = '') => {
        if (stage === 0) {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-now">1. Đầm nền đất trệt (A ⇄ D)</span><span>2. Ràng mây kèo chữ A</span><span>3. Lợp tranh sát đất</span><span>4. Đánh lửa bếp</span>
            </div>
            <p class="rpg-craft-prompt">Nhà dài S'tiêng xây trệt sát đất đỏ (không chân sàn) — Nhấn luân phiên <kbd class="${expectKey === 'A' ? 'is-pulse' : ''}">A</kbd> và <kbd class="${expectKey === 'D' ? 'is-pulse' : ''}">D</kbd> để đầm nền (${stomps}/8)!</p>
            <div class="rpg-meter"><i style="width:${(stomps / 8) * 100}%"></i></div>
            <div class="rpg-key-row">
              <button type="button" class="rpg-keycap ${expectKey === 'A' ? 'is-now' : ''}" data-k="A"><kbd>A</kbd> Đầm chân trái</button>
              <button type="button" class="rpg-keycap ${expectKey === 'D' ? 'is-now' : ''}" data-k="D"><kbd>D</kbd> Đầm chân phải</button>
            </div>
            <div class="rpg-sim-msg">${msg || 'Dậm đều hai nhịp trái – phải cho nền đất đỏ bazan phẳng chắc.'}</div>
          `;
        } else if (stage === 1) {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nền đất</span><span class="is-now">2. Ràng mây kèo chữ A</span><span>3. Lợp tranh</span><span>4. Đánh lửa</span>
            </div>
            <p class="rpg-craft-prompt">Gõ đúng chuỗi phím hướng rút dây mây rừng buộc kèo gỗ (hỗ trợ cả WASD và phím mũi tên):</p>
            <div class="rpg-combo-strip">
              ${combo
                .map(
                  (k, i) =>
                    `<button type="button" class="rpg-combo-key ${i < comboIdx ? 'is-done' : i === comboIdx ? 'is-now' : ''}" data-k="${k}">${k}</button>`
                )
                .join('')}
            </div>
            <div class="rpg-sim-msg">${msg || 'Không dùng đinh sắt — từng nút mây khóa chặt kèo mái nhà dài.'}</div>
          `;
        } else if (stage === 2) {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nền đất</span><span class="is-done">✓ 2. Kèo mây</span><span class="is-now">3. Lợp tranh (${thatchCount}/3)</span><span>4. Đánh lửa</span>
            </div>
            <p class="rpg-craft-prompt">Canh vạch chạy vào <b>vùng vàng (40%–68%)</b> rồi nhấn <kbd class="is-pulse">Space</kbd> để gài chặt lớp cỏ tranh buông sát đất!</p>
            <div class="rpg-rhythm-bar">
              <div class="rpg-rhythm-zone is-active" style="left:40%;width:28%;">VÙNG LỢP KHÍT</div>
              <div class="rpg-rhythm-needle" id="thatchNeedle" style="left:${gauge}%"></div>
            </div>
            <button type="button" class="rpg-keycap is-now" data-k="SPACE"><kbd>Space</kbd> Gài lớp cỏ tranh (${thatchCount}/3)</button>
            <div class="rpg-sim-msg">${msg}</div>
          `;
        } else {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nền đất</span><span class="is-done">✓ 2. Kèo mây</span><span class="is-done">✓ 3. Mái tranh</span><span class="is-now">4. Giữ lửa</span>
            </div>
            <p class="rpg-craft-prompt">Nhấp liên tiếp phím <kbd class="is-pulse">F</kbd> để đánh đá lửa thắp hồng bếp củi giữa nhà dài!</p>
            <div class="rpg-meter rpg-meter--fire"><i id="fireBarFill" style="width:${firePower}%"></i></div>
            <button type="button" class="rpg-keycap is-now" data-k="F"><kbd>F</kbd> Đánh đá lửa &amp; thổi bùi nhùi</button>
          `;
        }

        this.craftBody.querySelectorAll('[data-k]').forEach((b) => {
          b.onclick = () => handleInput(b.getAttribute('data-k'));
        });
      };

      const handleInput = (rawKey) => {
        const mapArrow = { ARROWUP: 'W', ARROWDOWN: 'S', ARROWLEFT: 'A', ARROWRIGHT: 'D', ' ': 'SPACE' };
        const k = mapArrow[rawKey] || rawKey;

        if (stage === 0) {
          if (k === expectKey) {
            stomps++;
            expectKey = expectKey === 'A' ? 'D' : 'A';
            this._triggerArmSwing();
            this._spawnParticles(2.4, 0.15, -6.2, 0x9b5a36, 8);
            this._sound(() => (AUDIO ? AUDIO.playPestle('cum') : sfxTone(170, 0.1)));
            if (stomps >= 8) {
              this.houseRig.plinth.material.color.setHex(0x743f22);
              stage = 1;
            }
            renderUI();
          } else if (k === 'A' || k === 'D') {
            errors++;
            renderUI(`Nhấn phím [${expectKey}] để đổi chân đầm đều!`);
          }
        } else if (stage === 1) {
          if (k === combo[comboIdx]) {
            comboIdx++;
            this._triggerArmSwing();
            this._sound(() => sfxTone(360 + comboIdx * 45, 0.1));
            if (comboIdx >= combo.length) {
              this.houseRig.rafters.visible = true;
              this._spawnParticles(2.4, 0.9, -6.2, 0xd8b45c, 12);
              stage = 2;
            }
            renderUI();
          } else if (['W', 'A', 'S', 'D'].includes(k)) {
            errors++;
            renderUI(`Sai hướng nút mây — cần phím [${combo[comboIdx]}]!`);
          }
        } else if (stage === 2 && (k === 'SPACE' || k === 'E')) {
          if (gauge >= 38 && gauge <= 70) {
            thatchCount++;
            this._triggerArmSwing();
            this._spawnParticles(2.4, 1.1, -6.2, 0xd8ad58, 12);
            this._sound(() => sfxTone(440 + thatchCount * 60, 0.13));
            if (thatchCount >= 3) {
              this.houseRig.roof.visible = true;
              stage = 3;
            }
            renderUI('Lớp cỏ tranh ken dày khít tắp!');
          } else {
            errors++;
            renderUI('Lệch nhịp dằn tre — đợi vạch đỏ vào giữa vùng vàng rồi nhấn [Space]!');
          }
        } else if (stage === 3 && (k === 'F' || k === 'SPACE')) {
          firePower = Math.min(100, firePower + 24);
          this._spawnParticles(2.4, 0.3, -5.8, 0xff8c2b, 6);
          this._sound(() => sfxTone(520 + firePower * 2, 0.08));
          if (firePower >= 100) {
            this.houseRig.fire.visible = true;
            this._finish3DCraft(
              st,
              Math.max(60, 100 - errors * 5),
              bonus,
              'Gian nhà dài trệt sát mặt đất đã dựng xong vững chãi, lửa hồng sưởi ấm cả đại gia đình!'
            );
          } else {
            const fill = this.craftBody.querySelector('#fireBarFill');
            if (fill) fill.style.width = `${firePower}%`;
          }
        }
      };

      const tick = (now) => {
        const dt = Math.min(0.04, (now - last) / 1000);
        last = now;
        if (stage === 2) {
          gauge += gaugeDir * dt * 82;
          if (gauge >= 95) { gauge = 95; gaugeDir = -1; }
          if (gauge <= 5) { gauge = 5; gaugeDir = 1; }
          const n = this.craftBody.querySelector('#thatchNeedle');
          if (n) n.style.left = `${gauge}%`;
        } else if (stage === 3 && firePower > 0) {
          firePower = Math.max(0, firePower - dt * 18);
          const fill = this.craftBody.querySelector('#fireBarFill');
          if (fill) fill.style.width = `${firePower}%`;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      const onKey = (e) => {
        const nk = normKey(e);
        if (nk === 'SPACE') {
          e.preventDefault();
          handleInput('SPACE');
        } else {
          handleInput(nk);
        }
      };
      window.addEventListener('keydown', onKey);
      this.craftCleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
      };

      renderUI();
    }

    // =======================================================================
    // CRAFT 2: DỆT THỔ CẨM KHUNG CỬI LƯNG ('det-tho-cam')
    //   Authentic 3-key cycle x 4 rows: [W] Mở go -> [D/A] Phóng thoi -> [S] Dập gỗ
    // =======================================================================
    _craftDetThoCam(st, bonus) {
      const rows = [
        { name: 'Viền Đỏ Vỏ Cây', dir: 'D', dirLabel: 'D (Phóng thoi sang phải →)', hex: '#B21E28' },
        { name: 'Hoa Văn Xanh Rừng', dir: 'A', dirLabel: 'A (Phóng thoi sang trái ←)', hex: '#1D7A42' },
        { name: 'Nhụy Vàng Nghệ', dir: 'D', dirLabel: 'D (Phóng thoi sang phải →)', hex: '#DFAA3E' },
        { name: 'Viền Chàm Đen Khóa Mép', dir: 'A', dirLabel: 'A (Phóng thoi sang trái ←)', hex: '#1B1618' }
      ];
      let rIdx = 0;
      let step = 0; // 0: W, 1: D/A, 2: S
      let errors = 0;

      const update3DLoom = () => {
        this.loomRig.heddle.position.y = step === 1 ? 0.34 : 0.24;
        this.loomRig.shuttle.position.z = step >= 2 ? (rIdx % 2 === 0 ? -1.72 : -2.28) : (rIdx % 2 === 0 ? -2.28 : -1.72);
        this.loomRig.cloth.scale.x = 0.55 + (rIdx / 4) * 0.65;
      };

      const renderUI = (msg = '') => {
        update3DLoom();
        const cur = rows[rIdx];
        const reqKey = step === 0 ? 'W' : step === 1 ? cur.dir : 'S';
        this.craftBody.innerHTML = `
          <div class="rpg-step-pills">
            <span class="is-now">Hàng dệt ${rIdx + 1}/4: ${cur.name}</span>
            <span class="${step > 0 ? 'is-done' : 'is-now'}">[W] Mở thanh go</span>
            <span class="${step === 1 ? 'is-now' : step > 1 ? 'is-done' : ''}">[${cur.dir}] Phóng con thoi</span>
            <span class="${step === 2 ? 'is-now' : ''}">[S] Dập thanh gỗ</span>
          </div>
          <p class="rpg-craft-prompt">
            ${
              step === 0
                ? 'Nhấn <kbd class="is-pulse">W</kbd> (hoặc ↑): Đạp thẳng bàn chân căng sợi &amp; nhấc thanh go mở miệng vải!'
                : step === 1
                  ? `Nhấn <kbd class="is-pulse">${cur.dir}</kbd>: Luồn con thoi chỉ <b>${cur.name}</b> xuyên qua hai tầng sợi dọc!`
                  : 'Nhấn <kbd class="is-pulse">S</kbd> (hoặc ↓): Kéo mạnh thanh gỗ phẳng về phía bụng dập khít hàng thổ cẩm!'
            }
          </p>
          <div class="rpg-key-row">
            <button type="button" class="rpg-keycap ${reqKey === 'W' ? 'is-now' : ''}" data-lk="W"><kbd>W</kbd> Mở go</button>
            <button type="button" class="rpg-keycap ${reqKey === 'A' ? 'is-now' : ''}" data-lk="A"><kbd>A</kbd> Thoi trái</button>
            <button type="button" class="rpg-keycap ${reqKey === 'D' ? 'is-now' : ''}" data-lk="D"><kbd>D</kbd> Thoi phải</button>
            <button type="button" class="rpg-keycap ${reqKey === 'S' ? 'is-now' : ''}" data-lk="S"><kbd>S</kbd> Dập sợi</button>
          </div>
          <div class="rpg-sim-msg">${msg || 'Quan sát khung cửi 3D phía trên chuyển động theo từng nhịp tay của bạn.'}</div>
        `;
        this.craftBody.querySelectorAll('[data-lk]').forEach((b) => {
          b.onclick = () => onInput(b.getAttribute('data-lk'));
        });
      };

      const onInput = (raw) => {
        const map = { ARROWUP: 'W', ARROWDOWN: 'S', ARROWLEFT: 'A', ARROWRIGHT: 'D' };
        const k = map[raw] || raw;
        const cur = rows[rIdx];
        const expected = step === 0 ? 'W' : step === 1 ? cur.dir : 'S';

        if (k === expected) {
          this._triggerArmSwing();
          if (step === 0) {
            step = 1;
            this._sound(() => sfxTone(370, 0.09));
            renderUI('Đã tách đôi tầng sợi dọc — phóng con thoi ngay!');
          } else if (step === 1) {
            step = 2;
            this._spawnParticles(-8.9, 0.28, -2.0, 0xdfaa3e, 6);
            this._sound(() => sfxTone(510, 0.1));
            renderUI('Sợi ngang đã qua — nhấn [S] kéo thanh gỗ dập khít!');
          } else {
            this._sound(() => (AUDIO ? AUDIO.playPestle('cac') : sfxTone(230, 0.12)));
            this._spawnParticles(-8.9, 0.25, -2.0, 0xc92530, 8);
            rIdx++;
            step = 0;
            if (rIdx >= rows.length) {
              this.loomRig.cloth.scale.x = 1.25;
              this._finish3DCraft(
                st,
                Math.max(60, 100 - errors * 6),
                bonus,
                'Tấm thổ cẩm hoa văn kỷ hà chàm – đỏ – xanh – vàng đã dệt khít đều tăm tắp!'
              );
            } else {
              renderUI(`Hoàn thành hàng ${rIdx}/4!`);
            }
          }
        } else if (['W', 'A', 'S', 'D'].includes(k)) {
          errors++;
          renderUI(`Chưa đúng thao tác khung cửi — nhịp này cần phím [${expected}]!`);
        }
      };

      const onKey = (e) => {
        const nk = normKey(e);
        if (['ARROWUP', 'ARROWDOWN', 'ARROWLEFT', 'ARROWRIGHT'].includes(nk)) e.preventDefault();
        onInput(nk);
      };
      window.addEventListener('keydown', onKey);
      this.craftCleanup = () => window.removeEventListener('keydown', onKey);

      renderUI();
    }

    // =======================================================================
    // CRAFT 3: GIÃ GẠO CHÀY ĐÔI NHỊP 3 PHÁCH ('gia-gao')
    //   Phase 1: [J] Cắc -> [K] Cùm -> [L] Cum (also 1/2/3 or Left/Down/Right)
    //   Phase 2: [W] Hất nia lên -> [D] Đón gió thổi trấu (x3)
    // =======================================================================
    _craftGiaGao(st, bonus) {
      const seq = [
        { key: 'J', alt: '1', sound: 'cac', name: 'CẮC (Gõ thành cối)' },
        { key: 'K', alt: '2', sound: 'cum', name: 'CÙM (Chày trái giã)' },
        { key: 'L', alt: '3', sound: 'cum2', name: 'CUM (Chày phải giã)' }
      ];
      let phase = 0;
      let stepIdx = 0;
      let rounds = 0;
      let winnowStep = 0; // 0: W toss, 1: D breeze
      let winnowCount = 0;
      let errors = 0;
      let beatCursor = 0;
      let raf = 0;
      let last = performance.now();

      const renderUI = (msg = '') => {
        if (phase === 0) {
          const cur = seq[stepIdx];
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-now">Pha 1: Phối chày đôi J – K – L (${rounds}/3 vòng)</span>
              <span>Pha 2: Hất nia sẩy trấu (W → D)</span>
            </div>
            <p class="rpg-craft-prompt">Gõ nhịp 3 phách truyền thống khi vạch nhịp chạm vùng sáng — Nhịp tiếp theo: <b>[${cur.key}] ${cur.name}</b> (hoặc phím 1–2–3 / ←↓→)</p>
            <div class="rpg-rhythm-bar">
              <div class="rpg-rhythm-zone is-active" style="left:55%;width:28%;">NHỊP TRỐNG CỐI</div>
              <div class="rpg-rhythm-needle" id="riceBeatNeedle" style="left:${beatCursor}%"></div>
            </div>
            <div class="rpg-key-row">
              ${seq
                .map(
                  (s, i) => `
                <button type="button" class="rpg-keycap ${i === stepIdx ? 'is-now' : ''}" data-rk="${s.key}">
                  <kbd>${s.key}</kbd> ${s.name.split(' ')[0]}
                </button>
              `
                )
                .join('')}
            </div>
            <div class="rpg-sim-msg">${msg || 'Chày 3D bên cối gỗ sẽ nện xuống đúng theo từng phím bạn gõ!'}</div>
          `;
        } else {
          const need = winnowStep === 0 ? 'W' : 'D';
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ Pha 1: Giã chày đôi</span>
              <span class="is-now">Pha 2: Sẩy trấu nia tre (${winnowCount}/3)</span>
            </div>
            <p class="rpg-craft-prompt">
              ${
                need === 'W'
                  ? 'Nhấn <kbd class="is-pulse">W</kbd> (↑): Hất tung mẻ gạo giã dập lên khỏi mặt nia lồ ô!'
                  : 'Nhấn <kbd class="is-pulse">D</kbd> (→): Nghiêng nia đón gió ngàn thổi bay sạch lớp vỏ trấu!'
              }
            </p>
            <div class="rpg-key-row">
              <button type="button" class="rpg-keycap ${need === 'W' ? 'is-now' : ''}" data-rk="W"><kbd>W</kbd> Hất nia lên</button>
              <button type="button" class="rpg-keycap ${need === 'D' ? 'is-now' : ''}" data-rk="D"><kbd>D</kbd> Đón gió sẩy trấu</button>
            </div>
            <div class="rpg-sim-msg">${msg}</div>
          `;
        }
        this.craftBody.querySelectorAll('[data-rk]').forEach((b) => {
          b.onclick = () => onHit(b.getAttribute('data-rk'));
        });
      };

      const onHit = (raw) => {
        const alias = { '1': 'J', ARROWLEFT: 'J', '2': 'K', ARROWDOWN: 'K', '3': 'L', ARROWRIGHT: 'L', ARROWUP: 'W' };
        const k = alias[raw] || (phase === 1 && raw === 'ARROWRIGHT' ? 'D' : raw);

        if (phase === 0) {
          const cur = seq[stepIdx];
          if (k === cur.key) {
            const inBeat = beatCursor >= 44 && beatCursor <= 90;
            if (!inBeat) errors++;
            this._triggerArmSwing();
            this._sound(() => (AUDIO ? AUDIO.playPestle(cur.sound) : sfxTone(220, 0.11)));
            // Animate actual 3D pestles!
            const pMesh = stepIdx === 2 ? this.riceRig.pestle2 : this.riceRig.pestle1;
            pMesh.position.y = 0.72;
            setTimeout(() => { if (!this.destroyed) pMesh.position.y = 1.05; }, 140);
            this._spawnParticles(8.8, 0.72, -2.0, 0xfff8e6, 7);

            beatCursor = 8;
            stepIdx++;
            if (stepIdx >= 3) {
              stepIdx = 0;
              rounds++;
              if (rounds >= 3) {
                phase = 1;
                renderUI('Hạt gạo đã tróc vỏ trấu — chuyển sang sẩy nia tre!');
                return;
              }
            }
            renderUI(inBeat ? 'Chuẩn phách "Cắc – Cùm – Cum"!' : 'Đúng chày (canh sát vùng sáng hơn để đạt điểm S)!');
          } else if (['J', 'K', 'L'].includes(k)) {
            errors++;
            renderUI(`Nhầm tay chày — nhịp này cần phím [${cur.key}] (${cur.name})!`);
          }
        } else {
          const need = winnowStep === 0 ? 'W' : 'D';
          if (k === need || (need === 'D' && raw === 'ARROWRIGHT')) {
            this._triggerArmSwing();
            this.riceRig.niaTray.position.y = winnowStep === 0 ? 0.56 : 0.32;
            this._spawnParticles(8.1, 0.55, -1.25, winnowStep === 0 ? 0xfffdf5 : 0xb58342, 10);
            this._sound(() => sfxTone(winnowStep === 0 ? 420 : 540, 0.11));
            if (winnowStep === 0) {
              winnowStep = 1;
              renderUI('Gạo đang lơ lửng — nhấn [D] đón gió thổi trấu ngay!');
            } else {
              winnowStep = 0;
              winnowCount++;
              if (winnowCount >= 3) {
                this._finish3DCraft(
                  st,
                  Math.max(60, 100 - errors * 5),
                  bonus,
                  'Mẻ gạo nếp rẫy trắng thơm nguyên cám đã giã và sẩy sạch dưới ánh đuốc lồ ô!'
                );
              } else {
                renderUI(`Đã sẩy sạch lượt ${winnowCount}/3!`);
              }
            }
          }
        }
      };

      const tick = (now) => {
        const dt = Math.min(0.04, (now - last) / 1000);
        last = now;
        if (phase === 0) {
          beatCursor = (beatCursor + dt * 68) % 100;
          const n = this.craftBody.querySelector('#riceBeatNeedle');
          if (n) n.style.left = `${beatCursor}%`;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      const onKey = (e) => {
        const nk = normKey(e);
        if (['ARROWLEFT', 'ARROWDOWN', 'ARROWRIGHT', 'ARROWUP'].includes(nk)) e.preventDefault();
        if (phase === 1 && nk === 'ARROWRIGHT') onHit('D');
        else onHit(nk);
      };
      window.addEventListener('keydown', onKey);
      this.craftCleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
      };

      renderUI();
    }

    // =======================================================================
    // CRAFT 4: Ủ RƯỢU CẦN Đ'RẮP S'LUNG ('ruou-can')
    //   Step 0: Tap [Space] x5 to pound Tôm cray năng bark yeast
    //   Step 1: 5-key sequence [A] Trấu -> [D] Cơm nếp -> [S] Nén ché -> [W] Lá chuối -> [E] Cắm cần
    //   Step 2: Hold [Space] to pour spring water from Cang & release at 76%-94%
    // =======================================================================
    _craftRuouCan(st, bonus) {
      let stage = 0;
      let pounds = 0;
      const packSeq = [
        { k: 'A', label: 'Trộn vỏ trấu sạch' },
        { k: 'D', label: 'Rải cơm nếp nguội' },
        { k: 'S', label: 'Nén chặt vào ché Yàng' },
        { k: 'W', label: 'Bịt kín lá chuối rừng' },
        { k: 'E', label: 'Cắm đôi cần trúc cong' }
      ];
      let packIdx = 0;
      let waterLvl = 0;
      let pouring = false;
      let errors = 0;
      let raf = 0;
      let last = performance.now();
      this.wineRig.reedGroup.visible = false;

      const renderUI = (msg = '') => {
        if (stage === 0) {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-now">1. Giã men vỏ cây [Space]</span><span>2. Ủ ché &amp; cắm cần</span><span>3. Đong cang nước suối</span>
            </div>
            <p class="rpg-craft-prompt">Nhấn <kbd class="is-pulse">Space</kbd> 5 nhịp đều tay để giã nhuyễn vỏ cây <b>Tôm cray năng</b> cùng bột nếp làm bánh men rừng (${pounds}/5)!</p>
            <div class="rpg-meter"><i style="width:${(pounds / 5) * 100}%"></i></div>
            <button type="button" class="rpg-keycap is-now" id="btnPoundBark"><kbd>Space</kbd> Giã bánh men rừng (${pounds}/5)</button>
            <div class="rpg-sim-msg">${msg}</div>
          `;
          this.craftBody.querySelector('#btnPoundBark').onclick = () => hitKey('SPACE');
        } else if (stage === 1) {
          const cur = packSeq[packIdx];
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Men lá</span><span class="is-now">2. Ủ ché Yàng (${packIdx}/5)</span><span>3. Đong nước suối</span>
            </div>
            <p class="rpg-craft-prompt">Thực hiện công đoạn tiếp theo bằng phím <kbd class="is-pulse">${cur.k}</kbd>: <b>${cur.label}</b></p>
            <div class="rpg-combo-strip">
              ${packSeq
                .map(
                  (s, i) =>
                    `<button type="button" class="rpg-combo-key ${i < packIdx ? 'is-done' : i === packIdx ? 'is-now' : ''}" data-wk="${s.k}">${s.k}: ${s.label.split(' ')[0]}</button>`
                )
                .join('')}
            </div>
            <div class="rpg-sim-msg">${msg}</div>
          `;
          this.craftBody.querySelectorAll('[data-wk]').forEach((b) => {
            b.onclick = () => hitKey(b.getAttribute('data-wk'));
          });
        } else {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Men lá</span><span class="is-done">✓ 2. Cắm cần trúc</span><span class="is-now">3. Giữ [Space] châm nước</span>
            </div>
            <p class="rpg-craft-prompt"><b>Nhấn GIỮ phím <kbd class="is-pulse">Space</kbd></b> để nghiêng cang rót nước suối vào ché, rồi <b>THẢ PHÍM</b> đúng vạch vàng (75%–94%)!</p>
            <div class="rpg-rhythm-bar">
              <div class="rpg-rhythm-zone is-active" style="left:75%;width:19%;">ĐẦY CANG</div>
              <div class="rpg-pour-fill" id="winePourFill" style="width:${waterLvl}%"></div>
            </div>
            <button type="button" class="rpg-keycap is-now" id="btnPourHold"><kbd>Giữ Space</kbd> Nghiêng cang châm nước suối</button>
            <div class="rpg-sim-msg" id="winePourMsg">${msg || 'Không để nước tràn miệng ché!'}</div>
          `;
          const holdBtn = this.craftBody.querySelector('#btnPourHold');
          holdBtn.onpointerdown = () => { pouring = true; };
          holdBtn.onpointerup = () => releasePour();
        }
      };

      const releasePour = () => {
        if (!pouring) return;
        pouring = false;
        if (waterLvl >= 74 && waterLvl <= 95) {
          this._finish3DCraft(
            st,
            Math.max(60, 100 - errors * 7),
            bonus,
            "Ché rượu cần Đ'rắp S'lung thơm nồng hương vỏ cây rừng và nước suối đầu nguồn đã khai mở viên mãn!"
          );
        } else {
          errors++;
          waterLvl = 0;
          renderUI('Chưa đúng mực nước chuẩn (75%–94%) — giữ [Space] rót lại nhé!');
        }
      };

      const hitKey = (k) => {
        if (stage === 0 && k === 'SPACE') {
          pounds++;
          this._triggerArmSwing();
          this._spawnParticles(-8.2, 0.65, 4.5, 0x7ab85c, 7);
          this._sound(() => (AUDIO ? AUDIO.playPestle('cum') : sfxTone(260, 0.1)));
          if (pounds >= 5) stage = 1;
          renderUI();
        } else if (stage === 1) {
          const cur = packSeq[packIdx];
          if (k === cur.k) {
            packIdx++;
            this._triggerArmSwing();
            this._sound(() => sfxTone(400 + packIdx * 50, 0.1));
            if (packIdx >= packSeq.length) {
              this.wineRig.reedGroup.visible = true;
              stage = 2;
            }
            renderUI();
          } else if (['W', 'A', 'S', 'D', 'E'].includes(k)) {
            errors++;
            renderUI(`Đúng trình tự cần nhấn phím [${cur.k}] (${cur.label})!`);
          }
        }
      };

      const tick = (now) => {
        const dt = Math.min(0.04, (now - last) / 1000);
        last = now;
        if (stage === 2 && pouring) {
          waterLvl += dt * 46;
          if (Math.random() < 0.35) this._spawnParticles(-8.2, 0.9, 4.5, 0x8be4ff, 2);
          if (waterLvl >= 100) {
            pouring = false;
            errors++;
            waterLvl = 0;
            renderUI('Tràn miệng ché rồi! Thả phím [Space] sớm hơn ngay trong vạch vàng nhé.');
          } else {
            const f = this.craftBody.querySelector('#winePourFill');
            if (f) f.style.width = `${waterLvl}%`;
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      const onDown = (e) => {
        const nk = normKey(e);
        if (nk === 'SPACE') {
          e.preventDefault();
          if (stage === 2) {
            if (!e.repeat) pouring = true;
          } else {
            hitKey('SPACE');
          }
        } else {
          hitKey(nk);
        }
      };
      const onUp = (e) => {
        if (normKey(e) === 'SPACE' && stage === 2) releasePour();
      };
      window.addEventListener('keydown', onDown);
      window.addEventListener('keyup', onUp);
      this.craftCleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onDown);
        window.removeEventListener('keyup', onUp);
      };

      renderUI();
    }

    // =======================================================================
    // CRAFT 5: CHUỐT LỒ Ô TƯƠI & ĐAN GÙI SAH ('dan-gui')
    //   Step 0: [S] x4 draw cái rựa to split fresh 2-year lồ ô splints
    //   Step 1: 8-key braid combo [W/A/S/D] (live 3D basket grows taller!)
    //   Step 2: Tap [F] x5 to fan hearth smoke & turn basket amber
    // =======================================================================
    _craftDanGui(st, bonus) {
      let stage = 0;
      let splits = 0;
      const weaveCombo = ['W', 'D', 'S', 'A', 'W', 'A', 'S', 'D'];
      let wIdx = 0;
      let smoke = 0;
      let errors = 0;

      this.basketRig.liveBasket.scale.y = 0.25;
      this.basketRig.liveBasket.material.color.setHex(0xdbe8a0); // fresh green-ivory bamboo!

      const renderUI = (msg = '') => {
        if (stage === 0) {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-now">1. Chuốt nan lồ ô tươi [S]</span><span>2. Đan cài thân gùi [WASD]</span><span>3. Hong khói gác bếp [F]</span>
            </div>
            <p class="rpg-craft-prompt">Nhấn <kbd class="is-pulse">S</kbd> (hoặc ↓) kéo lưỡi rựa chuốt mỏng đều các thanh nan lồ ô 2 năm tuổi còn tươi dẻo (${splits}/4)!</p>
            <div class="rpg-meter"><i style="width:${(splits / 4) * 100}%"></i></div>
            <button type="button" class="rpg-keycap is-now" data-bk="S"><kbd>S</kbd> Kéo rựa chuốt nan tươi (${splits}/4)</button>
            <div class="rpg-sim-msg">${msg}</div>
          `;
        } else if (stage === 1) {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nan tươi</span><span class="is-now">2. Cài nan nong mốt (${wIdx}/8)</span><span>3. Hong khói [F]</span>
            </div>
            <p class="rpg-craft-prompt">Gõ theo nhịp đan cài trên – dưới – trái – phải bằng <b>WASD</b> (hoặc phím mũi tên) để dựng thân gùi Sah 3D:</p>
            <div class="rpg-combo-strip">
              ${weaveCombo
                .map(
                  (k, i) =>
                    `<button type="button" class="rpg-combo-key ${i < wIdx ? 'is-done' : i === wIdx ? 'is-now' : ''}" data-bk="${k}">${k}</button>`
                )
                .join('')}
            </div>
            <div class="rpg-sim-msg">${msg || 'Chiếc gùi 3D trên chiếu tre đang cao dần theo từng mắt nan!'}</div>
          `;
        } else {
          this.craftBody.innerHTML = `
            <div class="rpg-step-pills">
              <span class="is-done">✓ 1. Nan tươi</span><span class="is-done">✓ 2. Thân gùi &amp; vành mây</span><span class="is-now">3. Hong khói bếp (${smoke}/5)</span>
            </div>
            <p class="rpg-craft-prompt">Nhấn <kbd class="is-pulse">F</kbd> quạt khói bếp củi hong khô nan lồ ô tươi sang màu vàng hổ phách chống mối mọt (${smoke}/5)!</p>
            <div class="rpg-meter rpg-meter--fire"><i style="width:${(smoke / 5) * 100}%"></i></div>
            <button type="button" class="rpg-keycap is-now" data-bk="F"><kbd>F</kbd> Quạt khói gác bếp (${smoke}/5)</button>
            <div class="rpg-sim-msg">${msg}</div>
          `;
        }
        this.craftBody.querySelectorAll('[data-bk]').forEach((b) => {
          b.onclick = () => onKeyHit(b.getAttribute('data-bk'));
        });
      };

      const onKeyHit = (raw) => {
        const map = { ARROWUP: 'W', ARROWDOWN: 'S', ARROWLEFT: 'A', ARROWRIGHT: 'D' };
        const k = map[raw] || raw;
        if (stage === 0 && k === 'S') {
          splits++;
          this._selectTool(1, true);
          this._triggerArmSwing();
          this._spawnParticles(0, 0.45, 6.1, 0xcce089, 7);
          this._sound(() => sfxTone(430 + splits * 40, 0.09));
          if (splits >= 4) stage = 1;
          renderUI();
        } else if (stage === 1) {
          if (k === weaveCombo[wIdx]) {
            wIdx++;
            this._triggerArmSwing();
            this.basketRig.liveBasket.scale.y = 0.25 + (wIdx / 8) * 0.75;
            this._sound(() => sfxTone(380 + wIdx * 35, 0.09));
            if (wIdx >= weaveCombo.length) stage = 2;
            renderUI();
          } else if (['W', 'A', 'S', 'D'].includes(k)) {
            errors++;
            renderUI(`Lệch mắt cài — nhấn phím [${weaveCombo[wIdx]}]!`);
          }
        } else if (stage === 2 && (k === 'F' || k === 'SPACE')) {
          smoke++;
          this._spawnParticles(0, 0.55, 6.1, 0xd9a05b, 10);
          this._sound(() => sfxTone(490 + smoke * 35, 0.1));
          if (smoke >= 3) this.basketRig.liveBasket.material.color.setHex(0xc88a3d);
          if (smoke >= 5) {
            this.basketRig.liveBasket.material.color.setHex(0xffffff);
            this._finish3DCraft(
              st,
              Math.max(60, 100 - errors * 6),
              bonus,
              'Chiếc gùi Sah đan từ lồ ô tươi đã lên màu nâu hổ phách óng ả sau khi hong khói gác bếp!'
            );
          } else {
            renderUI();
          }
        }
      };

      const onKey = (e) => {
        const nk = normKey(e);
        if (['ARROWUP', 'ARROWDOWN', 'ARROWLEFT', 'ARROWRIGHT', 'SPACE'].includes(nk)) e.preventDefault();
        onKeyHit(nk);
      };
      window.addEventListener('keydown', onKey);
      this.craftCleanup = () => window.removeEventListener('keydown', onKey);

      renderUI();
    }

    // =======================================================================
    // CRAFT 6: DIỄN TẤU BỘ 6 CHIÊNG BẰNG ('cong-chieng')
    //   Keys [1–6] strike 3D bronze gongs directly!
    //   [Space] toggles (or [Shift] holds) left-hand palm mute!
    // =======================================================================
    _craftCongChieng(st, bonus) {
      const scale = (AUDIO && AUDIO.GONG_SCALE) || [
        { name: 'Chiêng Mẹ' }, { name: 'Chiêng Cha' }, { name: 'Chiêng Chị' },
        { name: 'Chiêng Anh' }, { name: 'Chiêng Em' }, { name: 'Chiêng Út' }
      ];
      const pattern = [
        { idx: 0, muted: false },
        { idx: 2, muted: true },
        { idx: 3, muted: false },
        { idx: 4, muted: true },
        { idx: 5, muted: false }
      ];

      let cursor = 0;
      let mutedMode = false;
      let shiftHeld = false;
      let freeJam = false;
      let demoRunning = false;
      let errors = 0;
      const timers = [];
      const mySession = this.craftSession;

      const later = (fn, ms) => {
        timers.push(setTimeout(() => { if (this.craftSession === mySession) fn(); }, ms));
      };

      const isMutedNow = () => shiftHeld || mutedMode;

      const ring3DGong = (idx, muted) => {
        if (this.db.sound !== false && AUDIO && AUDIO.playGong) {
          AUDIO.playGong(idx, muted);
        }
        const disc = this.gongDiscs[idx];
        if (disc) {
          disc.material.emissive.setHex(muted ? 0x6e4715 : 0xd4881c);
          disc.position.z = -0.1;
          later(() => {
            disc.material.emissive.setHex(0x000000);
            disc.position.z = 0;
          }, 240);
          const worldPos = new THREE.Vector3();
          disc.getWorldPosition(worldPos);
          this._spawnShockwave(worldPos.x, 0.12, worldPos.z, muted ? 0x8fd4b0 : 0xffe07d);
        }
        const pad = this.craftBody.querySelector(`[data-gpad="${idx}"]`);
        if (pad) {
          pad.classList.add('is-lit');
          later(() => pad.classList.remove('is-lit'), 220);
        }
      };

      const renderUI = (msg = '') => {
        const activeMute = isMutedNow();
        this.craftBody.innerHTML = `
          <div class="rpg-gong-header-row">
            <div class="rpg-gong-phrase">
              ${pattern
                .map(
                  (p, i) => `
                <span class="rpg-phrase-chip ${i < cursor ? 'is-done' : i === cursor && !freeJam ? 'is-now' : ''}">
                  <b>Phím [${p.idx + 1}]</b>
                  <small>${p.muted ? '✋ Hãm âm' : '○ Ngân mở'}</small>
                </span>
              `
                )
                .join('')}
            </div>
            <div class="rpg-gong-controls">
              <button type="button" class="rpg-chip-btn ${activeMute ? 'is-active' : ''}" id="btnToggleMute">
                <kbd>Space</kbd> Tay trái: ${activeMute ? '✋ HÃM ÂM' : '○ NGÂN MỞ'}
              </button>
              <button type="button" class="rpg-chip-btn" id="btnReplayDemo"><kbd>R</kbd> Nghe mẫu</button>
              <button type="button" class="rpg-chip-btn ${freeJam ? 'is-active' : ''}" id="btnFreeJam"><kbd>G</kbd> ${freeJam ? 'Đang đánh tự do' : 'Chơi tự do'}</button>
            </div>
          </div>

          <div class="rpg-6gong-rack">
            ${scale
              .map(
                (g, i) => `
              <button type="button" class="rpg-gong-btn" data-gpad="${i}">
                <kbd>${i + 1}</kbd>
                <span class="rpg-gong-circle" style="width:${54 - i * 3}px;height:${54 - i * 3}px;">${i + 1}</span>
                <strong>${g.name}</strong>
              </button>
            `
              )
              .join('')}
          </div>
          <div class="rpg-sim-msg" id="gongLiveMsg">${
            msg ||
            (freeJam
              ? 'Chế độ Đánh tự do: Bấm dãy phím [1]–[6] kết hợp giữ [Shift] hoặc [Space] để tấu chiêng!'
              : `Nhịp ${cursor + 1}/${pattern.length}: Chuyển tay trái sang "${pattern[cursor].muted ? '✋ HÃM ÂM (Nhấn Space)' : '○ NGÂN MỞ'}" rồi gõ phím [${pattern[cursor].idx + 1}]!`)
          }</div>
        `;

        this.craftBody.querySelector('#btnToggleMute').onclick = () => {
          mutedMode = !mutedMode;
          renderUI();
        };
        this.craftBody.querySelector('#btnReplayDemo').onclick = playDemo;
        this.craftBody.querySelector('#btnFreeJam').onclick = () => {
          freeJam = !freeJam;
          renderUI();
        };
        this.craftBody.querySelectorAll('[data-gpad]').forEach((b) => {
          b.onclick = () => strikeGong(Number(b.getAttribute('data-gpad')));
        });
      };

      const playDemo = () => {
        if (demoRunning) return;
        demoRunning = true;
        renderUI('Đội chiêng Sóc Bom Bo đang dạo câu mẫu...');
        pattern.forEach((step, i) => {
          later(() => ring3DGong(step.idx, step.muted), 240 + i * 620);
        });
        later(() => {
          demoRunning = false;
          mutedMode = pattern[cursor].muted;
          renderUI();
        }, 320 + pattern.length * 620);
      };

      const strikeGong = (idx) => {
        if (demoRunning) return;
        const m = isMutedNow();
        this._triggerArmSwing();
        ring3DGong(idx, m);
        if (freeJam) return;

        const exp = pattern[cursor];
        if (idx === exp.idx && m === exp.muted) {
          cursor++;
          if (cursor >= pattern.length) {
            this._finish3DCraft(
              st,
              Math.max(65, 100 - errors * 8),
              bonus,
              'Sáu tiếng chiêng bằng ngân vang và ngắt gọn hòa quyện rộn ràng quanh ngọn lửa hội Sóc Bom Bo!'
            );
          } else {
            renderUI(`Chuẩn xác! Tiếp theo: Phím [${pattern[cursor].idx + 1}] (${pattern[cursor].muted ? '✋ Nhấn Space bật Hãm âm' : '○ Ngân mở'}).`);
          }
        } else {
          errors++;
          renderUI(
            idx !== exp.idx
              ? `Nhầm chiêng — nhịp này cần gõ phím [${exp.idx + 1}]!`
              : `Đúng Chiêng ${idx + 1}, nhưng cần nhấn [Space] đổi sang "${exp.muted ? '✋ HÃM ÂM' : '○ NGÂN MỞ'}"!`
          );
        }
      };

      const onDown = (e) => {
        const nk = normKey(e);
        if (nk >= '1' && nk <= '6' && nk.length === 1) {
          e.preventDefault();
          strikeGong(Number(nk) - 1);
        } else if (nk === 'SPACE') {
          e.preventDefault();
          mutedMode = !mutedMode;
          renderUI();
        } else if (nk === 'SHIFT' && !shiftHeld) {
          shiftHeld = true;
          renderUI();
        } else if (nk === 'R') {
          playDemo();
        } else if (nk === 'G') {
          freeJam = !freeJam;
          renderUI();
        }
      };
      const onUp = (e) => {
        if (normKey(e) === 'SHIFT') {
          shiftHeld = false;
          if (this.mode === 'craft') renderUI();
        }
      };
      window.addEventListener('keydown', onDown);
      window.addEventListener('keyup', onUp);
      this.craftCleanup = () => {
        timers.forEach(clearTimeout);
        window.removeEventListener('keydown', onDown);
        window.removeEventListener('keyup', onUp);
      };

      renderUI();
      playDemo();
    }

    // -----------------------------------------------------------------------
    // HUD, MINIMAP RADAR, QUEST LOG [J], CODEX [B] & PROFILES [P]
    // -----------------------------------------------------------------------
    _refreshHUD() {
      const p = this.player;
      const lv = this._lvl(p);
      this.root.querySelector('#rpgPlayerName').textContent = p.name;
      this.root.querySelector('#rpgLevel').textContent = `Cấp ${lv}`;
      this.root.querySelector('#rpgXpFill').style.width = `${((p.xp % 250) / 250) * 100}%`;
      this.root.querySelector('#rpgXpText').textContent = `${p.xp % 250}/250`;
      this.root.querySelector('#rpgGoldRep').textContent = `🌾 ${p.riceGold || 0} · ✦ ${p.rep || 0}`;

      // Back basket cargo indicator on 3D avatar
      const totalItems = Object.values(p.bag || {}).reduce((a, b) => a + b, 0);
      if (this.avatar && this.avatar.userData.backCargo) {
        this.avatar.userData.backCargo.visible = totalItems > 0;
      }

      // Inventory pills
      const bagEl = this.root.querySelector('#rpgBagStrip');
      const entries = Object.entries(ITEMS_META).filter(([k]) => (p.bag && p.bag[k]) > 0);
      bagEl.innerHTML = entries.length
        ? entries.map(([k, m]) => `<span class="rpg-bag-pill">${m.icon} ${m.name}: <b>${p.bag[k]}</b></span>`).join('')
        : `<span class="rpg-bag-empty">🎒 Gùi Sah: Trống (Đi rừng/suối nhấn [E] để thu hoạch)</span>`;

      // Quest tracker & 3D waypoint target
      const trackerEl = this.root.querySelector('#rpgTrackerBody');
      this.waypointPos = null;
      if (this.activeQuest) {
        const st = STATIONS.find((s) => s.id === this.activeQuest.stationId);
        if (st) {
          if (this._hasQuestMaterials(st)) {
            trackerEl.innerHTML = `Đã đủ nguyên liệu! Quay về <b>${st.place}</b> gặp <b>${st.npc}</b> nhấn <kbd>E</kbd> thực hành.`;
            this.waypointPos = { x: st.interactX, z: st.interactZ };
          } else {
            const needPrimary = st.needItem && (p.bag[st.needItem] || 0) < st.needQty;
            const targetItem = needPrimary ? st.needItem : st.extraItem;
            const targetNeed = needPrimary ? st.needQty : st.extraQty;
            const targetZoneId = targetItem === 'water' ? 'zone-stream' : st.needZone;
            const zObj = RESOURCE_ZONES.find((z) => z.id === targetZoneId);
            const curHave = p.bag[targetItem] || 0;
            trackerEl.innerHTML = `<b>${st.name}:</b> Tới <b>${zObj ? zObj.name : 'rừng'}</b> nhấn <kbd>E</kbd> lấy ${ITEMS_META[targetItem].icon} ${ITEMS_META[targetItem].name} (<b>${curHave}/${targetNeed}</b>).`;
            if (zObj) this.waypointPos = { x: zObj.x, z: zObj.z };
          }
        }
      } else {
        const doneCount = STATIONS.filter((s) => this._count(s.id) > 0).length;
        trackerEl.innerHTML =
          doneCount >= 6
            ? `★ Đã thành thạo cả <b>6/6</b> nghề S'tiêng! Nhấn <kbd>B</kbd> xem Sổ tay hoặc tiếp tục rèn bậc cao.`
            : `Đã mở khóa <b>${doneCount}/6</b> di sản. Đi tới nghệ nhân quanh sân làng nhấn <kbd>E</kbd> hoặc mở <kbd>J</kbd> Việc làng.`;
      }

      if (this.waypointPos) {
        const wy = this._terrainHeight(this.waypointPos.x, this.waypointPos.z);
        this.waypointGroup.position.set(this.waypointPos.x, wy, this.waypointPos.z);
        this.waypointGroup.visible = true;
      } else {
        this.waypointGroup.visible = false;
      }

      STATIONS.forEach((s) => {
        const mark = this.root.querySelector(`#rpgPinMark-${s.id}`);
        if (mark) {
          const done = this._count(s.id) > 0;
          mark.textContent = done ? '✓' : '!';
          mark.classList.toggle('is-done', done);
        }
      });
    }

    _drawMinimap() {
      const ctx = this.minimapCtx;
      if (!ctx) return;
      const W = 136;
      const R = W / 2;
      ctx.clearRect(0, 0, W, W);

      ctx.save();
      ctx.beginPath();
      ctx.arc(R, R, R - 2, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = 'rgba(34, 52, 28, 0.9)';
      ctx.fillRect(0, 0, W, W);

      const toMap = (wx, wz) => [R + (wx / 24) * (R - 8), R + (wz / 24) * (R - 8)];

      // Stream strip
      const [, sy] = toMap(0, 13.8);
      ctx.fillStyle = '#3b8ba6';
      ctx.fillRect(0, sy - 4, W, 8);

      // Courtyard circle
      ctx.fillStyle = '#b47449';
      ctx.beginPath();
      ctx.arc(R, R, 14, 0, Math.PI * 2);
      ctx.fill();

      // Resource zones (green/blue dots)
      RESOURCE_ZONES.forEach((z) => {
        const [mx, mz] = toMap(z.x, z.z);
        ctx.fillStyle = z.id === 'zone-stream' ? '#6be0ff' : '#8be26b';
        ctx.beginPath();
        ctx.arc(mx, mz, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // 6 Artisan stations
      STATIONS.forEach((s) => {
        const [mx, mz] = toMap(s.x, s.z);
        ctx.fillStyle = this._count(s.id) > 0 ? '#4cd97b' : '#f4b942';
        ctx.beginPath();
        ctx.arc(mx, mz, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Active Waypoint pulse
      if (this.waypointPos) {
        const [wx, wz] = toMap(this.waypointPos.x, this.waypointPos.z);
        ctx.strokeStyle = '#fff394';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wx, wz, 7.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Player arrow
      const [px, pz] = toMap(this.playerPos.x, this.playerPos.z);
      ctx.save();
      ctx.translate(px, pz);
      ctx.rotate(-this.playerYaw + Math.PI);
      ctx.fillStyle = '#ff3b47';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -6.5);
      ctx.lineTo(5, 5.5);
      ctx.lineTo(-5, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    _openModal(badge, title, html) {
      this.keys.clear();
      this.modalBadge.textContent = badge;
      this.modalTitle.textContent = title;
      this.modalBody.innerHTML = html;
      this.modalEl.hidden = false;
    }

    _closeModal() {
      this.modalEl.hidden = true;
    }

    _openQuestLogModal() {
      this._openModal(
        'NHẬT KÝ VIỆC LÀNG & TAY NGHỀ (PHÍM J)',
        '6 Nhiệm Vụ Nhập Vai Sóc Bom Bo',
        `
          <p class="rpg-sim-hint">Chọn <b>"Theo dõi đường đi"</b> để bật cột sáng vàng dẫn lối trong thế giới 3D, hoặc đi bộ tới tận nơi nhấn <b>[E]</b>.</p>
          <div class="rpg-quest-list">
            ${STATIONS.map((s) => {
              const c = this._count(s.id);
              const rank = 1 + Math.floor(c / 3);
              return `
                <div class="rpg-quest-row">
                  <div class="rpg-quest-info">
                    <strong>${c > 0 ? '✓ ' : '★ '}${s.name} (Tay nghề Bậc ${rank})</strong>
                    <small>${s.npc} · ${s.place} · Đã hoàn thành ${c} lượt · Điểm cao nhất: ${this.player.best[s.id] || 0}</small>
                    <small class="rpg-quest-reward">+${s.xp} EXP (+40 EXP nếu tự đi rừng thu hoạch)</small>
                  </div>
                  <button type="button" class="rpg-go-btn" data-track-q="${s.id}">Dẫn đường 3D</button>
                </div>
              `;
            }).join('')}
          </div>
        `
      );
      this.modalBody.querySelectorAll('[data-track-q]').forEach((b) => {
        b.onclick = () => {
          const st = STATIONS.find((x) => x.id === b.getAttribute('data-track-q'));
          if (st) {
            this.activeQuest = { stationId: st.id };
            this._closeModal();
            this._refreshHUD();
            this._toast(`Đã bật cột sáng dẫn đường cho nhiệm vụ "${st.name}"!`);
          }
        };
      });
    }

    _openCodex() {
      this._openModal(
        'SỔ TAY DI SẢN SÓC BOM BO (PHÍM B)',
        'Tư Liệu Thực Tế Mở Khóa Qua Nhiệm Vụ',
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
                      : `<div class="rpg-codex-lock">🔒 Thực hành "${s.name}" 1 lần để mở khóa ảnh khảo sát</div>`
                  }
                  <div class="rpg-codex-body">
                    <strong>${s.place}</strong>
                    <p>${s.cultureNote}</p>
                    ${unlocked ? `<a href="#villages/${s.id}">Xem chuyên khảo &amp; video thực tế →</a>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `
      );
    }

    _openProfilesAndRank() {
      const sorted = [...this.db.players].sort((a, b) => (b.rep || 0) - (a.rep || 0) || b.xp - a.xp);
      this._openModal(
        'HỒ SƠ CƯ DÂN & BẢNG VINH DANH (PHÍM P)',
        'Cộng Đồng Gìn Giữ Di Sản Sóc Bom Bo',
        `
          <div class="rpg-profile-form">
            <input type="text" id="rpgNewName" maxlength="24" placeholder="Tạo cư dân mới trên thiết bị này..." />
            <button type="button" class="btn-pill-crimson" id="rpgCreateProfile">Tạo &amp; Nhập vai</button>
          </div>
          <div class="rpg-order-stack" id="rpgProfileRows">
            ${sorted
              .map(
                (p, idx) => `
              <button type="button" class="rpg-rank-item ${p.id === this.player.id ? 'is-me' : ''}" data-switch-p="${p.id}">
                <b>${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}</b>
                <span>${p.name} · Cấp ${this._lvl(p)} ${p.id === this.player.id ? '(Đang chơi)' : '(Nhấn để chuyển)'}</span>
                <strong>${p.rep || 0} uy tín · ${this._totalDone(p)} lượt</strong>
              </button>
            `
              )
              .join('')}
          </div>
        `
      );

      this.modalBody.querySelectorAll('[data-switch-p]').forEach((b) => {
        b.onclick = () => {
          const found = this.db.players.find((x) => x.id === b.getAttribute('data-switch-p'));
          if (found) {
            this.player = found;
            this.db.active = found.id;
            writeSave(this.db);
            this._refreshHUD();
            this._closeModal();
            this._toast(`Đang nhập vai cư dân ${found.name}!`);
          }
        };
      });

      const inp = this.modalBody.querySelector('#rpgNewName');
      const create = () => {
        const name = (inp.value || '').trim();
        if (!name) return inp.focus();
        const np = defaultPlayer(`p-${Date.now()}`, name);
        this.db.players.push(np);
        this.player = np;
        this.db.active = np.id;
        writeSave(this.db);
        this._refreshHUD();
        this._closeModal();
        this._toast(`Chào đón cư dân mới ${name} đến Sóc Bom Bo!`);
      };
      this.modalBody.querySelector('#rpgCreateProfile').onclick = create;
      inp.onkeydown = (e) => { if (e.key === 'Enter') create(); };
    }

    // -----------------------------------------------------------------------
    // REAL-TIME 60FPS GAME LOOP
    // -----------------------------------------------------------------------
    _loop(now) {
      if (this.destroyed) return;
      const dt = Math.min(0.045, (now - this.lastTime) / 1000 || 0.016);
      this.lastTime = now;
      const t = now * 0.001;

      // Self-heal any dropped OS/IME keyup (Windows max repeat delay is 1.0s; >1.35s without repeat = released)
      ['up', 'down', 'left', 'right', 'sprint', 'camL', 'camR'].forEach((k) => {
        if (this.keys.has(k) && now - (this.keyLastSeen[k] || 0) > 1350) {
          this.keys.delete(k);
        }
      });

      // Keyboard camera yaw [Q] / [C]
      if (this.mode === 'explore' && this.modalEl.hidden) {
        if (this.keys.has('camL')) this.targetCamYaw += 1.9 * dt;
        if (this.keys.has('camR')) this.targetCamYaw -= 1.9 * dt;
      }

      // 1. Player Movement, Sprint Stamina & Jump Gravity
      let moving = false;
      const sprinting = this.keys.has('sprint') && this.stamina > 4;

      if (this.mode === 'explore' && this.modalEl.hidden) {
        const hasUp = this.keys.has('up') || this.touchDirs.has('up');
        const hasDown = this.keys.has('down') || this.touchDirs.has('down');
        const hasRight = this.keys.has('right') || this.touchDirs.has('right');
        const hasLeft = this.keys.has('left') || this.touchDirs.has('left');
        const fwd = (hasUp ? 1 : 0) - (hasDown ? 1 : 0);
        const side = (hasRight ? 1 : 0) - (hasLeft ? 1 : 0);

        if (fwd || side) {
          const moveAngle = Math.atan2(side, -fwd) + this.camYaw;
          const spd = (sprinting ? 9.2 : 5.8) * dt;
          this.playerPos.x += Math.sin(moveAngle) * spd;
          this.playerPos.z += Math.cos(moveAngle) * spd;
          this.playerYaw = this.camMode === 1 ? this.camYaw + Math.PI : moveAngle;
          moving = true;
          if (sprinting) {
            this.stamina = Math.max(0, this.stamina - 24 * dt);
            if (Math.random() < 0.25) {
              this._spawnParticles(this.playerPos.x, this.playerPos.y + 0.08, this.playerPos.z, 0xb57449, 1);
            }
          }
        } else if (this.walkTarget) {
          const prevX = this.playerPos.x;
          const prevZ = this.playerPos.z;
          const dx = this.walkTarget.x - prevX;
          const dz = this.walkTarget.z - prevZ;
          const dist = Math.hypot(dx, dz);
          const step = 6.2 * dt;
          if (dist <= Math.max(step, 0.2)) {
            this.playerPos.x = this.walkTarget.x;
            this.playerPos.z = this.walkTarget.z;
            this.walkTarget = null;
          } else {
            this.playerPos.x += (dx / dist) * step;
            this.playerPos.z += (dz / dist) * step;
            this.playerYaw = Math.atan2(dx, dz);
            moving = true;
          }
        }

        // Clamp bounds (can walk down to stream bank z = 12.8, or cross central bridge x in [-1.1, 1.1])
        const unclampedX = this.playerPos.x;
        const unclampedZ = this.playerPos.z;
        this.playerPos.x = Math.max(-21.5, Math.min(21.5, this.playerPos.x));
        const maxZ = Math.abs(this.playerPos.x) < 1.2 ? 16.5 : 12.7;
        this.playerPos.z = Math.max(-16.5, Math.min(maxZ, this.playerPos.z));
        if (this.walkTarget && (this.playerPos.x !== unclampedX || this.playerPos.z !== unclampedZ)) {
          this.walkTarget = null;
        }
      }

      if (!sprinting || !moving) {
        this.stamina = Math.min(100, this.stamina + 18 * dt);
      }
      const stamEl = this.root.querySelector('#rpgStamFill');
      if (stamEl) stamEl.style.width = `${this.stamina}%`;

      // Vertical terrain height + jump physics
      let groundY = this._terrainHeight(this.playerPos.x, this.playerPos.z);
      if (Math.abs(this.playerPos.x) < 1.1 && Math.abs(this.playerPos.z - 13.8) < 1.6) {
        groundY = Math.max(groundY, 0.16); // wooden bridge deck
      }
      if (!this.onGround || this.playerPos.y > groundY + 0.01) {
        this.playerVelY -= 13.5 * dt;
        this.playerPos.y += this.playerVelY * dt;
        if (this.playerPos.y <= groundY) {
          this.playerPos.y = groundY;
          this.playerVelY = 0;
          this.onGround = true;
        }
      } else {
        this.playerPos.y = groundY;
      }

      // 2. Avatar Limbs & Tool Swing Animation
      this.avatar.position.copy(this.playerPos);
      this.avatar.rotation.y = this.playerYaw;
      const limbs = this.avatar.userData;
      if (moving) {
        this.walkPhase += dt * (sprinting ? 16 : 11);
        const sw = Math.sin(this.walkPhase) * 0.6;
        limbs.leftLeg.rotation.x = sw;
        limbs.rightLeg.rotation.x = -sw;
        limbs.leftArm.rotation.x = -sw * 0.7;
        if (this.swingTimer <= 0) limbs.rightArm.rotation.x = sw * 0.7;
      } else {
        limbs.leftLeg.rotation.x *= 0.8;
        limbs.rightLeg.rotation.x *= 0.8;
        limbs.leftArm.rotation.x *= 0.8;
        if (this.swingTimer <= 0) limbs.rightArm.rotation.x *= 0.8;
      }

      if (this.swingTimer > 0) {
        this.swingTimer = Math.max(0, this.swingTimer - dt);
        limbs.rightArm.rotation.x = -Math.sin((this.swingTimer / 0.28) * Math.PI) * 1.45;
      }

      // 3. Regrow Harvested Resource Nodes & Find Nearest Interactable
      this.resourceNodes.forEach((n) => {
        if (n.cooldown > 0) {
          n.cooldown = Math.max(0, n.cooldown - dt);
          if (n.cooldown === 0) {
            n.group.scale.setScalar(1);
            n.spark.visible = true;
          }
        } else {
          n.spark.rotation.y = t * 2.4;
          n.spark.position.y = (n.zone.id === 'zone-stream' ? 0.85 : 1.55) + Math.sin(t * 3.5 + n.x) * 0.08;
        }
      });

      if (this.mode === 'explore') {
        let best = null;
        let bestDist = 2.85;
        STATIONS.forEach((s) => {
          const d = Math.hypot(this.playerPos.x - s.interactX, this.playerPos.z - s.interactZ);
          if (d < bestDist) {
            bestDist = d;
            best = { kind: 'station', data: s, label: `Trò chuyện cùng ${s.npc} (${s.place})` };
          }
        });
        this.resourceNodes.forEach((n) => {
          if (n.cooldown > 0) return;
          const d = Math.hypot(this.playerPos.x - n.x, this.playerPos.z - n.z);
          if (d < bestDist) {
            bestDist = d;
            best = { kind: 'node', data: n, label: `${n.zone.prompt} (${n.zone.name})` };
          }
        });
        this.nearTarget = best;
        if (best && this.modalEl.hidden) {
          this.promptLabel.textContent = best.label;
          this.promptEl.hidden = false;
        } else {
          this.promptEl.hidden = true;
        }
      }

      // 4. Particles, Shockwaves, Flames & Waypoint Gem
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.scene.remove(p.mesh);
          this.particles.splice(i, 1);
        } else {
          p.vy -= 7.5 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.scale.setScalar(Math.max(0.1, p.life));
        }
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.age += dt * 2.4;
        if (sw.age >= 1) {
          this.scene.remove(sw.mesh);
          this.shockwaves.splice(i, 1);
        } else {
          sw.mesh.scale.setScalar(1 + sw.age * 4.5);
          sw.mesh.material.opacity = 0.9 * (1 - sw.age);
        }
      }

      this.flames.forEach((fl, i) => {
        fl.scale.set(1, 0.88 + Math.sin(t * 11 + i * 1.7) * 0.16, 1);
        fl.rotation.y = t * 2.2 + i;
      });
      this.npcMeshes.forEach(({ group, phase }) => {
        group.userData.rightArm.rotation.z = -0.08 - Math.sin(t * 2.1 + phase) * 0.06;
      });
      if (this.waypointGroup.visible) {
        this.waypointGem.rotation.y = t * 2.5;
        this.waypointGem.position.y = 2.55 + Math.sin(t * 4) * 0.18;
      }

      // 5. Camera Controller (Over-Shoulder TPS / First-Person FPS / Cinematic Dialogue & Craft)
      if (this.camFocusOverride) {
        this.camera.position.lerp(this.camFocusOverride.pos, 0.1);
        if (!this._lookSmooth) this._lookSmooth = this.camFocusOverride.look.clone();
        this._lookSmooth.lerp(this.camFocusOverride.look, 0.12);
        this.camera.lookAt(this._lookSmooth);
      } else {
        this.camYaw += (this.targetCamYaw - this.camYaw) * 0.15;
        this.camPitch += (this.targetCamPitch - this.camPitch) * 0.15;
        this.camDist += (this.targetCamDist - this.camDist) * 0.15;

        if (this.camMode === 1) {
          // First-Person View!
          const eyeX = this.playerPos.x;
          const eyeY = this.playerPos.y + 1.12 + (moving ? Math.sin(this.walkPhase * 2) * 0.025 : 0);
          const eyeZ = this.playerPos.z;
          this.camera.position.set(eyeX, eyeY, eyeZ);
          const lookX = eyeX - Math.sin(this.camYaw) * Math.cos(this.camPitch) * 6;
          const lookY = eyeY - Math.sin(this.camPitch) * 5;
          const lookZ = eyeZ - Math.cos(this.camYaw) * Math.cos(this.camPitch) * 6;
          this.camera.lookAt(lookX, lookY, lookZ);
        } else {
          // Over-the-shoulder RPG Third-Person View
          const shoulderRight = this.camMode === 0 ? 0.35 : 0;
          const horiz = Math.cos(this.camPitch) * this.camDist;
          const camX = this.playerPos.x + Math.sin(this.camYaw) * horiz + Math.cos(this.camYaw) * shoulderRight;
          const camZ = this.playerPos.z + Math.cos(this.camYaw) * horiz - Math.sin(this.camYaw) * shoulderRight;
          const minTerrainY = this._terrainHeight(camX, camZ) + 0.45;
          const camY = Math.max(minTerrainY, this.playerPos.y + 1.05 + Math.sin(this.camPitch) * this.camDist);
          this.camera.position.set(camX, camY, camZ);
          this.camera.lookAt(
            this.playerPos.x + Math.cos(this.camYaw) * (shoulderRight * 0.5),
            this.playerPos.y + 1.05,
            this.playerPos.z - Math.sin(this.camYaw) * (shoulderRight * 0.5)
          );
          this._lookSmooth = null;
        }
      }

      this.renderer.render(this.scene, this.camera);

      // 6. Project 3D Station Pins (hidden during active craft/dialogue for clean view)
      STATIONS.forEach((s) => {
        const pin = this.stationPins[s.id];
        if (!pin) return;
        if (this.mode !== 'explore') {
          pin.style.display = 'none';
          return;
        }
        const camDistToPin = this.camera.position.distanceTo(new THREE.Vector3(s.x, 1.5, s.z));
        const v = new THREE.Vector3(s.x, 2.25, s.z);
        v.project(this.camera);
        if (camDistToPin < 3.2 || v.z > 0.995 || v.z < -1 || Math.abs(v.x) > 0.94 || Math.abs(v.y) > 0.88) {
          pin.style.display = 'none';
        } else {
          pin.style.display = 'inline-flex';
          pin.style.left = `${(v.x * 0.5 + 0.5) * this.w}px`;
          pin.style.top = `${(-v.y * 0.5 + 0.5) * this.h}px`;
          pin.classList.toggle(
            'is-near',
            Boolean(this.nearTarget && this.nearTarget.kind === 'station' && this.nearTarget.data === s)
          );
        }
      });

      this._drawMinimap();
      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this.craftCleanup) this.craftCleanup();
      clearTimeout(this._toastTimer);
      if (document.pointerLockElement === this.canvas) document.exitPointerLock?.();
      if (document.fullscreenElement === this.viewport) document.exitFullscreen?.().catch(() => {});
      document.body.style.overflow = '';
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('keydown', this._onKeyDown, { capture: true });
      window.removeEventListener('keyup', this._onKeyUp, { capture: true });
      window.removeEventListener('blur', this._clearAllMove);
      window.removeEventListener('contextmenu', this._clearAllMove);
      document.removeEventListener('visibilitychange', this._onVisibility);
      document.removeEventListener('pointerlockchange', this._clearAllMove);
      document.removeEventListener('fullscreenchange', this._onFullscreenChange);
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
      if (this.renderer) this.renderer.dispose();
    }
  }

  window.BomboVillageRPG = BomboVillageRPG;
})();
