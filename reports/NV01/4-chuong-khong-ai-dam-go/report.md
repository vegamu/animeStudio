# Báo cáo NV01 STT 4 — Tập 2 “Chuông không ai dám gõ” (Cổng 1–2, v01)

## Kết quả
Storyboard + frame mẫu 20 shot nộp chờ QA Cổng 1–2 trước render dài (cột G).
- Kịch bản `kich-ban.md` nguyên văn tab “Kịch bản Tập 2” A3, SHA256
  `cbb4970712f93620f8c60f344c6e53185d3a93d36550a525d727ecb1535c33a3` khớp Sheet.
- `storyboard.md`: 20 shot, 105s, hook 0–3s, shot dài nhất 6s (≤7s), cắt 3–6s.
- `ban-dung-boi-canh.md`: bối cảnh/nhân vật/màu/vùng an toàn + ánh xạ
  thamchieu.md v1.17.2/danh-muc.json (chuong-nghi-le, vong-am, clip diễn từng shot).
- `frames/shot01–20.png` 1080×1920; contact sheet `TAP02-frame-mau-v01.png`
  (1350×1920, lưới 5×4) nộp Drive thư mục cột H.
- Nguồn: `scenes/shot01–20.scene.json`, `chuong-khong-ai-dam-go.sequence.json`
  (cắt cứng), `generate.py`, `characters/pip.toon.json`.

## Kiểm chứng
```bash
python3 reports/NV01/4-chuong-khong-ai-dam-go/generate.py   # shots 20 total 105 max 6
pnpm exec tsx packages/cli/src/bin.ts validate .../chuong-khong-ai-dam-go.sequence.json .../scenes/*.scene.json  # 21/21 ✓
pnpm exec tsx packages/cli/src/bin.ts check .../chuong-khong-ai-dam-go.sequence.json --every 30  # 20/20 ok, 0 error/warning
pnpm exec tsx packages/cli/src/bin.ts render scenes/shotNN.scene.json --time 1.5 --width 1080 -o frames/shotNN.png
```
Kiểm tra bằng mắt contact sheet: overlay đúng từng shot không tràn khung,
chuông/dây yên rõ ở S01/S08/S13, dấu chân ướt S04–S05, đèn tắt S09,
sổ + dòng chữ S11–S12, bóng lạ che mặt S14–S15/S20, chuông nứt S17,
khăn tang S18–S19, 25% dưới trống phụ đề. Tránh `opacity` (fill-opacity)
để không dính lỗi hiệu năng raster OPACITY_PAD.

## Hạn chế / điểm chờ QA
- Frame v01 dùng rig engine nối tiếp Tập 1; SVG tham chiếu đã ánh xạ clip/đạo cụ
  nhưng chưa nhúng trực tiếp — chờ QA quyết giữ rig series hay thay bộ SVG
  tham chiếu trước render dài (xem ban-dung-boi-canh.md).
- Chuyển động frame mẫu là idle; clip diễn theo ánh xạ áp ở render dài.
- Chưa audio/phụ đề (NV02). Giữ Trạng thái “Đang làm” chờ QA, không tự Hoàn thành.
