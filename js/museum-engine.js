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

  const CAT_META = [
    {
      id: 'gia-gao',
      title: 'Giã gạo & Tinh thần Yêu nước',
      desc: 'Phong trào giã 5 tấn gạo nuôi quân năm 1965, Già làng Điểu Lên (1945–2026), cối gỗ Tơ-pal và bằng Di sản Quốc gia.'
    },
    {
      id: 'nha-dai',
      title: 'Nhà dài trệt S\'tiêng',
      desc: 'Kiến trúc nhà dài nền đất trệt không chân sàn, mái tranh buông sát đất, bếp lửa, sạp tre và sân hội buôn sóc.'
    },
    {
      id: 'det-tho-cam',
      title: 'Dệt thổ cẩm khung cửi lưng',
      desc: 'Khung cửi buộc lưng truyền thống, guồng xe sợi bông, kỹ thuật nhấc hoa văn kỷ hà và trang phục K\'Nát – T\'Roanh.'
    },
    {
      id: 'dan-gui',
      title: 'Nghề đan gùi lồ ô tươi',
      desc: 'Vót nan lồ ô 2 năm tuổi, dựng đế gỗ vuông đứng trên dốc đồi, các dòng gùi Sah – Xá – Khiêu và cảnh truyền nghề.'
    },
    {
      id: 'ruou-can',
      title: 'Rượu cần Đ\'rắp S\'lung',
      desc: 'Lá rừng Tôm cray năng, giã bánh men lá cổ truyền, ủ ché gốm lâu ngày và nghi thức cắm cần trúc mời khách.'
    },
    {
      id: 'cong-chieng',
      title: 'Cồng chiêng & Âm nhạc Sóc Bom Bo',
      desc: 'Đội hình diễn tấu bộ 6 chiêng bằng S\'tiêng, kỹ thuật hãm âm bằng lòng bàn tay, đàn đá cổ, khèn bầu và đêm lửa trại.'
    },
    {
      id: 'cong-dong',
      title: 'Khoảnh khắc Cộng đồng Đóng góp',
      desc: 'Tư liệu ảnh do thành viên đăng nhập gửi lên, đã qua bộ lọc AI kiểm duyệt nội dung và tăng độ sắc nét.'
    }
  ];

  const CAT_LABELS = {
    all: 'Các mục bộ sưu tập',
    'gia-gao': 'Giã gạo & Yêu nước',
    'nha-dai': 'Nhà dài S\'tiêng',
    'det-tho-cam': 'Dệt thổ cẩm',
    'dan-gui': 'Đan gùi lồ ô',
    'ruou-can': 'Rượu cần Đ\'rắp S\'lung',
    'cong-chieng': 'Cồng chiêng S\'tiêng',
    'cong-dong': 'Cộng đồng đóng góp'
  };

  // Curated base museum exhibits (47 documentary photos + 6 field videos)
  const BASE_EXHIBITS = [
    { code: 'SBB-BT-001', cat: 'gia-gao', date: '06/12/2026', title: 'Giã gạo chày tay tập thể Sóc Bom Bo', desc: 'Đồng bào S\'tiêng cùng chiến sĩ giã gạo nhịp chày đôi – chày tư tái hiện tinh thần nuôi quân.', img: 'public/images/gia-gao-thuc-te.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-002', cat: 'gia-gao', date: '06/12/2026', title: 'Chân dung Già làng Điểu Lên (1945–2026)', desc: 'Du kích Sóc Bom Bo kiên trung được phong danh hiệu Dũng sĩ diệt Mỹ - Ngụy.', img: 'public/images/gia-lang-dieu-len.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-003', cat: 'gia-gao', date: '06/12/2026', title: 'Mô phỏng giã gạo nuôi quân trước nhà dài', desc: 'Không gian tái hiện phong trào giã 5 tấn gạo trong 3 ngày đêm năm 1965.', img: 'public/images/mo-phong-gia-gao-nuoi-quan.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-004', cat: 'gia-gao', date: '06/12/2026', title: 'Thu hoạch lúa nếp rẫy Sóc Bom Bo', desc: 'Mùa gặt lúa rẫy trên triền đồi đất đỏ, nguồn nguyên liệu làm nên hạt gạo nuôi quân.', img: 'public/images/gat-lua-ray-bom-bo.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-005', cat: 'gia-gao', date: '06/12/2026', title: 'Đêm đuốc lồ ô Sóc Bom Bo', desc: 'Ánh đuốc tre lồ ô rực sáng soi bước chân và nhịp chày khuya giữa đại ngàn.', img: 'public/images/dem-duoc-lo-o.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-006', cat: 'gia-gao', date: '06/12/2026', title: 'Cối Tơ-pal và chày Nơ-rê nguyên khối', desc: 'Hiện vật cối gỗ đẽo tay và chày thon eo trưng bày trong nếp nhà dài.', img: 'public/images/coi-chay-nha-dai.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-007', cat: 'gia-gao', date: '06/12/2026', title: 'Bông lúa rẫy bản địa chín vàng', desc: 'Giống lúa nếp rẫy hạt chắc, thơm dẻo đặc trưng của đồng bào S\'tiêng.', img: 'public/images/lua-ray.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-008', cat: 'gia-gao', date: '06/12/2026', title: 'Sẩy trấu bằng nia lồ ô', desc: 'Đôi tay khéo léo hất nhẹ chiếc nia đón gió tách sạch vỏ trấu.', img: 'public/images/nia-say-gao.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-009', cat: 'gia-gao', date: '06/12/2026', title: 'Đôi nghệ nhân truyền nhịp chày đôi', desc: 'Nghệ nhân nam nữ S\'tiêng giữ nhịp Cắc – Cùm – Cum truyền đời.', img: 'public/images/doi-chay-truyen-nghe-bom-bo.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-010', cat: 'gia-gao', date: '06/12/2026', title: 'Bằng Di sản Quốc gia Giã gạo chày tay', desc: 'Ghi danh Di sản văn hóa phi vật thể quốc gia ngày 27/06/2025.', img: 'public/images/chung-nhan-gia-gao.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },

    { code: 'SBB-BT-011', cat: 'nha-dai', date: '05/12/2026', title: 'Chính diện nhà dài nền đất trệt S\'tiêng', desc: 'Kiến trúc nhà trệt không chân sàn, mái tranh buông sát đất và vòm cửa tam giác.', img: 'public/images/nha-dai-chinh-dien.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-012', cat: 'nha-dai', date: '05/12/2026', title: 'Không gian nội thất bếp lửa nhà dài', desc: 'Sạp nan tre, giàn gác bếp hong lúa và dãy ché cổ trong nhà dài.', img: 'public/images/noi-that-nha-dai.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-013', cat: 'nha-dai', date: '05/12/2026', title: 'Mô hình nhà dài phục dựng bảo tàng', desc: 'Sa bàn chi tiết kết cấu vì kèo dây mây và hai triền mái cỏ tranh.', img: 'public/images/mo-hinh-nha-dai-bao-tang.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-014', cat: 'nha-dai', date: '05/12/2026', title: 'Vách nứa đan mắt cáo & nông cụ', desc: 'Vách lồ ô chắn gió lùa, treo gùi và cuộn dây mây rừng.', img: 'public/images/vach-nua-nha-dai.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-015', cat: 'nha-dai', date: '05/12/2026', title: 'Toàn cảnh sân hội trước nhà dài', desc: 'Khoảng sân đất đỏ nối thẳng từ vòm cửa nhà dài ra sân tượng gỗ.', img: 'public/images/san-gia-gao-tuong.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-016', cat: 'nha-dai', date: '05/12/2026', title: 'Nếp nhà dài ẩn mình dưới tán rừng', desc: 'Mái cỏ tranh bện dày bền bỉ che nắng mưa vùng đồi cao.', img: 'public/images/nha-dai-bom-bo.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-017', cat: 'nha-dai', date: '05/12/2026', title: 'Sừng trâu trang trí vách mái nhà dài', desc: 'Vật lưu niệm truyền thống gắn liền với nghi lễ cộng đồng S\'tiêng.', img: 'public/images/sung-trau-mai-nha.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-018', cat: 'nha-dai', date: '05/12/2026', title: 'Cổng Khu bảo tồn Sóc Bom Bo', desc: 'Điểm đón du khách và học sinh về nguồn tại xã Bom Bo, TP. Đồng Nai.', img: 'public/images/cong-khu-bao-ton.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },

    { code: 'SBB-BT-019', cat: 'det-tho-cam', date: '04/12/2026', title: 'Khung cửi buộc lưng dệt thổ cẩm', desc: 'Nghệ nhân S\'tiêng đạp chân giữ căng sợi dọc, đưa thoi dệt tay.', img: 'public/images/khung-cui-lung-toan-canh.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-020', cat: 'det-tho-cam', date: '04/12/2026', title: 'Nghệ nhân cao niên giữ lửa khung cửi', desc: 'Đôi bàn tay bền bỉ dệt những đường hoa văn kỷ hà đỏ – đen – xanh.', img: 'public/images/nghe-nhan-cao-nien-det-tho-cam.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-021', cat: 'det-tho-cam', date: '04/12/2026', title: 'Guồng quay xe sợi bông truyền thống', desc: 'Dụng cụ xe chỉ bông thủ công từ nguyên liệu bông rẫy.', img: 'public/images/guong-quay-soi-bong.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-022', cat: 'det-tho-cam', date: '04/12/2026', title: 'Dệt chiếu hoa văn bên hiên nhà dài', desc: 'Từng sợi chỉ nhuộm lá rừng được sắp xếp cân đối trên mặt vải.', img: 'public/images/nghe-nhan-det-chieu.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-023', cat: 'det-tho-cam', date: '04/12/2026', title: 'Cận cảnh gảy que nhấc hoa văn thổ cẩm', desc: 'Kỹ thuật đếm sợi bằng trí nhớ không cần bản vẽ giấy.', img: 'public/images/det-hoa-van-tho-cam.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-024', cat: 'det-tho-cam', date: '04/12/2026', title: 'Trang phục váy K\'Nát & khố T\'Roanh', desc: 'Sản phẩm thổ cẩm hoàn thiện rực rỡ sắc màu đại ngàn.', img: 'public/images/trang-phuc-tho-cam.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-025', cat: 'det-tho-cam', date: '04/12/2026', title: 'Dải khăn thổ cẩm tua rua đỏ đen', desc: 'Trang trí hạt cườm và tua rua đặc trưng trong lễ hội S\'tiêng.', img: 'public/images/tam-tho-cam-tua-rua.jpg', author: 'Nguyễn Ngọc Quỳnh Châu' },
    { code: 'SBB-BT-026', cat: 'det-tho-cam', date: '04/12/2026', title: 'Quyết định 375/QĐ Di sản Dệt thổ cẩm', desc: 'Công nhận Di sản văn hóa phi vật thể quốc gia ngày 21/02/2024.', img: 'public/images/chung-nhan-det-tho-cam.jpg', author: 'Dương Hoàng Trà My' },

    { code: 'SBB-BT-027', cat: 'dan-gui', date: '03/12/2026', title: 'Nghệ nhân đan gùi ("Tanh") lồ ô tươi', desc: 'Chuốt và đan ngay khi cây lồ ô 2 năm tuổi còn giữ độ dẻo tươi.', img: 'public/images/dan-gui-nghe-nhan.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-028', cat: 'dan-gui', date: '03/12/2026', title: 'Chuốt mịn từng thanh nan lồ ô', desc: 'Đôi bàn tay nghệ nhân vót nan đều tăm tắp trước khi dựng khung đáy.', img: 'public/images/chuot-nan-lo-o-tuoi.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-029', cat: 'dan-gui', date: '03/12/2026', title: 'Truyền nghề đan gùi cho thanh niên', desc: 'Thế hệ trẻ học cách cài nan bên bếp lửa theo lối "bàn tay nối tiếp bàn tay".', img: 'public/images/truyen-nghe-dan-gui-thanh-nien.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-030', cat: 'dan-gui', date: '03/12/2026', title: 'Đan đáy vuông và dựng nan xoè tròn', desc: 'Gùi đan từ đế gỗ vuông 4 góc để đứng vững trên triền đồi dốc.', img: 'public/images/dan-gui.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-031', cat: 'dan-gui', date: '03/12/2026', title: 'Các dòng gùi Sah, Xá, Khiêu trưng bày', desc: 'Đa dạng kích cỡ từ gùi Khiêu đeo bụng đến gùi Xá chở lúa rẫy.', img: 'public/images/trung-bay-cac-loai-gui.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-032', cat: 'dan-gui', date: '03/12/2026', title: 'Gùi hong khói treo cùng dây mây rừng', desc: 'Treo trên gác bếp củi cho nan ngả vàng hổ phách chống mối mọt.', img: 'public/images/gui-may-vach-nua.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-033', cat: 'dan-gui', date: '03/12/2026', title: 'Bằng Di sản Quốc gia Nghề đan gùi', desc: 'Ghi danh ngày 06/03/2023 theo Quyết định 479/QĐ-BVHTTDL.', img: 'public/images/chung-nhan-dan-gui.jpg', author: 'Dương Hoàng Trà My' },

    { code: 'SBB-BT-034', cat: 'ruou-can', date: '02/12/2026', title: 'Dãy ché rượu cần Đ\'rắp S\'lung cổ', desc: 'Ché đất nung men nâu sẫm đặt trang trọng dọc vách nhà dài.', img: 'public/images/ruou-can.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-035', cat: 'ruou-can', date: '02/12/2026', title: 'Tìm hái vỏ cây rừng Tôm cray năng', desc: 'Nguyên liệu thảo mộc bản địa tạo hương vị riêng cho men lá S\'tiêng.', img: 'public/images/hai-la-men.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-036', cat: 'ruou-can', date: '02/12/2026', title: 'Giã nhuyễn lá rừng làm bánh men', desc: 'Nghệ nhân giã vỏ cây và rễ thảo mộc cùng bột gạo nếp vo viên men.', img: 'public/images/gia-men-la.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-037', cat: 'ruou-can', date: '02/12/2026', title: 'Hàng ché gốm cổ ủ men tự nhiên', desc: 'Ủ từ 20–30 ngày trở lên với cơm nếp nguội và vỏ trấu sạch.', img: 'public/images/u-che-ruou-can-co.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-038', cat: 'ruou-can', date: '02/12/2026', title: 'Cắm cần trúc khai ché mời khách quý', desc: 'Nghi thức đong cang nước suối trong và trao cần bình đẳng.', img: 'public/images/khai-che-cam-can-truc.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-039', cat: 'ruou-can', date: '02/12/2026', title: 'Quây quần bên ché rượu cần trong nhà dài', desc: 'Không gian sum họp gắn kết tình làng nghĩa xóm S\'tiêng.', img: 'public/images/quay-quan-ben-che-ruou-can.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-040', cat: 'ruou-can', date: '02/12/2026', title: 'Chứng nhận Di sản Quốc gia Rượu cần', desc: 'Ghi danh Di sản văn hóa phi vật thể quốc gia năm 2019.', img: 'public/images/chung-nhan-ruou-can.jpg', author: 'Dương Hoàng Trà My' },

    { code: 'SBB-BT-041', cat: 'cong-chieng', date: '01/12/2026', title: 'Đội nghệ nhân diễn tấu bộ 6 chiêng bằng', desc: 'Đội hình vòng tròn khoác thổ cẩm trình diễn chiêng ching S\'tiêng.', img: 'public/images/cong-chieng.jpg', author: 'Dương Hoàng Trà My' },
    { code: 'SBB-BT-042', cat: 'cong-chieng', date: '01/12/2026', title: 'Dàn chiêng đồng bậc thang truyền thống', desc: 'Sáu chiếc chiêng từ Chiêng Mẹ đến Chiêng Út chỉnh âm chuẩn xác.', img: 'public/images/dan-chieng-truyen-thong.jpg', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-BT-043', cat: 'cong-chieng', date: '01/12/2026', title: 'Kỹ thuật hãm âm bằng lòng bàn tay trái', desc: 'Nghệ nhân điều tiết độ ngân rung và ngắt tiếng đầy biến hóa.', img: 'public/images/nghe-nhan-danh-chieng.jpg', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-BT-044', cat: 'cong-chieng', date: '01/12/2026', title: 'Đội chiêng S\'tiêng Bù Lơ trình diễn', desc: 'Hòa tấu nhịp chiêng rộn ràng trong ngày hội đại đoàn kết.', img: 'public/images/doi-chieng-bu-lo-trinh-dien.jpg', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-BT-045', cat: 'cong-chieng', date: '01/12/2026', title: 'Hòa âm khèn bầu & nhạc cụ dân gian', desc: 'Kết hợp chiêng đồng cùng khèn bầu, trống trong không gian lễ hội.', img: 'public/images/nhac-cu-khen-bau.jpg', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-BT-046', cat: 'cong-chieng', date: '01/12/2026', title: 'Dàn đàn đá cổ Sóc Bom Bo', desc: 'Thanh âm nguyên sơ của đá núi hòa quyện cùng cồng chiêng.', img: 'public/images/dan-da-soc-bom-bo.jpg', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-BT-047', cat: 'cong-chieng', date: '01/12/2026', title: 'Đêm lửa trại hội Sóc Bom Bo', desc: 'Ngọn lửa thiêng bùng sáng giữa vòng xoang và tiếng chiêng ngân vang.', img: 'public/images/dot-lua-trai-hoi.jpg', author: 'Đinh Tiến Đạt' },

    // Field-survey videos in the Mini Museum
    { code: 'SBB-VD-001', cat: 'cong-chieng', date: '01/12/2026', title: 'Video: Đội chiêng vòng tròn Sóc Bom Bo', desc: 'Ghi hình thực tế nghệ nhân S\'tiêng hòa tấu bộ chiêng bằng ngoài sân hội.', img: 'public/images/poster-cong-chieng.jpg', video: 'public/videos/cong-chieng-thuc-te.mp4', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-VD-002', cat: 'nha-dai', date: '05/12/2026', title: 'Video: Bên trong nội thất nhà dài trệt', desc: 'Khám phá giàn gác bếp, sạp nan tre và ché cổ trong nhà dài S\'tiêng.', img: 'public/images/poster-nha-dai.jpg', video: 'public/videos/noi-that-nha-dai.mp4', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-VD-003', cat: 'gia-gao', date: '06/12/2026', title: 'Video: Cối giã gạo dài nhiều lỗ cối', desc: 'Hiện vật cối gỗ nguyên khối nhiều người cùng giã gạo nuôi quân.', img: 'public/images/poster-coi-gia-gao.jpg', video: 'public/videos/coi-gia-gao-dai.mp4', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-VD-004', cat: 'gia-gao', date: '06/12/2026', title: 'Video: Trải nghiệm giã gạo chày đôi', desc: 'Không khí giao lưu giã gạo nhịp chày truyền thống ngoài sân sóc.', img: 'public/images/poster-trai-nghiem-gia-gao.jpg', video: 'public/videos/trai-nghiem-gia-gao.mp4', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-VD-005', cat: 'dan-gui', date: '03/12/2026', title: 'Video: Gùi mây và vách nứa nhà dài', desc: 'Cận cảnh cuộn dây mây phơi gác bếp và chiếc gùi nan lồ ô.', img: 'public/images/poster-dan-gui.jpg', video: 'public/videos/gui-va-day-may.mp4', author: 'Đinh Tiến Đạt' },
    { code: 'SBB-VD-006', cat: 'det-tho-cam', date: '04/12/2026', title: 'Video: Sắc màu thổ cẩm Sóc Bom Bo', desc: 'Các sản phẩm dệt khung cửi lưng trưng bày tại ngày hội di sản.', img: 'public/images/poster-tho-cam.jpg', video: 'public/videos/san-pham-tho-cam.mp4', author: 'Đinh Tiến Đạt' }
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
      if (!file) return reject(new Error('Chưa chọn tệp ảnh.'));
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxPrev = 900;
          let pw = img.naturalWidth || img.width;
          let ph = img.naturalHeight || img.height;
          if (pw > maxPrev || ph > maxPrev) {
            const sc = maxPrev / Math.max(pw, ph);
            pw = Math.round(pw * sc);
            ph = Math.round(ph * sc);
          }
          const c = document.createElement('canvas');
          c.width = pw;
          c.height = ph;
          c.getContext('2d').drawImage(img, 0, 0, pw, ph);
          const origDataUrl = c.toDataURL('image/jpeg', 0.8);
          URL.revokeObjectURL(objectUrl);
          resolve({ img, origDataUrl });
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Không đọc được định dạng ảnh này trên điện thoại (nếu là ảnh HEIC iPhone, hãy chọn ảnh JPG/PNG hoặc chụp trực tiếp).'));
      };
      img.src = objectUrl;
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
    const maxDim = 960;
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

    // 1. Preserve natural exposure; apply only mild contrast lift if image is genuinely hazy
    const stretched = new Uint8ClampedArray(sData.length);
    if (metrics.stdDev < 30) {
      const cFactor = 1.08;
      for (let i = 0; i < sData.length; i += 4) {
        for (let c = 0; c < 3; c++) {
          const v = 128 + (sData[i + c] - 128) * cFactor;
          stretched[i + c] = v < 0 ? 0 : v > 255 ? 255 : v;
        }
        stretched[i + 3] = 255;
      }
    } else {
      stretched.set(sData);
    }

    // 2. Crisp 3x3 Unsharp-mask sharpening kernel without blowing out highlights
    const out = ctx.createImageData(w, h);
    const oData = out.data;
    const amount = 0.42;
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
    const enhancedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
    return { enhancedDataUrl, width: w, height: h, metrics };
  }

  function smartLocalTitle(cat, userHint) {
    const clean = (userHint || '').trim();
    if (clean) return clean.length > 56 ? `${clean.slice(0, 53)}...` : clean;
    const titles = {
      'gia-gao': 'Giã gạo chày tay ở Sóc Bom Bo',
      'nha-dai': "Nếp nhà dài trệt người S'tiêng",
      'det-tho-cam': "Khung cửi dệt thổ cẩm S'tiêng",
      'dan-gui': "Chiếc gùi đan nan lồ ô S'tiêng",
      'ruou-can': "Ché rượu cần Đ'rắp S'lung",
      'cong-chieng': 'Diễn tấu cồng chiêng Sóc Bom Bo',
      'cong-dong': 'Nếp sống văn hóa ở Sóc Bom Bo'
    };
    return titles[cat] || titles['cong-dong'];
  }

  function smartLocalDescription(cat, userHint, metrics) {
    const clean = (userHint || '').trim();
    const variants = {
      'gia-gao': [
        "Nhịp chày đôi – chày tư vang lên bên chiếc cối gỗ đẽo tay, gợi lại ký ức bà con S'tiêng giã gạo nuôi quân năm xưa.",
        'Bà con quây quần bên cối gỗ Tơ-pal giã từng mẻ gạo nếp rẫy, giữ trọn nhịp sống gắn bó của buôn sóc Bom Bo.',
        "Những chiếc chày gỗ thon eo và hạt gạo nếp mới giã tái hiện nét sinh hoạt quen thuộc dưới mái nhà dài S'tiêng."
      ],
      'nha-dai': [
        'Ngôi nhà dài dựng nền đất trệt không chân sàn, mái tranh buông sát đất để che chắn gió sương vùng đồi Sóc Bom Bo.',
        'Bên trong nếp nhà dài còn nguyên bếp lửa ấm, sạp nan tre và giàn gác bếp hong lúa nếp qua nhiều mùa rẫy.',
        "Kiến trúc nhà dài mộc mạc kết bằng tre lồ ô và dây mây rừng, nơi nhiều thế hệ gia đình S'tiêng quây quần chung sống."
      ],
      'det-tho-cam': [
        "Người phụ nữ S'tiêng ngồi bên khung cửi buộc lưng, tỉ mỉ gảy từng sợi chỉ dệt nên hoa văn thổ cẩm truyền thống.",
        "Đôi tay khéo léo xếp từng đường chỉ đỏ, đen và xanh trên mặt vải, lưu giữ họa tiết kỷ hà quen thuộc của đồng bào S'tiêng.",
        "Từng sợi bông rẫy được căng đều qua thanh gỗ trên khung dệt tay, tạo nên tấm váy K'Nát và khố T'Roanh bền đẹp qua năm tháng."
      ],
      'dan-gui': [
        'Từng thanh nan lồ ô tươi được vót mỏng đều tay rồi đan cài khéo léo từ phần đế gỗ vuông vắn vững chãi.',
        "Chiếc gùi thân thuộc gắn liền với mỗi chuyến lên nương rẫy hái măng, cõng lúa của bà con người S'tiêng ở Bom Bo.",
        'Sau khi đan xong, chiếc gùi được gác trên bếp lửa hong khói cho nan ngả màu vàng sẫm, bền chắc và không bị mối mọt.'
      ],
      'ruou-can': [
        'Những ché đất nung cổ đặt trang trọng bên vách nhà dài, ủ cơm nếp cùng men lá rừng suốt nhiều tuần trước ngày khai ché.',
        'Mỗi khi buôn sóc có việc vui hay đón khách quý, bà con lại cắm cần trúc quanh ché rượu cần cùng trò chuyện thâu đêm.',
        "Hương men lá rừng Tôm cray năng hòa quyện trong từng ché rượu Đ'rắp S'lung, giữ trọn nét hiếu khách chân tình của người S'tiêng."
      ],
      'cong-chieng': [
        "Đội nghệ nhân S'tiêng trong trang phục thổ cẩm trình diễn bộ sáu chiếc chiêng đồng, hòa nhịp cùng tiếng bước chân quanh sân hội.",
        'Âm thanh trầm ấm của chiêng mẹ hòa với tiếng chiêng út ngân vang, khi thả tự do, khi dùng lòng bàn tay trái hãm âm gọn ghẽ.',
        'Tiếng cồng chiêng cất lên trong những ngày lễ hội truyền thống như lời nhắc nhớ cội nguồn giữa đại ngàn Sóc Bom Bo.'
      ],
      'cong-dong': [
        "Bức ảnh ghi lại một khoảnh khắc sinh hoạt văn hóa chân thực của đồng bào S'tiêng tại Sóc Bom Bo do cộng đồng gửi về lưu giữ.",
        'Tư liệu mộc mạc góp thêm góc nhìn gần gũi về đời sống, con người và nét đẹp truyền thống nơi vùng đất đỏ Bom Bo.',
        "Hình ảnh được thành viên ghi nhận từ thực tế, góp phần làm phong phú thêm kho tư liệu di sản văn hóa S'tiêng."
      ]
    };
    const pool = variants[cat] || variants['cong-dong'];
    const idx = Math.abs(Math.round((metrics.meanLum || 0) + (metrics.sharpness || 0))) % pool.length;
    const base = pool[idx];
    return clean ? `${clean.replace(/[.\s]+$/, '')}. ${base}` : base;
  }

  async function callGeminiVisionFilter(apiKey, enhancedDataUrl, cat, userHint) {
    const base64 = enhancedDataUrl.split(',')[1];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt =
      `Bạn là người phụ trách viết chú thích trưng bày tại Bảo tàng Văn hóa Dân tộc S'tiêng Sóc Bom Bo. ` +
      `Hãy kiểm tra bức ảnh này xem có hợp lệ để trưng bày không (từ chối ảnh đen trắng toàn phần, ảnh spam, ảnh phản cảm, bạo lực hoặc hoàn toàn không liên quan đến văn hóa/đời sống/thiên nhiên Việt Nam). ` +
      `Viết tiêu đề và đoạn mô tả thật tự nhiên, chân thực như người thật ghi chú cho khách tham quan bảo tàng: tả đúng người, vật dụng hoặc cảnh thấy trong ảnh; tránh sáo rỗng, tránh ngoặc đơn chú thích máy móc và dùng chuẩn chữ S'tiêng. ` +
      `Chủ đề người gửi chọn: "${CAT_LABELS[cat] || cat}". Ghi chú người gửi: "${userHint || 'Không có'}". ` +
      `Trả về JSON thuần (không markdown) theo đúng mẫu: {"approved": true/false, "reason": "lý do ngắn gọn", "title": "Tiêu đề tự nhiên dưới 10 chữ", "description": "Mô tả súc tích tự nhiên dưới 35 chữ bằng tiếng Việt"}.`;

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
  // SERVER DATABASE SYNC & PUBLIC MUSEUM API (window.BOMBO_MUSEUM)
  // =========================================================================
  const ADMIN_SS_KEY = 'stieng_bombo_admin_auth';
  const _server = {
    checked: false,
    connected: false,
    dbMode: 'local',
    geminiConfigured: false,
    aiAutoApprove: false,
    pendingCount: 0,
    approvedContributions: [],
    myContributions: [],
    reviews: null
  };

  async function apiJson(url, options = {}) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), options.timeoutMs || 22000) : null;
    try {
      const res = await fetch(url, {
        ...options,
        signal: ctrl ? ctrl.signal : undefined,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        }
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        if (res.status >= 500) {
          throw new Error(`Máy chủ gặp lỗi (HTTP ${res.status}). Vui lòng thử lại hoặc báo quản trị viên.`);
        }
        throw new Error('NO_BACKEND');
      }
      const data = await res.json();
      if (!res.ok && data && data.error) {
        return { _httpError: true, status: res.status, ...data };
      }
      return data;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const Museum = {
    CAT_LABELS,
    CAT_META,

    getState() {
      return loadStore();
    },

    getServerStatus() {
      const st = loadStore();
      return {
        checked: _server.checked,
        connected: _server.connected,
        dbMode: _server.dbMode,
        geminiConfigured: _server.geminiConfigured,
        aiAutoApprove: _server.connected ? _server.aiAutoApprove : Boolean(st.aiAutoApprove),
        pendingCount: _server.pendingCount
      };
    },

    async syncFromServer() {
      const user = this.getCurrentUser();
      const contact = user ? user.contact : '';
      try {
        const q = contact ? `?contact=${encodeURIComponent(contact)}` : '';
        const data = await apiJson(`/api/museum/bootstrap${q}`, { method: 'GET' });
        if (data && data.ok) {
          _server.checked = true;
          _server.connected = true;
          _server.dbMode = data.dbMode || 'sqlite';
          _server.geminiConfigured = Boolean(data.geminiConfigured);
          _server.aiAutoApprove = Boolean(data.aiAutoApprove);
          _server.pendingCount = Number(data.pendingCount || 0);
          _server.approvedContributions = Array.isArray(data.approvedContributions) ? data.approvedContributions : [];
          _server.myContributions = Array.isArray(data.myContributions) ? data.myContributions : [];
          _server.reviews = Array.isArray(data.reviews) ? data.reviews : null;
          return true;
        }
      } catch (_) {
        _server.checked = true;
        _server.connected = false;
        _server.dbMode = 'local';
      }
      return false;
    },

    getCurrentUser() {
      return loadStore().currentUser;
    },

    async loginOrRegister(displayName, contact) {
      const name = (displayName || '').trim();
      const idKey = (contact || '').trim().toLowerCase();
      if (!name || !idKey) {
        return { ok: false, error: 'Vui lòng nhập đầy đủ Tên hiển thị và Email / SĐT!' };
      }

      let serverUser = null;
      try {
        const res = await apiJson('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ name, contact: idKey })
        });
        if (res && res._httpError) return { ok: false, error: res.error };
        if (res && res.ok && res.user) serverUser = res.user;
      } catch (_) {}

      const st = loadStore();
      let acc = st.accounts.find((a) => a.contact === idKey);
      if (!acc) {
        acc = serverUser || {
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
      if (serverUser) await this.syncFromServer();
      return { ok: true, user: acc };
    },

    logout() {
      const st = loadStore();
      st.currentUser = null;
      saveStore(st);
      _server.myContributions = [];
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

      const st = loadStore();

      // Send unmodified natural origDataUrl to Server so Pillow performs a single clean sharpening pass
      if (_server.connected || location.protocol.startsWith('http')) {
        try {
          const sres = await apiJson('/api/ai/screen', {
            method: 'POST',
            body: JSON.stringify({
              imageDataUrl: origDataUrl,
              cat,
              hint: userHint,
              geminiKey: st.geminiKey || ''
            })
          });
          if (sres && sres.ok) {
            _server.connected = true;
            if (!sres.approved) {
              return { approved: false, reason: sres.reason || 'Ảnh chưa đạt bộ lọc.' };
            }
            return {
              approved: true,
              origDataUrl,
              enhancedDataUrl: sres.enhancedDataUrl || origDataUrl,
              width: sres.width || natW,
              height: sres.height || natH,
              title: sres.title,
              description: sres.description,
              aiEngine: sres.aiEngine,
              aiReason: sres.aiReason || '',
              metrics: sres.metrics
            };
          }
        } catch (_) {
          // Fallback to client pipeline if transient error
        }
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
      if (metrics.sharpness < 2.2) {
        return {
          approved: false,
          reason: 'Ảnh quá mờ nhòe — vui lòng chọn ảnh rõ nét hơn để đưa vào Bảo tàng thu nhỏ.'
        };
      }

      let title = smartLocalTitle(cat, userHint);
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
        aiReason: '',
        metrics
      };
    },

    async publishContribution({ cat, title, desc, enhancedDataUrl, aiEngine, aiReason }) {
      const st = loadStore();
      if (!st.currentUser) return { ok: false, error: 'Bạn cần đăng nhập để đóng góp ảnh!' };

      if (_server.connected || location.protocol.startsWith('http')) {
        try {
          const res = await apiJson('/api/contributions', {
            method: 'POST',
            body: JSON.stringify({
              author: st.currentUser.name,
              contact: st.currentUser.contact,
              cat: cat || 'cong-dong',
              title,
              desc,
              enhancedDataUrl,
              aiEngine: aiEngine || 'Bộ lọc server',
              aiReason: aiReason || ''
            })
          });
          if (res && res.ok && res.item) {
            _server.connected = true;
            await this.syncFromServer();
            return {
              ok: true,
              item: res.item,
              autoApproved: Boolean(res.autoApproved || res.item.status === 'approved'),
              pendingModeration: res.item.status === 'pending'
            };
          }
          if (res && res.error) {
            return { ok: false, error: res.error };
          }
        } catch (err) {
          if (err && err.message !== 'NO_BACKEND') {
            return { ok: false, error: err.message || 'Lỗi kết nối cơ sở dữ liệu.' };
          }
        }
      }

      const now = new Date();
      const num = 1 + st.contributions.length;
      const code = `SBB-CD-${String(num).padStart(3, '0')}`;
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const auto = Boolean(st.aiAutoApprove);
      const item = {
        code,
        cat: cat || 'cong-dong',
        title,
        desc,
        img: enhancedDataUrl,
        author: st.currentUser.name,
        authorContact: st.currentUser.contact,
        status: auto ? 'approved' : 'pending',
        date: now.toLocaleDateString('vi-VN'),
        time: timeStr,
        createdAt: now.getTime(),
        reviewedBy: auto ? 'AI Tự Duyệt' : '',
        reviewedAt: auto ? `${now.toLocaleDateString('vi-VN')} ${timeStr}` : '',
        aiEngine: aiEngine || 'AI Lọc & Làm Rõ Cục Bộ',
        isCommunity: true,
        aiEnhanced: true
      };
      st.contributions.unshift(item);
      saveStore(st);
      return { ok: true, item, autoApproved: auto, pendingModeration: !auto };
    },

    getAllExhibits() {
      if (_server.connected) {
        return [..._server.approvedContributions, ...BASE_EXHIBITS];
      }
      const st = loadStore();
      const approvedLocal = st.contributions.filter((x) => !x.status || x.status === 'approved');
      return [...approvedLocal, ...BASE_EXHIBITS];
    },

    getCollections() {
      const all = this.getAllExhibits();
      return CAT_META.map((meta) => {
        const items = all.filter((x) =>
          meta.id === 'cong-dong' ? Boolean(x.isCommunity) : x.cat === meta.id
        );
        const photos = items.filter((x) => !x.video);
        const videos = items.filter((x) => Boolean(x.video));
        const authors = Array.from(new Set(items.map((x) => x.author).filter(Boolean)));
        return {
          ...meta,
          items,
          photos,
          videos,
          coverImg: (photos[0] || items[0] || {}).img || '',
          previewImgs: photos.slice(0, 4),
          authors
        };
      });
    },

    getContributionHistory() {
      const st = loadStore();
      let communitySource = [];
      if (_server.connected) {
        const byCode = new Map();
        _server.myContributions.forEach((x) => byCode.set(x.code, x));
        _server.approvedContributions.forEach((x) => {
          if (!byCode.has(x.code)) byCode.set(x.code, x);
        });
        communitySource = Array.from(byCode.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      } else {
        communitySource = st.contributions;
      }

      const communityLogs = communitySource.map((x) => ({
        code: x.code,
        cat: x.cat,
        title: x.title,
        img: x.img,
        author: x.author,
        status: x.status || 'approved',
        date: x.date || 'Hôm nay',
        time: x.time || '',
        note: x.aiEngine || 'Đã qua AI lọc & làm nét',
        isCommunity: true
      }));
      const curatedLogs = BASE_EXHIBITS.map((x) => ({
        code: x.code,
        cat: x.cat,
        title: x.title,
        img: x.img,
        author: x.author,
        status: 'approved',
        date: x.date || '05/12/2026',
        time: '',
        note: x.video ? 'Thước phim khảo sát gốc' : 'Ảnh tư liệu bảo tàng gốc',
        isCommunity: false,
        hasVideo: Boolean(x.video)
      }));
      return [...communityLogs, ...curatedLogs];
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
      if (_server.connected && Array.isArray(_server.reviews)) {
        return _server.reviews;
      }
      return loadStore().reviews;
    },

    async addReview(name, stars, comment) {
      const cleanName = (name || '').trim();
      const s = Math.max(1, Math.min(5, Number(stars) || 5));
      const cleanComment = (comment || '').trim();
      if (!cleanName) return { ok: false, error: 'Vui lòng nhập tên của bạn!' };

      if (_server.connected || location.protocol.startsWith('http')) {
        try {
          const res = await apiJson('/api/reviews', {
            method: 'POST',
            body: JSON.stringify({ name: cleanName, stars: s, comment: cleanComment })
          });
          if (res && res.ok && res.review) {
            _server.connected = true;
            await this.syncFromServer();
            return { ok: true, review: res.review };
          }
          return { ok: false, error: (res && res.error) || 'Không thể lưu đánh giá.' };
        } catch (err) {
          if (err && err.message !== 'NO_BACKEND') {
            return { ok: false, error: err.message || 'Lỗi kết nối cơ sở dữ liệu.' };
          }
        }
      }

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
    },

    // =========================================================================
    // ADMIN MODERATION HELPERS (#quan-tri)
    // =========================================================================
    getAdminSession() {
      try {
        return JSON.parse(sessionStorage.getItem(ADMIN_SS_KEY) || 'null');
      } catch (_) {
        return null;
      }
    },

    logoutAdmin() {
      try {
        sessionStorage.removeItem(ADMIN_SS_KEY);
      } catch (_) {}
    },

    async loginAdmin(passcode, adminName) {
      const code = (passcode || '').trim();
      const name = (adminName || '').trim() || 'Quản trị viên Bảo tàng';
      if (!code) return { ok: false, error: 'Vui lòng nhập mã truy cập nội bộ!' };

      if (_server.connected || location.protocol.startsWith('http')) {
        try {
          const res = await apiJson('/api/admin/login', {
            method: 'POST',
            body: JSON.stringify({ passcode: code, adminName: name })
          });
          if (!res || !res.ok) {
            return { ok: false, error: (res && res.error) || 'Sai mã truy cập nội bộ!' };
          }
          _server.connected = true;
          sessionStorage.setItem(ADMIN_SS_KEY, JSON.stringify({ passcode: code, adminName: res.adminName || name }));
          return { ok: true, adminName: res.adminName || name };
        } catch (err) {
          if (err && err.message !== 'NO_BACKEND') {
            return { ok: false, error: err.message || 'Không thể xác thực máy chủ.' };
          }
        }
      }

      if (code !== 'stiengbombo2026') {
        return { ok: false, error: 'Sai mã truy cập nội bộ (local: stiengbombo2026)!' };
      }
      sessionStorage.setItem(ADMIN_SS_KEY, JSON.stringify({ passcode: code, adminName: name }));
      return { ok: true, adminName: name };
    },

    async getAdminQueue() {
      const sess = this.getAdminSession();
      if (!sess) return { ok: false, error: 'Chưa đăng nhập khu vực nội bộ.' };

      if (_server.connected || location.protocol.startsWith('http')) {
        try {
          const res = await apiJson('/api/admin/queue', {
            method: 'GET',
            headers: { 'X-Admin-Key': sess.passcode }
          });
          if (res && res._httpError) {
            this.logoutAdmin();
            return { ok: false, error: res.error || 'Phiên quản trị hết hạn.' };
          }
          _server.connected = true;
          return res;
        } catch (err) {
          if (err && err.message !== 'NO_BACKEND') {
            return { ok: false, error: err.message };
          }
        }
      }

      const st = loadStore();
      return {
        ok: true,
        aiAutoApprove: Boolean(st.aiAutoApprove),
        pending: st.contributions.filter((x) => x.status === 'pending'),
        reviewed: st.contributions.filter((x) => x.status === 'approved' || x.status === 'rejected')
      };
    },

    async setAiAutoApprove(enabled) {
      const sess = this.getAdminSession();
      if (!sess) return { ok: false, error: 'Chưa đăng nhập khu vực nội bộ.' };
      const flag = Boolean(enabled);

      if (_server.connected || location.protocol.startsWith('http')) {
        try {
          const res = await apiJson('/api/admin/settings', {
            method: 'POST',
            headers: { 'X-Admin-Key': sess.passcode },
            body: JSON.stringify({ aiAutoApprove: flag })
          });
          if (res && res.ok) {
            _server.connected = true;
            _server.aiAutoApprove = Boolean(res.aiAutoApprove);
          }
          return res;
        } catch (err) {
          if (err && err.message !== 'NO_BACKEND') {
            return { ok: false, error: err.message };
          }
        }
      }

      const st = loadStore();
      st.aiAutoApprove = flag;
      saveStore(st);
      return { ok: true, aiAutoApprove: flag };
    },

    async submitAdminDecision({ code, action, cat, title, desc }) {
      const sess = this.getAdminSession();
      if (!sess) return { ok: false, error: 'Chưa đăng nhập khu vực nội bộ.' };

      if (_server.connected || location.protocol.startsWith('http')) {
        try {
          const res = await apiJson('/api/admin/decision', {
            method: 'POST',
            headers: { 'X-Admin-Key': sess.passcode },
            body: JSON.stringify({
              code,
              action,
              cat,
              title,
              desc,
              adminName: sess.adminName
            })
          });
          if (res && res.ok) {
            _server.connected = true;
            await this.syncFromServer();
          }
          return res;
        } catch (err) {
          if (err && err.message !== 'NO_BACKEND') {
            return { ok: false, error: err.message };
          }
        }
      }

      const st = loadStore();
      const target = st.contributions.find((x) => x.code === code);
      if (!target) return { ok: false, error: 'Không tìm thấy ảnh trong bộ nhớ tạm.' };
      target.status = action === 'approve' ? 'approved' : 'rejected';
      if (cat) target.cat = cat;
      if (title) target.title = title;
      if (desc) target.desc = desc;
      target.reviewedBy = sess.adminName;
      target.reviewedAt = new Date().toLocaleString('vi-VN');
      saveStore(st);
      return { ok: true, item: target };
    }
  };

  window.BOMBO_MUSEUM = Museum;
})();

