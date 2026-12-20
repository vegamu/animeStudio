# NV01 STT 7 — Nhúng trực tiếp svg-nhan-vat vào engine

Branch: `nv01/7-nhung-svg-nhan-vat` (từ `master`). Nguồn tham chiếu: Drive `99-TAI-LIEU-CHUNG/svg-nhan-vat` — `thamchieu.md` + `danh-muc.json` assetVersion **1.17.2** (118 clip, 33 đạo cụ, 24 hiệu ứng, 7 profile cổ trang).

## Vấn đề

Frame Tập 2 v02 dùng rig pip + lớp SVG tĩnh + ánh xạ ID (`profile: null`) nên QA Cổng 1 chưa đạt: SVG `svg-nhan-vat` chưa được nhúng thật. Rasterizer hiện tại (`@resvg/resvg-js`) **không** chạy CSS animation / CSS variables của thư viện: đưa SVG gốc thẳng vào cho ra mọi variant ngoại hình/mặt chồng nhau thành khối đen (đã kiểm chứng bằng render thử `dong-dung-tho-idle.svg`).

## Thiết kế: bake deterministic theo thời gian

Module mới `packages/core/src/svgCharacter.ts` (không thêm dependency) **bake** SVG gốc thành markup tĩnh tại thời điểm clip:

1. Tokenizer XML nhỏ → cây phần tử; parser CSS cho `<style>` của thư viện (rule thường, rule theo `data-*` trên root, `@keyframes`, bỏ `@media (prefers-reduced-motion)`).
2. Đặt `data-hair/hat/beard/outfit/expression/mouth/blink/complexion` (và `data-prop-state` cho đạo cụ) từ profile + `appearance`/`face` của scene; thu CSS variables tương ứng, resolve `var(--x, fallback)` đệ quy, gồm override màu `--appearance-*-color`.
3. Loại bỏ subtree `display:none`/`visibility:hidden` (variant không chọn) — markup từ ~200 KB còn ~11–15 KB.
4. Sample CSS animation tại thời gian clip: easing cubic-bezier (`linear/ease/ease-in/ease-out/ease-in-out`), nội suy transform theo thành phần (translate/scale/rotate/skew, fallback nội suy ma trận), loop thì wrap, one-shot giữ pose cuối, tôn trọng delay/iterations/`both`.
5. Ghi vị trí world của socket (`hand-left/right/near/far`) theo ma trận tích lũy để gắn đạo cụ đúng tay; namespace `id`/`url(#…)` theo actor để nhiều nhân vật không đụng nhau.

Scene khai báo nhân vật qua trường mới (schema `packages/core/src/format/schema.ts`):

```json
{
  "svgCatalog": "assets/danh-muc.json",
  "svgAssets": {
    "dong-giat-minh": "assets/dong-giat-minh.svg",
    "chuong-nghi-le": "assets/chuong-nghi-le.svg"
  },
  "svgActors": [{
    "id": "bac-mo", "clip": "dong-giat-minh", "profile": "bac-mo",
    "face": { "expression": "so-hai", "mouth": "closed", "complexion": "pale" },
    "x": 540, "y": 1400, "scale": 1.3, "z": 2,
    "props": [{ "asset": "chuong-nghi-le", "state": "ring", "hand": "hand-right", "scale": 0.6 }]
  }]
}
```

- `x, y` là điểm nền dưới chân: engine neo theo `anchorX/groundY` của clip trong `danh-muc.json` (ghi đè được bằng `anchorX/groundY` trong scene). `start/offset/rate/flip/parallax/opacity/z` như placement thường.
- `profile`: id làng Hạ định nghĩa trong `LANG_HA_PROFILES` (`ti`, `ba-ca`, `ong-do`, `bac-mo`, `dan-lang` — palette khớp ánh xạ Tập 2 v02; danh-muc không có các profile này) hoặc profile trong catalog (`tran-tuc`, `nguyen-du`, …), hoặc object `{appearance, expression, mouth, blink, complexion}`. `appearance`/`face` trong scene ghi đè profile.
- Đạo cụ/hiệu ứng: `state` (vd `chuong-nghi-le: idle|ring`, `sach-viet-su-giai-thoai: closed|open`), gắn `hand` theo grip trong catalog, hoặc đặt tự do `x/y`. Animation riêng của đạo cụ cũng được bake theo cùng thời gian.
- CLI (`packages/cli/src/load.ts`) nạp `svgAssets` (text SVG) + `svgCatalog` (JSON) theo đường dẫn tương đối scene, báo issue `svgAssets.<id>`/`svgCatalog` khi thiếu file. Compile báo lỗi rõ path khi clip chưa khai báo/chưa cấp file.
- Evaluate cache markup bake theo frame lượng tử (tối đa 600 frame/actor) nên render video không bake lại cùng frame.

## Kiểm chứng

Scene `kiem-chung.scene.json` (1080×1920, 30 fps) với 5 nhân vật, clip/biểu cảm/đạo cụ khác nhau; ảnh `kiem-chung-0.2s.png`, `kiem-chung-1.2s.png` (đã xem bằng mắt):

| Nhân vật | Clip | Biểu cảm | Đạo cụ |
|---|---|---|---|
| Tí | `dong-giat-minh` | so-hai, mouth closed, pale | — |
| Bà Cả | `dong-che-mieng-cuoi-tham` | so-hai, mouth closed | — |
| ông đồ | `dong-dung-tho-idle` | mat-hip, mouth closed, mũ phoc-dau + ria | `sach-viet-su-giai-thoai` state open, tay phải |
| bác mõ | `dong-di-bo` | ngac-nhien, mouth round | `chuong-nghi-le` state ring, hand-near |
| dân làng | `dong-bit-tai-giat-minh` | so-hai, blink closed | — |

Chân chạm đúng mặt nền y=1400 (hàng dưới), sách/chuông nằm đúng tay, mặt/mũ/trang phục đúng profile. Hai thời điểm 0,2s/1,2s cho pose khác nhau (clip chạy thật theo thời gian).

Lệnh đã chạy (pnpm 9.8.0, Node v24.22.1):

- `vitest run packages/core/test/svg-character.test.ts` — **5/5 đạt** (keyframe sampling deterministic + loop, chọn face/appearance + loại variant ẩn, socket di chuyển theo animation, profile làng Hạ, scene svgActors + prop trên socket).
- `vitest run packages/core/test/svg-character.test.ts packages/cli/test` — **40/40 đạt** (6 file).
- `vitest run packages/core/test` — 531/533 đạt; 2 lỗi: docs test thiếu tài liệu export mới (đã bổ sung `docs/API.md`) và 1 test timeout 30 s không liên quan (`previewScene … tall character`, máy chậm khi chạy song song). Lần chạy trước đó 530/533 (thêm 1 timeout tương tự).
- `toon validate kiem-chung.scene.json` — đạt.
- `toon check kiem-chung.scene.json --every 15` — `ok: 0 error(s), 0 warning(s)`.
- `toon render … --time 1.2` — 1080×1920 PNG, ~9,5 s/frame gồm khởi động tsx + bake 5 clip 200–390 KB (chưa đo riêng bake; xem giới hạn).
- `tsc -p tsconfig.json --noEmit` — còn 1 lỗi có sẵn trên master (`examples/motion-0.7/build.ts:204`, đã xác minh bằng stash), không phát sinh lỗi mới từ thay đổi này.

## File sửa

- `packages/core/src/svgCharacter.ts` (mới): bake SVG, profile làng Hạ, catalog types.
- `packages/core/src/format/schema.ts`: `svgAssets`, `svgCatalog`, `svgActors` (+ `SvgActorDef`).
- `packages/core/src/scene/types.ts`, `compile.ts`, `evaluate.ts`: compiled svgActors, neo anchor/ground, gắn prop socket, cache bake.
- `packages/core/src/index.ts`: export `svgCharacter`.
- `packages/cli/src/load.ts`: nạp svgAssets/svgCatalog.
- `packages/core/test/svg-character.test.ts` (mới).
- `reports/NV01/7-nhung-svg-nhan-vat/`: scene + 2 PNG kiểm chứng + `assets/` (5 clip, 2 đạo cụ, `danh-muc.json` nguyên bản từ Drive để QA chạy lại được; không sửa tài sản thư viện).

## Giới hạn còn lại (trung thực)

- Đã kiểm chứng thật 5 clip + 2 đạo cụ ở trên; chưa render thử toàn bộ 118 clip/33 đạo cụ/24 hiệu ứng. Cơ chế bake là tổng quát theo cấu trúc thư viện, nhưng clip dùng CSS ngoài phạm vi đã hỗ trợ (selector phức tạp hơn `data-*`/class/`data-prop-part`, animation property ngoài `transform`) sẽ bị bỏ qua phần đó thay vì báo lỗi.
- Chưa hỗ trợ: `join:"match"`/`connections` nối clip đúng pha, tích lũy chuyển động `advance` của runtime gốc (clip đi bộ không tự tiến vị trí — scene tự đặt `x`), dialogue/mouth cue theo thời gian, `faces` cue đổi biểu cảm giữa shot (mỗi svgActor một face cố định; đổi bằng nhiều actor/shot), scenery layers của thư viện, hiệu ứng gắn ngoài prop tự do.
- Màu áo `casual` không tô vùng thân (thân trắng như bản gốc khi không có vùng shirt) — Tí/bác mõ/dân làng phân biệt chủ yếu bằng tóc/màu quần; QA quyết có cần outfit khác.
- Hiệu năng: bake parse lại SVG 200–390 KB mỗi frame mới (cache theo frame trong một lần evaluate/render). Render dài 20 shot cần đo thêm; nếu chậm, bước tiếp theo là cache parse theo asset + chỉ sample animation.
- `opacity`/`clip-path`/`mask` còn lại trong markup bake có thể kích hoạt `guardOpacity` chậm của rasterizer ở một số clip — chưa gặp ở 5 clip kiểm chứng.
