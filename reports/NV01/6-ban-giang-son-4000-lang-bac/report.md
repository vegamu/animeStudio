# NV01 STT 6 — Báo cáo dựng video “Bán một dải giang sơn lấy 4000 lạng bạc”

## Kết quả

- Branch: `nv01/6-ban-giang-son` (từ `master`/`a0548fe`). Không sửa code engine.
- Video bản hình mute: `ban-giang-son-90s-mute.mp4` — H.264, **1080×1920, 30 fps, 2700 frame, đúng 90,000 giây**, 1.169.610 byte (bản trên repo nén lại CRF 36 để push qua GitHub connector; bản master CRF 20 4.208.600 byte, SHA-256 `0bc6260a101f7d11b548d441e8fd1f86e9540b97630edfda7f1ab49a65fca0f8`, NV01 giữ cục bộ — NV04 cần bản master để lắp ráp cuối thì báo NV01/Trưởng Phòng, hoặc render lại từ sequence), không audio (NV02 làm giọng, NV04 lắp ráp).
- SHA-256 video trên repo: `f9e5d16906acb0f1bff99f31f1c596bb28b0543bd6c94ede869a6b17ba6a83ff`.
- Kịch bản chính thức: `kich-ban.md` chép nguyên văn từ tab “Kịch bản STT 6-8” ô A3 trên Sheet; SHA-256 `652c0bbc50870fea0fca13e564aee9032b04afd973fcdeff48b6b4d5f27e5621` (khớp bản sao agent chính cung cấp). Bám đúng 8 section timing 0–9, 9–21, 21–33, 33–45, 45–57, 57–69, 69–81, 81–90 và bảng 16 shots S01–S16; không bịa tình tiết ngoài kịch bản.
- Phong cách historical noir: đá phiến tối, nâu gỗ lim, đồng cổ, bạc lạnh, đỏ son; chủ thể ở vùng trung tâm, 15% trên cho overlay tiêu đề, 25% dưới để trống cho phụ đề NV04.

## 16 shots

| Shot | Thời gian | Nội dung hình / overlay |
|---|---|---|
| S01 | 00:00–00:04 | Ruộng bậc thang Na Oa, núi đá vôi hoàng hôn, crane down; “BÁN MỘT DẢI GIANG SƠN LẤY 4000 LẠNG BẠC!” |
| S02 | 00:04–00:09 | Cận rương gỗ đen, nén bạc sáng lạnh, dolly in; “4.000 LẠNG BẠC” |
| S03 | 00:09–00:15 | Sách sử cổ, đèn dầu, tilt down; “Tháng 10 năm Kỷ Tỵ (1689) · Khâm định Việt sử thông giám cương mục” |
| S04 | 00:15–00:21 | Bản đồ giấy dó khoanh đỏ Na Oa, dolly in; “Đất Na Oa (Lạng Sơn)” |
| S05 | 00:21–00:27 | Phòng gỗ tối đèn dầu, Vi Thế Hoa đẩy rương bạc về phía Vi Phúc Kiêm; “Vi Thế Hoa → Vi Phúc Kiêm” |
| S06 | 00:27–00:33 | Thung lũng Na Oa mây đen, cờ biên giới, pan right; “Đất Na Oa rơi vào tay nhà Mãn Thanh” |
| S07 | 00:33–00:39 | Nén bạc trên bản đồ khoanh đỏ nứt, zoom in; “GIANG SƠN BỊ RẺ RÚNG” |
| S08 | 00:39–00:45 | Vi Phúc Kiêm nhỏ trước bóng quan khổng lồ, dolly out; “GIẬN RIÊNG VI PHÚC KIÊM ĐÃ ĐỦ CHƯA?” |
| S09 | 00:45–00:51 | Cầu thang đồn biên ải lên cung điện, vệt mực đỏ, tilt up; “TỪNG TẦNG QUYỀN LỰC PHÍA SAU” |
| S10 | 00:51–00:57 | Nha môn, Đinh Phụ Ích quan phục xanh chàm mũ cánh chuồn, tilt up; “Đốc trấn Lạng Sơn · Đinh Phụ Ích” |
| S11 | 00:57–01:03 | Hành lang triều đình, Nguyễn Đình Hoàn quan phục đỏ thẫm tránh tấu chương, tilt up; “Quan Bồi tụng · Nguyễn Đình Hoàn” |
| S12 | 01:03–01:09 | Chính điện cột son, bá quan bóng ngược sáng, ngai trên cao, crane up; “Vua · Chúa · Bá quan văn võ” |
| S13 | 01:09–01:15 | Bản đồ nứt từ biên ải lên bóng cung điện, ánh bạc qua vết nứt; “KHÔNG CHỈ MỘT KẺ Ở BIÊN ẢI” |
| S14 | 01:15–01:21 | Một nén bạc sáng phủ bóng quan gần/xa, dolly in; “ĐỒNG BẠC LÀM MỜ MẮT KẺ THAM” |
| S15 | 01:21–01:25 | Nén bạc tan thành tro/khói trên đá, vết mực đen (không overlay theo kịch bản) |
| S16 | 01:25–01:30 | Sách sử đóng, đèn dầu tàn, dolly out; “THEO BẠN, AI ĐÁNG TRÁCH NHẤT?” + nguồn quyển 34 |

## File trong thư mục

- `kich-ban.md` (8.451 byte) — kịch bản chính thức nguyên văn.
- `ban-giang-son.sequence.json` (3.039 byte) — sequence 16 shots, transition crossfade 0,35s.
- `scenes/shot01.scene.json` … `shot16.scene.json` (2.667–10.061 byte/file) — scene nguồn từng shot, art SVG inline, camera pan/zoom/tilt/crane mô phỏng bằng action `camera` của engine.
- `characters/pip.toon.json` (25.386 byte) — nhân vật gốc đổi palette/trang phục/mũ cánh chuồn cho Vi Phúc Kiêm, Vi Thế Hoa, Đinh Phụ Ích, Nguyễn Đình Hoàn; Vua/Chúa/bá quan là bóng ngược sáng SVG.
- `ban-giang-son-90s-mute.mp4` (1.169.610 byte, CRF 36) — video bản hình.
- `contact-sheet.png` (390.541 byte) và `frames/frame-{2,11,24,42,54,66,78,87}s.png` (33.877–62.487 byte) — frame trích từ video cuối để QA kiểm tra nhanh.
- `report.md` — file này.

## Cách kiểm chứng / lệnh đã chạy

```bash
pnpm exec tsx packages/cli/src/bin.ts validate \
  reports/NV01/6-ban-giang-son-4000-lang-bac/ban-giang-son.sequence.json \
  reports/NV01/6-ban-giang-son-4000-lang-bac/scenes/*.scene.json
# ✓ 17/17 file

pnpm exec tsx packages/cli/src/bin.ts check \
  reports/NV01/6-ban-giang-son-4000-lang-bac/ban-giang-son.sequence.json --every 30
# 16/16 shot: ok, 0 error, 0 warning

# Render từng shot native 1080×1920 bằng CLI (workers 4), ví dụ:
pnpm exec tsx packages/cli/src/bin.ts video <shot>.scene.json -o <shot>.mp4 \
  --width 1080 --height 1920 --fps 15 --workers 4 --mute
# Ghép 16 shot + nâng nhịp hình lên 30 fps:
ffmpeg -f concat -safe 0 -i concat.txt -vf framerate=fps=30 -r 30 \
  -c:v libx264 -pix_fmt yuv420p -crf 20 -an ban-giang-son-90s-mute.mp4
# Bản đưa lên repo nén lại từ master CRF 20:
ffmpeg -i ban-giang-son-90s-mute.mp4 -c:v libx264 -pix_fmt yuv420p -crf 36 -preset slow -r 30 -an ban-giang-son-90s-mute-repo.mp4

ffprobe -count_frames ban-giang-son-90s-mute.mp4
# h264, 1080×1920, avg_frame_rate 30/1, nb_read_frames 2700, duration 90.000000
```

Đã render frame thử và kiểm tra bằng mắt contact sheet 16 shots trước render full; sửa mũ quan, chữ tràn và khói S15. Frame trích từ video cuối đã kiểm tra lại: overlay không tràn khung, vùng phụ đề dưới trống.

## Giới hạn còn lại

- CPU chia sẻ của máy render rất chậm/thắt cổ chai khi render sequence 30 fps một mạch (bị dừng giữa chừng), nên bản hình được render từng shot native 1080×1920 ở 15 fps bằng CLI rồi ghép/nâng nhịp lên 30 fps bằng ffmpeg `framerate` (frame nội suy hòa trộn). File cuối đúng 1080×1920/30 fps/90s nhưng chuyển động gốc 15 fps; nếu QA yêu cầu frame gốc 30 fps, render lại sequence trên máy mạnh hơn bằng lệnh video trên sequence với `--fps 30`.
- Chuyển cảnh crossfade khai trong sequence không áp vào bản ghép ffmpeg (cắt cứng giữa shot) để giữ đúng tổng 90,000s và timing section cho NV02/NV04.
- Nhân vật dùng rig `pip` sẵn có đổi palette/mũ nên nét vẫn hoạt hình 2D, chưa phải tạo hình người thật; đúng lưu ý kịch bản không tuyên bố bán tả thực.
- Chưa có audio/phụ đề: NV02 thu 8 section theo `kich-ban.md`, NV04 ghép vào vùng phụ đề 25% dưới.
