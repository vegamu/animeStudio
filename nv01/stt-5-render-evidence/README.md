# NV01 — Báo cáo render thử scene ngắn (STT 5)

Ngày: 2026-12-19 23:49–23:52 Asia/Saigon
Repo: vegamu/animeStudio, commit a0548fe (master, checkout sạch, không sửa code)
Scene: `examples/scenes/hello.scene.json` (1920×1080, 60 fps, 14,8 s, có audio l1–l3 + lipsync)

Thư mục bằng chứng này gồm:
- `README.md` — báo cáo này
- `hello-2.5-6.5s.mp4` — video render đoạn 2,5–6,5 s
- `hello-frame-3.5s.png` — frame tại 3,5 s

## Lệnh đã chạy

```bash
pnpm exec tsx packages/cli/src/bin.ts validate examples/scenes/hello.scene.json
# ✓ examples/scenes/hello.scene.json

pnpm exec tsx packages/cli/src/bin.ts video examples/scenes/hello.scene.json \
  -o hello-2.5-6.5s.mp4 --from 2.5 --to 6.5 --fps 30 --width 1280 --height 720
# wrote hello-2.5-6.5s.mp4 — mp4, 120 frames, 1280×720 @ 30 fps, 4.00 s, with audio (58.2 s, 485 ms/frame)

pnpm exec tsx packages/cli/src/bin.ts render examples/scenes/hello.scene.json \
  --time 3.5 -o hello-frame-3.5s.png --width 1280
```

(pnpm 9.8.0, dependencies đã cài bằng `pnpm install --frozen-lockfile`.)

## Kiểm tra file đầu ra (ffprobe/ffmpeg)

- Video: H.264, 1280×720, 30 fps, 4,000 s, 318.006 byte, bitrate tổng 636.012 bit/s.
- Audio: AAC, 48 kHz, 2 kênh, 4,000 s; volumedetect mean −21,6 dB, max −5,8 dB → có tiếng thoại, không im lặng.
- Frame PNG tại 3,5 s: 1280×720 RGBA, 64.163 byte; kiểm tra bằng mắt thấy đủ 2 nhân vật, bóng, nền trời/đồi/cây, không lỗi vẽ.
- SHA-256 video: `1f4ec36582baa524da5a291fa1285dc6b832b5a22342df1bf17919a1868581c0`
- SHA-256 frame: `8f6216b621ac33c7ede18078f2539f30f1d5b6c982f2cb6e00333afa759b9579`

## Kết luận

Pipeline CLI render video + audio mix + render frame hoạt động đúng trên scene mẫu ở commit a0548fe. Không thay đổi code; thư mục bằng chứng này nằm trên branch `nv01/5-render-evidence` để QA/Trưởng phòng và các agent khác đánh giá.
