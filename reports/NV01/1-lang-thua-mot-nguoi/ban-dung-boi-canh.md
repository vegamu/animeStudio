# Bản dựng bối cảnh — Tập 1 “Làng thừa một người” (Cổng 1)

Series “Ở làng này…”, dọc 1080×1920, 30fps, khoảng 150s, 16 shots. Kịch bản chính thức: `kich-ban.md` trong thư mục này (tab “Kịch bản Tập 1” ô A3, SHA256 `2003552184df63190392601e008204bdbfaa5cf5db6f478a61d3088617602c08`).

## Làng Hạ

Làng Bắc Bộ xưa bên sông: đình làng (mái cong, cột gỗ, biển “ĐÌNH LÀNG HẠ”, đèn dầu), cây đa đầu làng (tán lớn, rễ buông), giếng làng (thành đá, mái che, mặt nước tối không soi bóng người thừa), cầu gỗ cong qua sông, chợ phiên (dùng cho các tập sau/chị Lụa), lũy tre sau làng, sông và sương đêm. Ban ngày yên bình (S12–S13), ban đêm sương trắng, trăng khuyết, đèn dầu vàng.

## Bảng màu

| Vai trò | Màu |
|---|---|
| Xanh đá phiến (trời đêm/nền) | `#16202B` – `#24313E` |
| Nâu gỗ (đình, cầu, nhà) | `#2A1C12` – `#5A3A22` |
| Vàng đèn dầu | `#F2B84B` / `#F7E3A1` |
| Đỏ son điểm xuyết (mái, số sổ, vạch overlay) | `#A63A2E` |
| Trắng sương | `#DCE6EC` |
| Xanh tre/đa | `#22392C` – `#31473A` |

## Nhân vật cố định

Dựng bằng rig `pip` đổi palette + đạo cụ mũ/khăn (giới hạn: nét hoạt hình 2D, chưa phải tạo hình người thật).

| Nhân vật | Nhận diện | Trang phục/đạo cụ |
|---|---|---|
| Thằng Tí (12) | Nhỏ nhất khung, áo nâu sáng, khăn vấn | Áo nâu `#7A4A2A`, mắt người xem, hay nhìn theo người thừa |
| Bà Cả (70) | Cao, áo thâm tím, khăn trắng | Váy đụp/chít khăn, kéo Tí lại ở S05, nhìn cây đa ở S14 |
| Ông đồ Nho | Áo dài thâm xanh đá, mũ cánh chuồn | Sổ làng ghi 108/109, đếm dân trong đình |
| Bác mõ làng | Áo nâu đất, cầm mõ | Mõ gỗ + dùi, rao điểm danh giờ Hợi |
| Người thừa (người thứ 109) | Áo nâu sẫm, mũ trùm che mặt, mặt cúi | Không lộ mặt rõ (mặt là khoảng đen trong mũ trùm), chân không chạm đất (đứng cao hơn mặt đất ~130px, không bóng đổ), không bóng trên mặt giếng |

Nhân vật phụ: dân làng dạng bóng đen dài dưới đèn dầu; chị Lụa để dành tập sau (chợ phiên).

## Đạo cụ bắt buộc

Sổ làng (số 108 → 109 đỏ son), đèn dầu, mõ, cầu gỗ, giếng, cây đa, lũy tre, cổng nhà bác mõ, biển đình.

## Vùng an toàn khung dọc

- 15% trên (0–288px): overlay tiêu đề, chữ trắng ngà trên nền tối, vạch đỏ son.
- 60% giữa (288–1440px): chủ thể, bối cảnh, nhân vật; mặt đất ở 1440px (trước vùng phụ đề).
- 25% dưới (1440–1920px): trống cho phụ đề NV02, phủ tối, không đặt chủ thể/chữ.

## Điều cấm

Không lộ mặt rõ của người thừa; không máu me; không jumpscare rẻ; không giải thích ma quỷ như sự thật lịch sử; không trang phục/đạo cụ hiện đại; không tự thêm tình tiết ngoài kịch bản chính thức.
