/* ==========================================================================
   BẢO TÀNG THU NHỎ & CỘNG ĐỒNG ĐÓNG GÓP — SÓC BOM BO
   Features:
     • Unique catalog code (SBB-BT-001.. / SBB-CD-XXX) for every exhibit
     • Full photo + field-survey video exhibition with category filter & search
     • Lightbox viewer with related photos strip ("Xem tất cả ảnh liên quan")
     • Member login/register (localStorage) for photo contributions
     • AI Photo Filter & Clarity Enhancer (Canvas unsharp-mask + auto-levels
       + optional Gemini Vision API key for live AI description & screening)
     • Contributor Leaderboard (Bảng xếp hạng đóng góp)
     • Separate 1–5 Star Feedback & Review Section (Chỉ cần Tên + Số sao)
   ========================================================================== */

(function () {
  'use strict';

  const STORE_KEY = 'stieng_bombo_museum_v1';

  const CAT_LABELS = {
    all: 'Tất cả hiện vật',
    'gia-gao': 'Giã gạo & Yêu nước',
    'nha-dai': 'Nhà dài S\'tiêng',
    'det-tho-cam': 'Dệt thổ cẩm',
    'dan-gui': 'Đan gùi lồ ô',
    'ruou-can': 'Rượu cần Đ\'rắp S\'lung',
    'cong-chieng': 'Cồng chiêng S\'tiêng',
    'cong-dong': 'Cộng đồng đóng góp'
  };

  // Curated base museum exhibits (50+ unique documentary photos + 6 field videos)
  const BASE_EXHIBITS = [
    { code: 'SBB-BT-001', cat: 'gia-gao', title: 'Giã gạo chày tay tập thể Sóc Bom Bo', desc: 'Đồng bào S\'tiêng cùng chiến sĩ giã gạo nhịp chày đôi – chày tư tái hiện tinh thần nuôi quân.', img: 'public/images/gia-gao-thuc-te.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-002', cat: 'gia-gao', title: 'Chân dung Già làng Điểu Lên (1919–2026)', desc: 'Du kích Sóc Bom Bo kiên trung được phong danh hiệu Dũng sĩ diệt Mỹ - Ngụy.', img: 'public/images/gia-lang-dieu-len.jpg', author: 'Tư liệu Lịch sử Bom Bo' },
    { code: 'SBB-BT-003', cat: 'gia-gao', title: 'Mô phỏng giã gạo nuôi quân trước nhà dài', desc: 'Không gian tái hiện phong trào giã 5 tấn gạo trong 3 ngày đêm năm 1965.', img: 'public/images/mo-phong-gia-gao-nuoi-quan.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-004', cat: 'gia-gao', title: 'Thu hoạch lúa nếp rẫy Sóc Bom Bo', desc: 'Mùa gặt lúa rẫy trên triền đồi đất đỏ, nguồn nguyên liệu làm nên hạt gạo nuôi quân.', img: 'public/images/gat-lua-ray-bom-bo.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-005', cat: 'gia-gao', title: 'Đêm đuốc lồ ô Sóc Bom Bo', desc: 'Ánh đuốc tre lồ ô rực sáng soi bước chân và nhịp chày khuya giữa đại ngàn.', img: 'public/images/dem-duoc-lo-o.jpg', author: 'Nguyễn Minh Quân' },
    { code: 'SBB-BT-006', cat: 'gia-gao', title: 'Cối Tơ-pal và chày Nơ-rê nguyên khối', desc: 'Hiện vật cối gỗ đẽo tay và chày thon eo trưng bày trong nếp nhà dài.', img: 'public/images/coi-chay-nha-dai.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-007', cat: 'gia-gao', title: 'Bông lúa rẫy bản địa chín vàng', desc: 'Giống lúa nếp rẫy hạt chắc, thơm dẻo đặc trưng của đồng bào S\'tiêng.', img: 'public/images/lua-ray.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-008', cat: 'gia-gao', title: 'Sẩy trấu bằng nia lồ ô', desc: 'Đôi tay khéo léo hất nhẹ chiếc nia đón gió tách sạch vỏ trấu.', img: 'public/images/nia-say-gao.jpg', author: 'Trần Thảo Vy' },
    { code: 'SBB-BT-009', cat: 'gia-gao', title: 'Đôi nghệ nhân truyền nhịp chày đôi', desc: 'Nghệ nhân nam nữ S\'tiêng giữ nhịp Cắc – Cùm – Cum truyền đời.', img: 'public/images/doi-chay-truyen-nghe-bom-bo.jpg', author: 'Tư liệu Lịch sử Bom Bo' },
    { code: 'SBB-BT-010', cat: 'gia-gao', title: 'Bằng Di sản Quốc gia Giã gạo chày tay', desc: 'Ghi danh Di sản văn hóa phi vật thể quốc gia ngày 27/06/2025.', img: 'public/images/chung-nhan-gia-gao.jpg', author: 'Đoàn Khảo sát Bom Bo' },

    { code: 'SBB-BT-011', cat: 'nha-dai', title: 'Chính diện nhà dài nền đất trệt S\'tiêng', desc: 'Kiến trúc nhà trệt không chân sàn, mái tranh buông sát đất và vòm cửa tam giác.', img: 'public/images/nha-dai-chinh-dien.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-012', cat: 'nha-dai', title: 'Không gian nội thất bếp lửa nhà dài', desc: 'Sạp nan tre, giàn gác bếp hong lúa và dãy ché cổ trong nhà dài.', img: 'public/images/noi-that-nha-dai.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-013', cat: 'nha-dai', title: 'Mô hình nhà dài phục dựng bảo tàng', desc: 'Sa bàn chi tiết kết cấu vì kèo dây mây và hai triền mái cỏ tranh.', img: 'public/images/mo-hinh-nha-dai-bao-tang.jpg', author: 'Nguyễn Minh Quân' },
    { code: 'SBB-BT-014', cat: 'nha-dai', title: 'Vách nứa đan mắt cáo & nông cụ', desc: 'Vách lồ ô chắn gió lùa, treo gùi và cuộn dây mây rừng.', img: 'public/images/vach-nua-nha-dai.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-015', cat: 'nha-dai', title: 'Toàn cảnh sân hội trước nhà dài', desc: 'Khoảng sân đất đỏ nối thẳng từ vòm cửa nhà dài ra sân tượng gỗ.', img: 'public/images/san-gia-gao-tuong.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-016', cat: 'nha-dai', title: 'Nếp nhà dài ẩn mình dưới tán rừng', desc: 'Mái cỏ tranh bện dày bền bỉ che nắng mưa vùng đồi cao.', img: 'public/images/nha-dai-bom-bo.jpg', author: 'Trần Thảo Vy' },
    { code: 'SBB-BT-017', cat: 'nha-dai', title: 'Sừng trâu trang trí vách mái nhà dài', desc: 'Vật lưu niệm truyền thống gắn liền với nghi lễ cộng đồng S\'tiêng.', img: 'public/images/sung-trau-mai-nha.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-018', cat: 'nha-dai', title: 'Cổng Khu bảo tồn Sóc Bom Bo', desc: 'Điểm đón du khách và học sinh về nguồn tại xã Bom Bo, TP. Đồng Nai.', img: 'public/images/cong-khu-bao-ton.jpg', author: 'Đoàn Khảo sát Bom Bo' },

    { code: 'SBB-BT-019', cat: 'det-tho-cam', title: 'Khung cửi buộc lưng dệt thổ cẩm', desc: 'Nghệ nhân S\'tiêng đạp chân giữ căng sợi dọc, đưa thoi dệt tay.', img: 'public/images/khung-cui-lung-toan-canh.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-020', cat: 'det-tho-cam', title: 'Nghệ nhân cao niên giữ lửa khung cửi', desc: 'Đôi bàn tay bền bỉ dệt những đường hoa văn kỷ hà đỏ – đen – xanh.', img: 'public/images/nghe-nhan-cao-nien-det-tho-cam.jpg', author: 'Nghệ nhân Thị H\'Hương' },
    { code: 'SBB-BT-021', cat: 'det-tho-cam', title: 'Guồng quay xe sợi bông truyền thống', desc: 'Dụng cụ xe chỉ bông thủ công từ nguyên liệu bông rẫy.', img: 'public/images/guong-quay-soi-bong.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-022', cat: 'det-tho-cam', title: 'Dệt chiếu hoa văn bên hiên nhà dài', desc: 'Từng sợi chỉ nhuộm lá rừng được sắp xếp cân đối trên mặt vải.', img: 'public/images/nghe-nhan-det-chieu.jpg', author: 'Nghệ nhân Thị H\'Hương' },
    { code: 'SBB-BT-023', cat: 'det-tho-cam', title: 'Cận cảnh gảy que nhấc hoa văn thổ cẩm', desc: 'Kỹ thuật đếm sợi bằng trí nhớ không cần bản vẽ giấy.', img: 'public/images/det-hoa-van-tho-cam.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-024', cat: 'det-tho-cam', title: 'Trang phục váy K\'Nát & khố T\'Roanh', desc: 'Sản phẩm thổ cẩm hoàn thiện rực rỡ sắc màu đại ngàn.', img: 'public/images/trang-phuc-tho-cam.jpg', author: 'Trần Thảo Vy' },
    { code: 'SBB-BT-025', cat: 'det-tho-cam', title: 'Dải khăn thổ cẩm tua rua đỏ đen', desc: 'Trang trí hạt cườm và tua rua đặc trưng trong lễ hội S\'tiêng.', img: 'public/images/tam-tho-cam-tua-rua.jpg', author: 'Nghệ nhân Thị H\'Hương' },
    { code: 'SBB-BT-026', cat: 'det-tho-cam', title: 'Quyết định 375/QĐ Di sản Dệt thổ cẩm', desc: 'Công nhận Di sản văn hóa phi vật thể quốc gia ngày 21/02/2024.', img: 'public/images/chung-nhan-det-tho-cam.jpg', author: 'Đoàn Khảo sát Bom Bo' },

    { code: 'SBB-BT-027', cat: 'dan-gui', title: 'Nghệ nhân đan gùi ("Tanh") lồ ô tươi', desc: 'Chuốt và đan ngay khi cây lồ ô 2 năm tuổi còn giữ độ dẻo tươi.', img: 'public/images/dan-gui-nghe-nhan.jpg', author: 'Nghệ nhân Điểu K\'Lâm' },
    { code: 'SBB-BT-028', cat: 'dan-gui', title: 'Chuốt mịn từng thanh nan lồ ô', desc: 'Đôi bàn tay nghệ nhân vót nan đều tăm tắp trước khi dựng khung đáy.', img: 'public/images/chuot-nan-lo-o-tuoi.jpg', author: 'Nghệ nhân Điểu K\'Lâm' },
    { code: 'SBB-BT-029', cat: 'dan-gui', title: 'Truyền nghề đan gùi cho thanh niên', desc: 'Thế hệ trẻ học cách cài nan bên bếp lửa theo lối "bàn tay nối tiếp bàn tay".', img: 'public/images/truyen-nghe-dan-gui-thanh-nien.jpg', author: 'Nghệ nhân Điểu K\'Lâm' },
    { code: 'SBB-BT-030', cat: 'dan-gui', title: 'Đan đáy vuông và dựng nan xoè tròn', desc: 'Gùi đan từ đế gỗ vuông 4 góc để đứng vững trên triền đồi dốc.', img: 'public/images/dan-gui.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-031', cat: 'dan-gui', title: 'Các dòng gùi Sah, Xá, Khiêu trưng bày', desc: 'Đa dạng kích cỡ từ gùi Khiêu đeo bụng đến gùi Xá chở lúa rẫy.', img: 'public/images/trung-bay-cac-loai-gui.jpg', author: 'Nguyễn Minh Quân' },
    { code: 'SBB-BT-032', cat: 'dan-gui', title: 'Gùi hong khói treo cùng dây mây rừng', desc: 'Treo trên gác bếp củi cho nan ngả vàng hổ phách chống mối mọt.', img: 'public/images/gui-may-vach-nua.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-033', cat: 'dan-gui', title: 'Bằng Di sản Quốc gia Nghề đan gùi', desc: 'Ghi danh ngày 06/03/2023 theo Quyết định 479/QĐ-BVHTTDL.', img: 'public/images/chung-nhan-dan-gui.jpg', author: 'Đoàn Khảo sát Bom Bo' },

    { code: 'SBB-BT-034', cat: 'ruou-can', title: 'Dãy ché rượu cần Đ\'rắp S\'lung cổ', desc: 'Ché đất nung men nâu sẫm đặt trang trọng dọc vách nhà dài.', img: 'public/images/ruou-can.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-035', cat: 'ruou-can', title: 'Tìm hái vỏ cây rừng Tôm cray năng', desc: 'Nguyên liệu thảo mộc bản địa tạo hương vị riêng cho men lá S\'tiêng.', img: 'public/images/hai-la-men.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-036', cat: 'ruou-can', title: 'Giã nhuyễn lá rừng làm bánh men', desc: 'Nghệ nhân giã vỏ cây và rễ thảo mộc cùng bột gạo nếp vo viên men.', img: 'public/images/gia-men-la.jpg', author: 'Trần Thảo Vy' },
    { code: 'SBB-BT-037', cat: 'ruou-can', title: 'Hàng ché gốm cổ ủ men tự nhiên', desc: 'Ủ từ 20–30 ngày trở lên với cơm nếp nguội và vỏ trấu sạch.', img: 'public/images/u-che-ruou-can-co.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-038', cat: 'ruou-can', title: 'Cắm cần trúc khai ché mời khách quý', desc: 'Nghi thức đong cang nước suối trong và trao cần bình đẳng.', img: 'public/images/khai-che-cam-can-truc.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-039', cat: 'ruou-can', title: 'Quây quần bên ché rượu cần trong nhà dài', desc: 'Không gian sum họp gắn kết tình làng nghĩa xóm S\'tiêng.', img: 'public/images/quay-quan-ben-che-ruou-can.jpg', author: 'Nguyễn Minh Quân' },
    { code: 'SBB-BT-040', cat: 'ruou-can', title: 'Chứng nhận Di sản Quốc gia Rượu cần', desc: 'Ghi danh Di sản văn hóa phi vật thể quốc gia năm 2019.', img: 'public/images/chung-nhan-ruou-can.jpg', author: 'Đoàn Khảo sát Bom Bo' },

    { code: 'SBB-BT-041', cat: 'cong-chieng', title: 'Đội nghệ nhân diễn tấu bộ 6 chiêng bằng', desc: 'Đội hình vòng tròn khoác thổ cẩm trình diễn chiêng ching S\'tiêng.', img: 'public/images/cong-chieng.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-042', cat: 'cong-chieng', title: 'Dàn chiêng đồng bậc thang truyền thống', desc: 'Sáu chiếc chiêng từ Chiêng Mẹ đến Chiêng Út chỉnh âm chuẩn xác.', img: 'public/images/dan-chieng-truyen-thong.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-043', cat: 'cong-chieng', title: 'Kỹ thuật hãm âm bằng lòng bàn tay trái', desc: 'Nghệ nhân điều tiết độ ngân rung và ngắt tiếng đầy biến hóa.', img: 'public/images/nghe-nhan-danh-chieng.jpg', author: 'Nguyễn Minh Quân' },
    { code: 'SBB-BT-044', cat: 'cong-chieng', title: 'Đội chiêng S\'tiêng Bù Lơ trình diễn', desc: 'Hòa tấu nhịp chiêng rộn ràng trong ngày hội đại đoàn kết.', img: 'public/images/doi-chieng-bu-lo-trinh-dien.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-045', cat: 'cong-chieng', title: 'Hòa âm khèn bầu & nhạc cụ dân gian', desc: 'Kết hợp chiêng đồng cùng khèn bầu, trống trong không gian lễ hội.', img: 'public/images/nhac-cu-khen-bau.jpg', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-BT-046', cat: 'cong-chieng', title: 'Dàn đàn đá cổ Sóc Bom Bo', desc: 'Thanh âm nguyên sơ của đá núi hòa quyện cùng cồng chiêng.', img: 'public/images/dan-da-soc-bom-bo.jpg', author: 'Trần Thảo Vy' },
    { code: 'SBB-BT-047', cat: 'cong-chieng', title: 'Đêm lửa trại hội Sóc Bom Bo', desc: 'Ngọn lửa thiêng bùng sáng giữa vòng xoang và tiếng chiêng ngân vang.', img: 'public/images/dot-lua-trai-hoi.jpg', author: 'Đoàn Khảo sát Bom Bo' },

    // Field-survey videos in the Mini Museum
    { code: 'SBB-VD-001', cat: 'cong-chieng', title: 'Video: Đội chiêng vòng tròn Sóc Bom Bo', desc: 'Ghi hình thực tế nghệ nhân S\'tiêng hòa tấu bộ chiêng bằng ngoài sân hội.', img: 'public/images/poster-cong-chieng.jpg', video: 'public/videos/cong-chieng-thuc-te.mp4', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-VD-002', cat: 'nha-dai', title: 'Video: Bên trong nội thất nhà dài trệt', desc: 'Khám phá giàn gác bếp, sạp nan tre và ché cổ trong nhà dài S\'tiêng.', img: 'public/images/poster-nha-dai.jpg', video: 'public/videos/noi-that-nha-dai.mp4', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-VD-003', cat: 'gia-gao', title: 'Video: Cối giã gạo dài nhiều lỗ cối', desc: 'Hiện vật cối gỗ nguyên khối nhiều người cùng giã gạo nuôi quân.', img: 'public/images/poster-coi-gia-gao.jpg', video: 'public/videos/coi-gia-gao-dai.mp4', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-VD-004', cat: 'gia-gao', title: 'Video: Trải nghiệm giã gạo chày đôi', desc: 'Không khí giao lưu giã gạo nhịp chày truyền thống ngoài sân sóc.', img: 'public/images/poster-trai-nghiem-gia-gao.jpg', video: 'public/videos/trai-nghiem-gia-gao.mp4', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-VD-005', cat: 'dan-gui', title: 'Video: Gùi mây và vách nứa nhà dài', desc: 'Cận cảnh cuộn dây mây phơi gác bếp và chiếc gùi nan lồ ô.', img: 'public/images/poster-dan-gui.jpg', video: 'public/videos/gui-va-day-may.mp4', author: 'Đoàn Khảo sát Bom Bo' },
    { code: 'SBB-VD-006', cat: 'det-tho-cam', title: 'Video: Sắc màu thổ cẩm Sóc Bom Bo', desc: 'Các sản phẩm dệt khung cửi lưng trưng bày tại ngày hội di sản.', img: 'public/images/poster-tho-cam.jpg', video: 'public/videos/san-pham-tho-cam.mp4', author: 'Đoàn Khảo sát Bom Bo' }
  ];

  const DEFAULT_REVIEWS = [
    {
      id: 'rev-1',
      name: 'Nguyễn Minh Quân',
      stars: 5,
      comment: 'Bảo tàng thu nhỏ có mã hiện vật rất khoa học, xem ảnh khảo sát thật kết hợp nghe tiếng chày giã gạo nuôi quân thấy rất tự hào.',
      date: '05/12/2026'
    },
    {
      id: 'rev-2',
      name: 'Trần Thảo Vy',
      stars: 5,
      comment: 'Học sinh lớp mình rất thích phần game 3D và mục ảnh Già làng Điểu Lên — tư liệu rõ nét, dễ hiểu cho bài học lịch sử địa phương.',
      date: '06/12/2026'
    },
    {
      id: 'rev-3',
      name: 'Điểu Thị Hồng',
      stars: 5,
      comment: 'Mong trang web tiếp tục lưu giữ thêm nhiều hình ảnh bà con đan gùi, dệt thổ cẩm ở xã Bom Bo để lớp trẻ luôn nhớ cội nguồn.',
      date: '07/12/2026'
    }
  ];

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          accounts: Array.isArray(raw.accounts) ? raw.accounts : [],
          currentUser: raw.currentUser || null,
          contributions: Array.isArray(raw.contributions) ? raw.contributions : [],
          reviews: Array.isArray(raw.reviews) && raw.reviews.length ? raw.reviews : DEFAULT_REVIEWS,
          geminiKey: raw.geminiKey || ''
        };
      }
    } catch (_) {}
    return {
      accounts: [],
      currentUser: null,
      contributions: [],
      reviews: DEFAULT_REVIEWS,
      geminiKey: ''
    };
  }

  function saveStore(st) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  // =========================================================================
  // AI IMAGE FILTERING, CLARITY ENHANCEMENT (CANVAS) & DESCRIPTION GENERATOR
  // =========================================================================
  function readImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve({ img, origDataUrl: reader.result });
        img.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Lỗi đọc tệp từ máy.'));
      reader.readAsDataURL(file);
    });
  }

  function computeImageMetrics(ctx, w, h) {
    const data = ctx.getImageData(0, 0, w, h).data;
    let sumLum = 0;
    let sumSq = 0;
    let edgeSum = 0;
    let warmOrGreen = 0;
    const total = w * h;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        sumLum += lum;
        sumSq += lum * lum;
        if (r > b + 8 || g > b + 6) warmOrGreen++;
        if (x > 0 && y > 0) {
          const leftIdx = idx - 4;
          const topIdx = idx - w * 4;
          const lumL = 0.299 * data[leftIdx] + 0.587 * data[leftIdx + 1] + 0.114 * data[leftIdx + 2];
          const lumT = 0.299 * data[topIdx] + 0.587 * data[topIdx + 1] + 0.114 * data[topIdx + 2];
          edgeSum += Math.abs(lum - lumL) + Math.abs(lum - lumT);
        }
      }
    }

    const meanLum = sumLum / total;
    const variance = sumSq / total - meanLum * meanLum;
    const stdDev = Math.sqrt(Math.max(0, variance));
    const sharpness = edgeSum / total;
    return { meanLum, stdDev, sharpness, naturalRatio: warmOrGreen / total };
  }

  function applyClarityEnhancement(img) {
    const maxDim = 1100;
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxDim || h > maxDim) {
      const scale = maxDim / Math.max(w, h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    const metrics = computeImageMetrics(ctx, w, h);
    const src = ctx.getImageData(0, 0, w, h);
    const sData = src.data;

    // 1. Find 1% - 99% luminance bounds for gentle auto-contrast & clarity
    const hist = new Uint32Array(256);
    for (let i = 0; i < sData.length; i += 4) {
      const l = Math.min(255, Math.round(0.299 * sData[i] + 0.587 * sData[i + 1] + 0.114 * sData[i + 2]));
      hist[l]++;
    }
    const totalPx = w * h;
    let lo = 0;
    let hi = 255;
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= totalPx * 0.01) {
        lo = i;
        break;
      }
    }
    acc = 0;
    for (let i = 255; i >= 0; i--) {
      acc += hist[i];
      if (acc >= totalPx * 0.01) {
        hi = i;
        break;
      }
    }
    const span = Math.max(48, hi - lo);
    const gain = Math.min(1.45, 245 / span);

    // Build contrast-stretched buffer
    const stretched = new Uint8ClampedArray(sData.length);
    for (let i = 0; i < sData.length; i += 4) {
      stretched[i] = Math.min(255, Math.max(0, (sData[i] - lo) * gain + 4));
      stretched[i + 1] = Math.min(255, Math.max(0, (sData[i + 1] - lo) * gain + 4));
      stretched[i + 2] = Math.min(255, Math.max(0, (sData[i + 2] - lo) * gain + 2));
      stretched[i + 3] = 255;
    }

    // 2. 3x3 Unsharp-mask sharpening kernel for crisp heritage details
    const out = ctx.createImageData(w, h);
    const oData = out.data;
    const amount = 0.38;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
          oData[idx] = stretched[idx];
          oData[idx + 1] = stretched[idx + 1];
          oData[idx + 2] = stretched[idx + 2];
          oData[idx + 3] = 255;
          continue;
        }
        const up = idx - w * 4;
        const dn = idx + w * 4;
        const lf = idx - 4;
        const rt = idx + 4;
        for (let c = 0; c < 3; c++) {
          const avg = (stretched[up + c] + stretched[dn + c] + stretched[lf + c] + stretched[rt + c]) * 0.25;
          const val = stretched[idx + c] + (stretched[idx + c] - avg) * amount;
          oData[idx + c] = val < 0 ? 0 : val > 255 ? 255 : val;
        }
        oData[idx + 3] = 255;
      }
    }

    ctx.putImageData(out, 0, 0);
    const enhancedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
    return { enhancedDataUrl, width: w, height: h, metrics };
  }

  function smartLocalDescription(cat, userHint, metrics) {
    const cleanHint = (userHint || '').trim();
    const toneNote =
      metrics.naturalRatio > 0.52
        ? 'ánh sáng ấm áp ngoài trời'
        : 'bố cục rõ nét chi tiết hiện vật';
    const templates = {
      'gia-gao': `Tư liệu cộng đồng ghi lại không gian giã gạo chày tay Sóc Bom Bo (${toneNote}), gợi nhắc nhịp chày nuôi quân bất diệt.`,
      'nha-dai': `Hình ảnh kiến trúc nhà dài trệt mái tranh S'tiêng tại vùng đất đỏ (${toneNote}), giữ trọn nếp sinh hoạt đại gia đình.`,
      'det-tho-cam': `Khoảnh khắc dệt thổ cẩm khung cửi lưng và hoa văn kỷ hà S'tiêng (${toneNote}), tôn vinh đôi tay khéo léo của nghệ nhân.`,
      'dan-gui': `Tư liệu nghề đan gùi ("Tanh") bằng nan lồ ô tươi S'tiêng (${toneNote}), bền bỉ gắn bó với đời sống nương rẫy.`,
      'ruou-can': `Hình ảnh ché rượu cần Đ'rắp S'lung và không gian sum họp cộng đồng (${toneNote}), đậm tình hiếu khách đại ngàn.`,
      'cong-chieng': `Khoảnh khắc trình diễn cồng gong – chiêng ching truyền thống của đồng bào S'tiêng (${toneNote}).`,
      'cong-dong': `Ảnh tư liệu văn hóa dân tộc S'tiêng tại Sóc Bom Bo do thành viên cộng đồng đóng góp (${toneNote}).`
    };
    const base = templates[cat] || templates['cong-dong'];
    return cleanHint ? `${cleanHint} — ${base}` : base;
  }

  async function callGeminiVisionFilter(apiKey, enhancedDataUrl, cat, userHint) {
    const base64 = enhancedDataUrl.split(',')[1];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt =
      `Bạn là chuyên gia thẩm định hiện vật Bảo tàng Văn hóa Dân tộc S'tiêng Sóc Bom Bo. ` +
      `Hãy kiểm tra bức ảnh này xem có hợp lệ để trưng bày không (từ chối ảnh đen trắng toàn phần, ảnh spam, ảnh phản cảm, bạo lực hoặc hoàn toàn không liên quan đến văn hóa/đời sống/thiên nhiên Việt Nam). ` +
      `Chủ đề người gửi chọn: "${CAT_LABELS[cat] || cat}". Ghi chú người gửi: "${userHint || 'Không có'}". ` +
      `Trả về JSON thuần (không markdown) theo đúng mẫu: {"approved": true/false, "reason": "lý do ngắn gọn", "title": "Tiêu đề súc tích dưới 10 chữ", "description": "Mô tả súc tích giàu chất bảo tàng dưới 35 chữ bằng tiếng Việt dùng chuẩn chính tả S'tiêng"}.`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: 'image/jpeg', data: base64 } }
            ]
          }
        ]
      })
    });
    if (!res.ok) throw new Error('Gemini API error');
    const json = await res.json();
    const txt = (json.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
    const cleaned = txt.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  }

  // =========================================================================
  // PUBLIC MUSEUM API (window.BOMBO_MUSEUM)
  // =========================================================================
  const Museum = {
    CAT_LABELS,

    getState() {
      return loadStore();
    },

    getCurrentUser() {
      return loadStore().currentUser;
    },

    loginOrRegister(displayName, contact) {
      const name = (displayName || '').trim();
      const idKey = (contact || '').trim().toLowerCase();
      if (!name || !idKey) {
        return { ok: false, error: 'Vui lòng nhập đầy đủ Tên hiển thị và Email / SĐT!' };
      }
      const st = loadStore();
      let acc = st.accounts.find((a) => a.contact === idKey);
      if (!acc) {
        acc = {
          id: `u-${Date.now()}`,
          name,
          contact: idKey,
          joinedAt: new Date().toLocaleDateString('vi-VN')
        };
        st.accounts.push(acc);
      } else {
        acc.name = name;
      }
      st.currentUser = acc;
      saveStore(st);
      return { ok: true, user: acc };
    },

    logout() {
      const st = loadStore();
      st.currentUser = null;
      saveStore(st);
    },

    setGeminiKey(key) {
      const st = loadStore();
      st.geminiKey = (key || '').trim();
      saveStore(st);
    },

    async processPhotoWithAI(file, cat, userHint) {
      const origW_min = 180;
      const { img, origDataUrl } = await readImageFile(file);
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;

      if (natW < origW_min || natH < origW_min) {
        return {
          approved: false,
          reason: `Ảnh quá nhỏ (${natW}×${natH}px). Bộ lọc AI yêu cầu ảnh rõ tối thiểu ${origW_min}×${origW_min}px.`
        };
      }

      const { enhancedDataUrl, width, height, metrics } = applyClarityEnhancement(img);

      // Local AI Screening heuristics: reject blank/solid-color/extremely dark/overexposed/blurry frames
      if (metrics.stdDev < 12) {
        return {
          approved: false,
          reason: 'Bộ lọc AI phát hiện ảnh đơn sắc hoặc trống nội dung — không đủ tiêu chuẩn trưng bày bảo tàng.'
        };
      }
      if (metrics.meanLum < 16 || metrics.meanLum > 246) {
        return {
          approved: false,
          reason: 'Ảnh quá tối hoặc cháy sáng hoàn toàn, AI không thể khôi phục chi tiết hiện vật.'
        };
      }
      if (metrics.sharpness < 3.2) {
        return {
          approved: false,
          reason: 'Ảnh quá mờ nhòe — vui lòng chọn ảnh rõ nét hơn để đưa vào Bảo tàng thu nhỏ.'
        };
      }

      const st = loadStore();
      let title = (userHint || '').trim() || `Hiện vật ${CAT_LABELS[cat] || "S'tiêng"}`;
      if (title.length > 56) title = `${title.slice(0, 53)}...`;
      let description = smartLocalDescription(cat, userHint, metrics);
      let aiEngine = 'AI Lọc & Làm Rõ Cục Bộ (On-device CV)';

      if (st.geminiKey) {
        try {
          const gem = await callGeminiVisionFilter(st.geminiKey, enhancedDataUrl, cat, userHint);
          if (gem && gem.approved === false) {
            return { approved: false, reason: gem.reason || 'Ảnh chưa phù hợp chủ đề Bảo tàng Sóc Bom Bo.' };
          }
          if (gem && gem.title) title = gem.title;
          if (gem && gem.description) description = gem.description;
          aiEngine = 'Gemini Vision AI + Bộ lọc sắc nét';
        } catch (_) {
          // Graceful fallback to local CV pipeline if key invalid or offline
        }
      }

      return {
        approved: true,
        origDataUrl,
        enhancedDataUrl,
        width,
        height,
        title,
        description,
        aiEngine,
        metrics
      };
    },

    publishContribution({ cat, title, desc, enhancedDataUrl }) {
      const st = loadStore();
      if (!st.currentUser) return { ok: false, error: 'Bạn cần đăng nhập để đóng góp ảnh!' };
      const num = 1 + st.contributions.length;
      const code = `SBB-CD-${String(num).padStart(3, '0')}`;
      const item = {
        code,
        cat: cat || 'cong-dong',
        title,
        desc,
        img: enhancedDataUrl,
        author: st.currentUser.name,
        authorContact: st.currentUser.contact,
        date: new Date().toLocaleDateString('vi-VN'),
        isCommunity: true,
        aiEnhanced: true
      };
      st.contributions.unshift(item);
      saveStore(st);
      return { ok: true, item };
    },

    getAllExhibits() {
      const st = loadStore();
      return [...st.contributions, ...BASE_EXHIBITS];
    },

    getLeaderboard() {
      const all = this.getAllExhibits();
      const map = new Map();
      all.forEach((ex) => {
        const name = ex.author || 'Cộng tác viên Sóc Bom Bo';
        if (!map.has(name)) {
          map.set(name, { name, count: 0, communityCount: 0 });
        }
        const row = map.get(name);
        row.count++;
        if (ex.isCommunity) row.communityCount++;
      });
      return Array.from(map.values()).sort((a, b) => b.count - a.count || b.communityCount - a.communityCount);
    },

    getReviews() {
      return loadStore().reviews;
    },

    addReview(name, stars, comment) {
      const cleanName = (name || '').trim();
      const s = Math.max(1, Math.min(5, Number(stars) || 5));
      const cleanComment = (comment || '').trim();
      if (!cleanName) return { ok: false, error: 'Vui lòng nhập tên của bạn!' };
      const st = loadStore();
      const rev = {
        id: `rev-${Date.now()}`,
        name: cleanName,
        stars: s,
        comment: cleanComment || `Đánh giá ${s}/5 sao cho không gian văn hóa S'tiêng Sóc Bom Bo.`,
        date: new Date().toLocaleDateString('vi-VN')
      };
      st.reviews.unshift(rev);
      saveStore(st);
      return { ok: true, review: rev };
    }
  };

  window.BOMBO_MUSEUM = Museum;
})();
