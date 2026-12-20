# Bản dựng bối cảnh Tập 2 — NV01 STT 4 (Cổng 1)

- Bối cảnh: đình làng Hạ ban đêm (nền dùng lại Tập 1 để nhất quán series),
  sân/cổng đình, chuông đồng treo xà gỗ + dây đứng yên, đèn dầu, sổ làng ướt,
  khăn tang trắng thêu tên “Tí”, dấu chân ướt, bóng người lạ che mặt.
- Nhân vật cố định (palette/rig nối tiếp Tập 1): Tí (áo nâu cam), Bà Cả
  (áo tím sẫm, khăn trắng), ông đồ (áo dài thâm), bác mõ (áo nâu), dân làng.
  Người lạ: bóng đen che mặt, không lộ mặt rõ, không máu me/jumpscare.
- Bảng màu: xanh đá phiến, nâu gỗ, vàng đèn dầu, đồng cổ, trắng sương/khăn tang,
  đỏ son điểm xuyết overlay/dòng chữ cảnh báo. S17–S20 nâng sáng bình minh.
- Vùng an toàn: overlay 15% trên, chủ thể 60% giữa, 25% dưới trống cho phụ đề NV02.

## Ánh xạ tham chiếu bắt buộc (thamchieu.md v1.17.2 + svg-nhan-vat/danh-muc.json)

Đã đọc thamchieu.md đến `AGENT_GUIDE_END` và danh-muc.json (118 clip, 33 đạo cụ,
24 hiệu ứng). Ánh xạ cho bước render dài sau QA Cổng 2:
- Đạo cụ chuông: `chuong-nghi-le` (14-dao-cu-cung-dinh); sổ: `sach-viet-su-giai-thoai`;
  hiệu ứng vòng âm: `vong-am` (16-hieu-ung) cho 3 tiếng chuông.
- Clip diễn: S02 `dong-giat-minh`, S06 `dong-chay-bo`, S10 `dong-bit-tai-giat-minh`,
  S14/S20 bóng lạ `dong-dung-tho-idle`, S16 che miệng từ `dong-che-mieng-cuoi-tham`
  (đổi biểu cảm sợ), còn lại `dong-dung-tho-idle`/`dong-di-bo`.
- Giữ hồ sơ ngoại hình/màu/trang phục nhất quán, z-order, điểm gắn, hướng nhìn,
  tiếp đất groundY và camera theo thamchieu.md; NV04 đối chiếu từng shot.

Giới hạn trung thực v01: frame mẫu Cổng 2 dựng bằng rig engine `pip` nối tiếp
Tập 1 (đã QA Đạt) + đạo cụ vẽ trong scene; chưa nhúng trực tiếp SVG tham chiếu
vào frame. Đề nghị QA Cổng 2 quyết: giữ rig series cho render dài hay thay
nhân vật bằng bộ SVG tham chiếu trước render — NV01 làm theo quyết định đó,
không tự render dài trước duyệt.
