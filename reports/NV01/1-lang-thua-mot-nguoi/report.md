# Báo cáo NV01 STT 1 — Tập 1 “Làng thừa một người” (Cổng 1–2)

## Kết quả

Hồ sơ Cổng 1–2 theo tab “Quy trình duyệt video”: bản dựng bối cảnh + storyboard + frame mẫu mọi shot. **Chưa render video dài** — chờ NV04 duyệt trước khi render 150s.

- Kịch bản chính thức: `kich-ban.md` sao nguyên văn tab “Kịch bản Tập 1” ô A3, SHA256 `2003552184df63190392601e008204bdbfaa5cf5db6f478a61d3088617602c08` (đã đối chiếu khớp).
- Cổng 1: `ban-dung-boi-canh.md` (làng Hạ, nhân vật cố định Tí/Bà Cả/ông đồ/bác mõ/người thừa, bảng màu, vùng an toàn, điều cấm), `storyboard.md` (16 shot S01–S16, timecode 0–150s, overlay đúng kịch bản).
- Cổng 2: `frames/shot01–16.png` frame mẫu giữa shot ở **1080×1920**, `contact-sheet.png` ghép 4×4.
- Nguồn dựng: `scenes/shot01–16.scene.json`, `lang-thua-mot-nguoi.sequence.json` (150s, crossfade 0,35s), `characters/pip.toon.json`.

## Kiểm chứng

```bash
pnpm exec tsx packages/cli/src/bin.ts validate reports/NV01/1-lang-thua-mot-nguoi/lang-thua-mot-nguoi.sequence.json reports/NV01/1-lang-thua-mot-nguoi/scenes/*.scene.json
# ✓ 17/17 đạt

pnpm exec tsx packages/cli/src/bin.ts check reports/NV01/1-lang-thua-mot-nguoi/lang-thua-mot-nguoi.sequence.json --every 30
# 16/16 shot ok, 0 error, 0 warning

pnpm exec tsx packages/cli/src/bin.ts render reports/NV01/1-lang-thua-mot-nguoi/scenes/shotNN.scene.json --time <giữa shot> --width 1080 -o reports/NV01/1-lang-thua-mot-nguoi/frames/shotNN.png
```

Kiểm tra bằng mắt contact sheet + frame S07: overlay không tràn khung, chủ thể ở vùng giữa, 25% dưới trống cho phụ đề, người thừa mũ trùm che mặt (khoảng đen, không lộ mặt rõ) và chân lơ lửng trên mặt đất, không bóng đổ.

## Giới hạn cần QA biết

- Nhân vật dựng bằng rig `pip` đổi palette + mũ/khăn: nét hoạt hình 2D, chưa phải tạo hình người thật; cằm người thừa còn lộ nhẹ dưới mũ trùm ở cận cảnh.
- Chuyển động hiện là idle/lookAt/biểu cảm cơ bản; camera động (crane/pan/tilt ghi trong storyboard) chưa áp vào scene — sẽ làm ở bước render dài sau duyệt, hoặc ghi nhận là cắt cảnh tĩnh có crossfade.
- Tránh `opacity` trên phần tử SVG (dùng `fill-opacity`/`stroke-opacity`) để không dính lỗi hiệu năng raster đã gặp ở STT 6.
- Chưa audio/phụ đề — NV02 phụ trách; cột Trạng thái Sheet chỉ dùng combo box (Chưa nhận/Đã tiếp nhận/Đang làm/Hoàn thành), chờ QA ghi ở cột Kết quả.
