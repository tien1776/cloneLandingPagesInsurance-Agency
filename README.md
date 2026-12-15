# NavSav — Insurance Agency landing page

Landing page dựng lại theo shot Dribbble [Insurance Agency Website Design & Animation](https://dribbble.com/shots/27893156-Insurance-Agency-Website-Design-Animation).

Bản chính chạy bằng **Next.js (App Router) + React**. Bản HTML/CSS/JS thuần ban đầu được giữ nguyên trong `static/` để so sánh.

## Công nghệ

- Next.js 16 (App Router, JavaScript) + React 19 — chỉ thêm 3 dependency này, không UI kit, không animation library.
- CSS thuần trong `app/globals.css` (design tokens, layout, animation, responsive), port 1:1 từ bản tĩnh.
- Ảnh và font self-host trong `public/assets/` (Inter Tight + Inter, subset latin và vietnamese).
- Song ngữ EN/VI phía client bằng dictionary tự viết trong `app/i18n/`, không thêm thư viện i18n.

## Chạy thử

```powershell
npm install
npm run dev        # http://localhost:3000
# hoặc bản production:
npm run build
npm start          # http://localhost:3000
```

- Khi dev nên mở bằng `http://localhost:3000` (Next.js chặn dev resource nếu truy cập qua `127.0.0.1`).
- Bản tĩnh cũ: mở trực tiếp `static/index.html`, hoặc `python -m http.server 4173 --directory static`.

## Cấu trúc

```text
app/
  layout.jsx            metadata, viewport, preload font latin, script thêm class "js", bọc LanguageProvider
  page.jsx              ghép các section, bọc MenuProvider + StoreProvider
  globals.css           toàn bộ style, @font-face latin + vietnamese
  i18n/
    dictionary.js       toàn bộ chuỗi EN/VI + helper formatMessage() thay {key}
    LanguageProvider.jsx state ngôn ngữ, lưu localStorage (navsav-lang), cập nhật <html lang>, title, meta
  components/
    LanguageToggle.jsx  nút EN | VI (topbar trên desktop, menu overlay trên tablet/mobile)
    StoreProvider.jsx   state bundle (8 gói) + tín hiệu mở quote từ section khác
    MenuProvider.jsx    state đóng/mở menu overlay
    MenuOverlay.jsx     overlay + focus trap + Escape + trả focus
    IconSprite.jsx      SVG icon sprite dùng chung
    RevealObserver.jsx  scroll reveal bằng IntersectionObserver
    Hero.jsx            scene xoay vòng, pause hover/focus/ẩn tab/ngoài viewport
    TrustStrip.jsx, BundleBuilder.jsx, HowItWorks.jsx, Agents.jsx,
    Claims.jsx, Faq.jsx, QuoteForm.jsx, Footer.jsx
public/assets/          ảnh scene, chân dung, font woff2, favicon.svg
static/                 bản HTML + CSS + JS thuần ban đầu
next.config.mjs
package.json
AGENTS.md               do next dev tự sinh (xem Giới hạn)
```

Các section đọc chuỗi qua `useLanguage()` nên đều là client component; `IconSprite` vẫn là server component. Dữ liệu không phụ thuộc ngôn ngữ (id gói, giá, id coverage, tên đại lý) giữ nguyên trong code, chỉ dịch lúc hiển thị.

## Tính năng

- **Hero cinematic**: 4 scene (home → drive → weekends → family) tự chuyển mỗi 6 giây; tiêu đề, nền ambient, thẻ policy và pin đổi theo. Bấm thẻ hoặc dùng phím mũi tên / Home / End để chọn scene.
- **Tạm dừng thông minh**: reel dừng khi rê chuột lên cụm thẻ, khi focus bàn phím nằm trong cụm thẻ, khi tab bị ẩn hoặc hero cuộn ra khỏi màn hình. Người dùng `prefers-reduced-motion` không bị tự xoay scene.
- **Bundle builder** (`#coverage`): 8 gói quanh khiên trung tâm, bấm để bật/tắt. Đủ 8 gói → giảm 15% (`$455` → `$387/tháng`, tiết kiệm `$68/tháng`). Thiếu gói nào thì tính giá gốc và gợi ý thêm gói. Nút **Reset bundle** chọn lại đủ 8.
- **Agents / Claims / FAQ**: 3 hồ sơ đại lý; thẻ trạng thái claim minh hoạ; FAQ dùng `<details>` native (chỉ mở một câu trả lời nhờ `name="faq"`).
- **Quote form** (`#quote`): validate client-side (họ tên, email, ZIP 5 số, ít nhất một loại bảo hiểm), hiện tóm tắt sau khi gửi, nút **Start another quote** để làm lại. Nút "Ask for …" điền sẵn đại lý; "Get this bundle" đồng bộ loại bảo hiểm đang chọn trong bundle sang form (qua `StoreProvider`).
- **Menu overlay** cho tablet/mobile: đóng bằng Escape hoặc khi bấm link, giữ focus trong overlay (Tab wrap), trả focus về nút mở.
- **Scroll reveal** bằng `IntersectionObserver`; ảnh và nội dung vẫn hiện đầy đủ nếu không có JS hoặc giảm chuyển động.
- **Song ngữ EN/VI**: mặc định tiếng Anh; nút `EN | VI` nằm trên topbar (desktop, > 1070px) và trong menu overlay (≤ 1070px, topbar ẩn nút này để không đè notch). Đổi ngôn ngữ cập nhật toàn bộ copy, aria-label, alt, `<html lang>`, `document.title` và meta description; lựa chọn lưu ở `localStorage` key `navsav-lang` và giữ nguyên state bundle / scene / form đang nhập.

### Giá minh hoạ trong bundle

| Gói | Giá/tháng | Gói | Giá/tháng |
| --- | ---: | --- | ---: |
| Home | $89 | Life | $31 |
| Auto | $74 | Motorcycle | $26 |
| Boat | $42 | Flood | $47 |
| Business | $128 | Umbrella | $18 |

## Ghi chú demo

- Đây là bản clone giao diện để học tập/trình diễn, **không liên kết với NavSav** và không phải sản phẩm bảo hiểm thật.
- Form chỉ xử lý phía trình duyệt: không gửi, không lưu dữ liệu đi đâu cả. Muốn dùng thật cần nối backend/API (route handler / server action) và xử lý dữ liệu cá nhân đúng quy định.
- Giá, mức tiết kiệm, số liệu ("2,300+", "40+ carriers"), đại lý, số điện thoại (`1-888-800-1475`) và email (`hello@navsav.example`) đều là minh hoạ.
- Mặc định hiển thị tiếng Anh để khớp thiết kế gốc; bản tiếng Việt là bản dịch minh hoạ (tên đại lý, hãng bảo hiểm, số liệu và giá giữ nguyên).

## Nguồn ảnh & phông chữ

- `public/assets/scene-home.jpg`: cắt từ khung hình video tham chiếu trên Dribbble — chỉ dùng cho mục đích demo, không dùng thương mại.
- Ảnh Unsplash (Unsplash License):
  - `scene-auto.jpg` — `photo-1469854523086-cc02fe5d8800`
  - `scene-boat.jpg` — `photo-1439066615861-d1af74d74000`
  - `scene-life.jpg` — `photo-1511895426328-dc8714191300`
  - `person-maya.jpg` — `photo-1494790108377-be9c29b29330`
  - `person-daniel.jpg` — `photo-1507003211169-0a1dd7228f2d`
  - `person-sofia.jpg` — `photo-1438761681033-6461ffad8d80`
- Font: Inter Tight (tiêu đề) và Inter (nội dung) — Google Fonts, SIL Open Font License 1.1. Cả hai đều có bộ ký tự tiếng Việt chính thức; file woff2 latin và vietnamese tự host trong `public/assets/fonts/`. `@font-face` tách subset bằng `unicode-range` nên trang tiếng Anh không tải file vietnamese, còn trang tiếng Việt tải thêm 2 file (~10 KB mỗi file).
- Ảnh stock được grade ấm bằng CSS để gần tinh thần bộ ảnh gốc; không giống 100% ảnh AI trong shot tham chiếu.

## Đã kiểm tra

- `npm run build`: thành công, `/` được prerender tĩnh.
- Playwright (Chrome headless) chạy trên cả `next dev` và `next start`: **34/34 check đạt**, không lỗi console/hydration, không request hỏng — tự xoay scene, bấm thẻ, phím mũi tên, pause khi hover/focus bàn phím, bundle (đủ 8 / bỏ gói / bỏ hết / reset), FAQ, validate form, gửi thành công, làm lại, đồng bộ từ bundle, "Ask for …", menu overlay (Escape, Tab wrap, link), `prefers-reduced-motion`.
- Layout ở 18 độ rộng (320 → 1440px): không tràn ngang, không đè nhau, không lỗi console — kiểm tra cho cả EN và VI.
- Song ngữ (Playwright, Chrome headless, chạy trên cả `next dev` và `next start`): **59/59 check đạt** — mặc định EN (không tải font vietnamese), chuyển sang VI dịch đúng mọi section + form + aria/alt + title/meta, tải đủ 2 font vietnamese, lưu lựa chọn qua reload không lỗi hydration, đổi ngôn ngữ giữ nguyên scene/bundle/form, lỗi validate và trang kết quả tự dịch lại, toggle hoạt động trong menu overlay; nút topbar không bị notch che (đo bằng hình học SVG) ở mọi độ rộng, không tràn ngang/đè chữ.
- Audit DOM: không trùng `id`, không link anchor/aria hỏng, ảnh và font load đủ.

## Giới hạn đã biết

- Chưa test trên Safari/Firefox thật và chưa test screen reader thực tế (chỉ kiểm tra cấu trúc aria, thứ tự focus và bàn phím).
- `scene-auto` và `scene-boat` là ảnh stock thay thế nên khác bộ ảnh gốc trong shot.
- Chưa có backend, analytics hay xử lý form thật.
- `AGENTS.md` do `next dev` (Next.js 16) tự sinh; nếu không muốn giữ, đặt `agentRules: false` trong `next.config.mjs` rồi xóa file.
- Bản dịch tiếng Việt là minh hoạ, chưa qua biên tập viên bản ngữ.
- Trang được prerender tĩnh bằng tiếng Anh; nếu người dùng đã lưu `navsav-lang = vi`, giao diện có thể nháy EN trong thoáng đầu trước khi hydrate rồi mới đổi sang VI (đánh đổi để giữ static prerender, không thêm middleware/route theo cookie).
- Chưa `git init` / commit vì thư mục chưa phải git repo.
