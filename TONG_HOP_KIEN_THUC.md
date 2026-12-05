# TỔNG HỢP KIẾN THỨC & SẢN PHẨM NTW SPCK

Tài liệu này tổng hợp lại toàn bộ kiến thức đã dùng để xây dựng lại website **NTW SPCK** (diễn đàn thảo luận và chia sẻ tài nguyên học tập) từ đầu, chỉ bằng **HTML, CSS, JavaScript thuần**, bám sát các PDF môn *Nền tảng phát triển web*.

- Thư mục sản phẩm: `/home/user/Documents/NTW_SPCK`
- Phiên bản đầy đủ trước đây được giữ làm bản dự phòng: `/home/user/Documents/NTW_SPCK_PHIEN_BAN_CU`
- Ngày hoàn thiện: 05/12/2026

---

## 1. Nguồn kiến thức và phạm vi

| Tài liệu | Nội dung dùng làm chuẩn |
|---|---|
| `01 Nhập môn.pdf` | Khái niệm website, trình duyệt, môi trường phát triển |
| `02 HTML.pdf` | Cấu trúc trang, thẻ HTML, bảng, biểu mẫu, liên kết, hình ảnh, iframe |
| `03 CSS (update).pdf` | Selector, box model, màu sắc, chữ, nền, viền, float/clear, position, pseudo-class |
| `04 JS (update).pdf` | Biến, kiểu dữ liệu, mảng, đối tượng, hàm, vòng lặp, rẽ nhánh, DOM, sự kiện, form validation, LocalStorage |
| `Yêu-cầu-sản-phẩm-cuối-kì-LTM_2026_2027.pdf` | Ba tác nhân và các chức năng bắt buộc |

**Nguyên tắc khi làm lại:** chỉ dùng những gì đã được dạy trong các PDF trên.

- **Không dùng:** framework/library (React, jQuery, Bootstrap…), backend, build tool, cơ sở dữ liệu thật.
- **Không dùng HTML5 semantic** (`header`, `main`, `section`, `nav`, `footer`, `article`, `aside`) vì PDF HTML không dạy; thay bằng `div` có `id`/`class`.
- **Không dùng** `<video>`, `<audio>`; video được nhúng bằng `<iframe>` (PDF có dạy iframe).
- **Không dùng CSS** flexbox, grid, media query, transition, animation, biến CSS (`var(--x)`), `box-sizing`, `border-radius`… vì không nằm trong PDF CSS.
- **Không dùng JS** JSON, `Date`, `fetch`, async/await, arrow function, template literal, `map/filter/find/forEach`, class… vì không nằm trong PDF JS.
- Bố cục “responsive” được làm theo cách thủ công: **phần trăm + `max-width` + float/clear**, không dùng breakpoint.

---

## 2. Cách chạy và tài khoản demo

1. Mở trực tiếp file `/home/user/Documents/NTW_SPCK/index.html` bằng trình duyệt (Chrome, Edge, Firefox…).
2. Không cần cài đặt hay chạy server.
3. Dữ liệu được lưu trong **LocalStorage** của trình duyệt. Lần đầu mở, chương trình tự tạo dữ liệu mẫu.

**Tài khoản mẫu** (mật khẩu đều là `123456`):

| Tên đăng nhập | Vai trò | Ghi chú |
|---|---|---|
| `mod` | Kiểm duyệt viên | Vào được trang `mod.html` |
| `an` | Người dùng | Có bài viết công khai, bạn bè, riêng tư |
| `binh` | Người dùng | Có bài đang chờ duyệt |
| `chi` | Người dùng | Đã gửi lời mời kết bạn cho `an` |

**Xoá dữ liệu để chạy lại từ đầu:** mở DevTools (`F12`) → tab **Application** → **Local Storage** → chọn trang → **Clear**, hoặc chạy `localStorage.clear()` trong tab Console rồi tải lại trang.

> Lưu ý: LocalStorage chỉ lưu trên từng trình duyệt, không đồng bộ giữa các máy. Đây là giới hạn của môn học vì không có backend.

---

## 3. Cấu trúc thư mục

```
NTW_SPCK/
├── index.html          Trang chủ: bảng tin, tìm kiếm bài, thống kê nhanh
├── login.html          Đăng nhập
├── register.html       Đăng ký
├── post.html           Chi tiết bài viết, like/dislike, bình luận, trả lời
├── post-form.html      Đăng bài mới / sửa bài
├── resources.html      Kho tài liệu: đăng, tìm, lọc, sắp xếp, lưu
├── profile.html        Trang cá nhân, bạn bè, thống kê, tài liệu đã lưu
├── mod.html            Trang kiểm duyệt: duyệt bài, duyệt tài liệu, xử lý báo cáo
├── css/
│   └── style.css       Toàn bộ giao diện
└── js/
    ├── storage.js      Kho dữ liệu LocalStorage + dữ liệu mẫu
    ├── common.js       Hàm dùng chung: tạo thẻ, header/footer, phân quyền
    ├── auth.js         Đăng ký, đăng nhập
    ├── posts.js        Trang chủ, chi tiết bài, bình luận, like/dislike
    ├── post-form.js    Lưu bài viết
    ├── resources.js    Kho tài liệu
    ├── profile.js      Trang cá nhân, bạn bè
    └── mod.js          Kiểm duyệt và xử lý báo cáo
```

---

## 4. Ba tác nhân và quyền hạn

| Tác nhân | Quyền chính |
|---|---|
| **Khách** (chưa đăng nhập) | Xem bài viết và tài liệu **công khai đã duyệt**; tìm kiếm/lọc; xem thống kê chung; không like, không bình luận, không lưu |
| **Người dùng** | Tất cả quyền của khách + đăng/sửa/xoá bài của mình; chọn phạm vi Công khai / Bạn bè / Chỉ mình tôi; like/dislike; bình luận, trả lời; chia sẻ/sửa/xoá tài liệu; lưu tài liệu; kết bạn; sửa hồ sơ; báo cáo nội dung |
| **Kiểm duyệt viên** | Tất cả quyền của người dùng + trang kiểm duyệt: xem hàng chờ, duyệt, yêu cầu sửa, từ chối, xoá nội dung; xem và xử lý báo cáo; xem thống kê hệ thống |

Cơ chế phân quyền nằm ở:

- `requireLogin()` – chặn trang cần đăng nhập.
- `requireMod()` – chặn trang kiểm duyệt.
- `canView(item)` – quyết định một bài/tài liệu có được hiển thị hay không.

Thứ tự kiểm tra trong `canView`:

1. Kiểm duyệt viên → xem tất cả.
2. Chủ sở hữu → xem nội dung của mình.
3. Nội dung chưa duyệt → người khác không thấy.
4. `public` → mọi người thấy.
5. `friends` → chỉ bạn bè đã kết bạn thấy.
6. `me` → chỉ chủ sở hữu thấy.

---

## 5. Chức năng đã hoàn thành

### 5.1. Khách

- Xem bảng tin gồm các bài **công khai, đã duyệt**.
- Tìm bài theo tiêu đề, nội dung hoặc thẻ.
- Xem kho tài liệu công khai; tìm, lọc theo môn/loại, sắp xếp.
- Xem thống kê: số thành viên, bài viết, tài liệu.
- Được nhắc đăng nhập khi muốn tương tác.

### 5.2. Người đăng bài / người dùng

- **Bài thảo luận:** đăng bài, sửa bài, xoá bài; chọn phạm vi Công khai / Bạn bè / Chỉ mình tôi; gắn thẻ chủ đề.
- **Đính kèm:** ảnh (`<img>`), video qua đường dẫn nhúng (`<iframe>`), hoặc liên kết ngoài.
- **Tương tác:** like/dislike bài và bình luận; bình luận; trả lời bình luận (1 cấp); xoá bình luận của mình.
- **Tài liệu:** chia sẻ tài liệu (tiêu đề, mô tả, loại, môn, đường dẫn, phạm vi); sửa, xoá; tìm kiếm; lọc theo môn và loại; sắp xếp mới nhất hoặc tiêu đề A–Z; lưu/bỏ lưu; mở liên kết.
- **Kết bạn:** gửi lời mời, huỷ lời mời, chấp nhận, từ chối, huỷ kết bạn.
- **Cá nhân:** xem trang của mình và người khác; sửa tên hiển thị, giới thiệu; xem thống kê bài viết, tài liệu, bạn bè, lượt thích; xem danh sách bài viết, tài liệu, tài liệu đã lưu, lời mời kết bạn.
- **Báo cáo:** báo cáo bài viết/tài liệu không phù hợp (kèm lý do), tránh báo cáo trùng khi báo cáo cũ còn mở.

### 5.3. Kiểm duyệt viên

- **Thống kê hệ thống:** người dùng, bài viết, tài liệu, bình luận, báo cáo đang mở.
- **Hàng chờ bài viết:** xem chi tiết, duyệt, yêu cầu sửa (kèm ghi chú), từ chối (kèm ghi chú), xoá.
- **Hàng chờ tài liệu:** duyệt, yêu cầu sửa, từ chối, xoá.
- **Báo cáo:** xem nội dung bị báo cáo, người báo cáo, lý do; đánh dấu đã xử lý, bỏ qua, hoặc xoá nội dung vi phạm.
- Bài/tài liệu sau khi bị yêu cầu sửa hoặc từ chối sẽ hiện ghi chú cho chủ sở hữu khi họ mở lại.

---

## 6. Kỹ thuật HTML đã dùng

| Nhóm | Thẻ / thuộc tính | Dùng ở đâu |
|---|---|---|
| Cấu trúc | `html`, `head`, `meta charset`, `title`, `link`, `body` | Tất cả các trang |
| Khối / dòng | `div`, `span`, `p`, `h1`, `h2`, `h3` | Bố cục, tiêu đề, nội dung |
| Liên kết | `a href`, `target` | Menu, liên kết bài/tài liệu |
| Hình ảnh | `img src`, `alt` | Đính kèm ảnh của bài viết |
| Nhúng | `iframe src`, `width`, `height` | Đính kèm video |
| Danh sách | `ul`, `li` | Menu phụ, danh sách gợi ý |
| Bảng | `table`, `thead`, `tbody`, `tr`, `th`, `td` | Thống kê trang chủ, trang kiểm duyệt |
| Biểu mẫu | `form`, `label`, `input`, `textarea`, `select`, `option`, `button`, `fieldset`, `legend` | Đăng nhập, đăng ký, đăng bài, tài liệu, bình luận, hồ sơ |
| Định dạng | `b` | Gợi ý tài khoản demo |
| Thuộc tính | `id`, `class`, `name`, `value`, `type`, `rows`, `cols`, `for`, `href`, `src` | Toàn bộ giao diện và xử lý JS |

Các loại `input` dùng: `text`, `password`, `submit`. Nút hành động động dùng `button type="button"` để không tự gửi form.

---

## 7. Kỹ thuật CSS đã dùng

### 7.1. Nhóm thuộc tính

| Nhóm | Thuộc tính | Mục đích |
|---|---|---|
| Selector | thẻ, `.class`, `#id`, `:hover`, `:focus` | Chọn phần tử, phản hồi chuột/focus |
| Kích thước | `width`, `height`, `max-width` | Khung trang, ảnh, nút, hộp thống kê |
| Box model | `margin`, `padding`, `border`, `border-left`, `border-top` | Khoảng cách, viền, khối nội dung |
| Chữ | `font-family`, `font-size`, `font-weight`, `font-style`, `color`, `text-align`, `text-decoration` | Kiểu chữ, màu, căn lề, gạch chân |
| Nền | `background-color` | Header, footer, card, badge |
| Hiển thị | `display`, `float`, `clear` | Bố cục 2 cột, menu, badge |
| Trạng thái | `display: none` | Ẩn gợi ý đăng nhập, form khi không có quyền |

### 7.2. Bố cục

- `.wrapper`: `width: 94%; max-width: 1080px; margin: 0 auto;` → khung giữa trang, co giãn theo màn hình.
- `.main` (66%) `float: left`, `.side` (31%) `float: right` → bố cục hai cột.
- `.clear { clear: both; }` → chặn phần tử phía sau trôi lên cạnh cột.
- Header: logo `float: left`, menu `float: right`, cuối header có `div.clear`.
- Trang cá nhân: avatar `float: left`, thông tin bên cạnh; cuối khối có `.clear`.
- Hộp thống kê: `float: left; width: 22%; margin-right: 2%;`.

### 7.3. “Responsive” theo phạm vi PDF

PDF CSS không dạy media query, nên giao diện **co giãn liên tục** thay vì đổi bố cục theo breakpoint:

- Dùng phần trăm cho chiều rộng cột, form, nút.
- Dùng `max-width` để trang không quá rộng trên màn hình lớn.
- Ảnh có `max-width: 100%`.
- iframe đặt `width: 100%`.
- Nội dung dài tự xuống dòng trong khung.

Cách này vẫn đáp ứng tinh thần “responsive” ở mức kiến thức môn học, nhưng không có bố cục riêng cho điện thoại. Đây là hạn chế đã biết.

### 7.4. Hai kiến thức dễ bị hỏi

- `display: none` → phần tử **không hiển thị và không chiếm chỗ**.
- `visibility: hidden` → phần tử **ẩn nhưng vẫn chiếm chỗ** (PDF có dạy; sản phẩm dùng `display`).
- `float` đưa phần tử sang trái/phải; phần tử sau có thể trôi lên, nên cần `clear: both`.
- Box model thật: `width` + `padding` + `border` + `margin`. Vì không dùng `box-sizing`, kích thước thực có thể lớn hơn `width`; các ô nhập được đặt phần trăm thấp hơn 100% để bù padding/viền.

---

## 8. Kỹ thuật JavaScript đã dùng

| Nhóm | Kiến thức | Ứng dụng |
|---|---|---|
| Biến | `var` | Khai báo biến, tham số, vòng lặp |
| Kiểu dữ liệu | number, string, boolean, undefined, array, object | ID, nội dung, trạng thái, danh sách, bản ghi |
| Mảng | Khởi tạo `[]`, `length`, truy cập `list[i]`, thêm `list[list.length] = x` | Danh sách bài, tài liệu, bình luận |
| Đối tượng | `{ id: 1, title: '...' }` | Trả về một bài/tài liệu/người dùng |
| Hàm | `function ten() {}`, tham số, `return` | Toàn bộ xử lý |
| Phạm vi | Biến toàn cục cho hàm dùng chung, biến cục bộ trong hàm | `replyTo`, biến đếm, tham số |
| Toán tử | `+ - * /`, `===`, `!==`, `> <`, `&&`, `||`, `!`, `=` | Tính toán, so sánh, điều kiện |
| Rẽ nhánh | `if`, `else if`, `else` | Kiểm tra dữ liệu, phân quyền, trạng thái |
| Vòng lặp | `for` | Duyệt người dùng, bài, bình luận, báo cáo |
| Điều khiển | `continue` | Bỏ qua bản ghi không hợp lệ |
| DOM chọn | `document.getElementById()` | Lấy form, ô nhập, khung hiển thị |
| DOM tạo | `document.createElement()`, `document.createTextNode()` | Tạo thẻ động |
| DOM chèn | `appendChild()` | Gắn nội dung vào trang |
| DOM sửa | `textContent`, `innerHTML = ''`, `setAttribute()`, `.className`, `.value`, `.style.display` | Đổ dữ liệu, xoá khung, gắn sự kiện, ẩn/hiện |
| Sự kiện | `onclick`, `onsubmit` (gắn trực tiếp trong HTML hoặc bằng `setAttribute`) | Nút bấm, form |
| Form | `return false` trong `onsubmit` | Chặn gửi form, tự xử lý bằng JS |
| Hộp thoại | `alert`, `confirm`, `prompt` | Thông báo, xác nhận xoá, nhập lý do/ghi chú |
| LocalStorage | `setItem`, `getItem`, `removeItem` | Lưu và đọc dữ liệu |

> LocalStorage trong PDF trình bày `setItem`, `removeItem`, `clear`, `length`; sản phẩm dùng thêm `getItem` – thao tác đọc tương ứng để truy vấn dữ liệu đã lưu.

### 8.1. Vì sao không dùng JSON?

PDF JS không dạy `JSON.stringify/parse`. Vì vậy mỗi trường của mỗi bản ghi được lưu thành **một key riêng**, ví dụ:

```
post_1_title = Lộ trình học JavaScript cho người mới
post_1_author = 2
post_1_status = approved
comment_1_post = 1
```

Cách này dài dòng hơn JSON nhưng chỉ dùng `setItem/getItem/removeItem`, đúng phạm vi PDF và dễ đọc khi mở DevTools.

### 8.2. Vì sao không có ngày giờ?

PDF không dạy `Date`. Vì vậy:

- “Mới nhất” được hiểu là **ID lớn hơn** (bản ghi tạo sau có ID sau).
- Không hiển thị “x phút trước”, chỉ hiển thị tác giả, trạng thái, phạm vi.

---

## 9. Mô hình dữ liệu LocalStorage

### 9.1. Người dùng

| Key | Ý nghĩa |
|---|---|
| `user_count` | Số người dùng |
| `user_<id>_username` | Tên đăng nhập |
| `user_<id>_password` | Mật khẩu (lưu dạng chữ, chỉ phục vụ học tập) |
| `user_<id>_name` | Tên hiển thị |
| `user_<id>_role` | `mod` hoặc `user` |
| `user_<id>_bio` | Giới thiệu |
| `currentUser` | ID người đang đăng nhập |
| `selectedUser` | ID đang xem ở trang cá nhân |
| `selectedPost` | ID bài đang xem |
| `editPost`, `editResource` | ID đang sửa |

### 9.2. Bài viết

| Key | Ý nghĩa |
|---|---|
| `post_count` | Số bài |
| `post_<id>_author` | ID tác giả |
| `post_<id>_title` | Tiêu đề |
| `post_<id>_content` | Nội dung |
| `post_<id>_tags` | Thẻ chủ đề, cách nhau bằng dấu phẩy |
| `post_<id>_mediaType` | `none`, `image`, `video`, `link` |
| `post_<id>_mediaUrl` | Đường dẫn đính kèm |
| `post_<id>_visibility` | `public`, `friends`, `me` |
| `post_<id>_status` | `pending`, `approved`, `rejected`, `needs_edit`, `deleted` |
| `post_<id>_note` | Ghi chú của kiểm duyệt viên |

### 9.3. Bình luận

| Key | Ý nghĩa |
|---|---|
| `comment_count` | Số bình luận |
| `comment_<id>_post` | ID bài viết |
| `comment_<id>_author` | ID người viết |
| `comment_<id>_parent` | `0` nếu là bình luận gốc, ngược lại là ID bình luận cha |
| `comment_<id>_content` | Nội dung |

### 9.4. Tài liệu

| Key | Ý nghĩa |
|---|---|
| `resource_count` | Số tài liệu |
| `resource_<id>_owner` | ID người chia sẻ |
| `resource_<id>_title` | Tiêu đề |
| `resource_<id>_description` | Mô tả |
| `resource_<id>_type` | Tài liệu, Slide, Video, Đề thi, Khác |
| `resource_<id>_subject` | Môn học |
| `resource_<id>_url` | Đường dẫn |
| `resource_<id>_visibility` | `public`, `friends`, `me` |
| `resource_<id>_status` | Giống bài viết |
| `resource_<id>_note` | Ghi chú kiểm duyệt |

### 9.5. Tương tác, lưu, bạn bè, báo cáo

| Key | Ý nghĩa |
|---|---|
| `react_<loại>_<id>_<userId>` | `like` hoặc `dislike`; loại là `post`/`comment` |
| `saved_<userId>_resource_<id>` | `1` nếu đã lưu tài liệu |
| `friend_<a>_<b>` | `pending` (a gửi cho b) hoặc `accepted` |
| `report_count` | Số báo cáo |
| `report_<id>_reporter` | ID người báo cáo |
| `report_<id>_targetType` | `post` hoặc `resource` |
| `report_<id>_targetId` | ID nội dung bị báo cáo |
| `report_<id>_reason` | Lý do |
| `report_<id>_status` | `open`, `resolved`, `dismissed` |

### 9.6. Cách tính toán không cần JSON

- **Like/dislike:** duyệt tất cả người dùng, đếm key `react_...` có giá trị tương ứng.
- **Bạn bè:** kiểm tra cả hai chiều `friend_a_b` và `friend_b_a`.
- **Tài liệu đã lưu:** duyệt tài liệu, kiểm tra key `saved_<userId>_resource_<id>`.
- **Sắp xếp mới nhất:** so sánh `id` giảm dần.
- **Sắp xếp tiêu đề:** bubble sort trên mảng kết quả bằng vòng `for` lồng nhau.

---

## 10. Luồng nghiệp vụ chính

### 10.1. Đăng ký – đăng nhập – đăng xuất

1. Người dùng nhập tên đăng nhập, tên hiển thị, mật khẩu, nhập lại mật khẩu.
2. `doRegister()` kiểm tra: không để trống, tên đăng nhập ≥ 3 ký tự và chưa tồn tại, mật khẩu ≥ 6 ký tự, nhập lại khớp.
3. Nếu hợp lệ, tạo bản ghi `user_<id>_*` mới với vai trò `user`.
4. `doLogin()` duyệt danh sách người dùng, so khớp tên đăng nhập + mật khẩu; nếu đúng lưu `currentUser` và chuyển về trang chủ.
5. `logout()` xoá `currentUser` và các lựa chọn tạm, quay về trang chủ.

### 10.2. Đăng bài – kiểm duyệt

1. Người dùng mở `post-form.html`, nhập tiêu đề, nội dung, thẻ, đính kèm, phạm vi.
2. `savePost()` kiểm tra dữ liệu; đường dẫn đính kèm phải bắt đầu bằng `http`.
3. Bài mới lưu với `status = pending`, `note = ''`.
4. Kiểm duyệt viên thấy bài trong `mod.html`, có thể:
   - **Duyệt** → `approved`.
   - **Yêu cầu sửa** → `needs_edit` + ghi chú.
   - **Từ chối** → `rejected` + ghi chú.
   - **Xoá** → `deleted`.
5. Tác giả sửa lại bài → bài quay về `pending` và ghi chú bị xoá.
6. Khi tác giả mở bài, ghi chú kiểm duyệt hiện trong khung `notice`.

### 10.3. Like/dislike – bình luận – trả lời

1. Like/dislike lưu vào `react_post_<id>_<userId>` hoặc `react_comment_<id>_<userId>`.
2. Bấm lại cùng loại → xoá key (bỏ tương tác). Bấm loại khác → ghi đè.
3. Bình luận gốc có `parent = 0`; trả lời có `parent = id` bình luận gốc.
4. Giao diện chỉ cho trả lời bình luận gốc (1 cấp), các trả lời hiển thị thụt lề bằng `.reply`.
5. Xoá bình luận gốc sẽ xoá các trả lời của nó.

### 10.4. Kho tài liệu

1. Người dùng đăng tài liệu với tiêu đề, mô tả, loại, môn, URL, phạm vi.
2. Tài liệu mới ở trạng thái chờ duyệt; kiểm duyệt viên xử lý như bài viết.
3. Tìm kiếm theo tiêu đề, mô tả, môn.
4. Lọc theo môn và loại; sắp xếp mới nhất hoặc tiêu đề A–Z.
5. Lưu/bỏ lưu tài liệu; danh sách đã lưu nằm ở trang cá nhân.
6. “Mở tài liệu” mở URL trong tab mới.

### 10.5. Kết bạn và phạm vi Bạn bè

1. `friend_a_b = pending` nghĩa là a đã gửi lời mời cho b.
2. b có thể chấp nhận (`friend_a_b = accepted`) hoặc từ chối (xoá key).
3. a có thể huỷ lời mời đã gửi.
4. Huỷ kết bạn xoá cả hai chiều.
5. Bài/tài liệu `friends` chỉ hiện với người đang đăng nhập nếu `getFriendStatus(me, owner) === 'accepted'`.

### 10.6. Báo cáo và xử lý

1. Người dùng không phải chủ sở hữu có thể báo cáo bài/tài liệu.
2. Hệ thống chặn báo cáo trùng khi đã có báo cáo `open` cùng nội dung.
3. Kiểm duyệt viên xem danh sách báo cáo, lý do, người báo cáo.
4. Có thể đánh dấu **đã xử lý**, **bỏ qua**, hoặc **xoá nội dung** (xoá nội dung đồng thời đánh dấu báo cáo đã xử lý).

### 10.7. Trang cá nhân

1. Xem hồ sơ của mình hoặc người khác (nếu đã đăng nhập).
2. Chủ sở hữu sửa được tên hiển thị và giới thiệu.
3. Thống kê: số bài viết được xem, số tài liệu được xem, số bạn bè, tổng lượt thích bài + bình luận.
4. Danh sách bài viết/tài liệu tuân theo `canView`.
5. Chỉ chủ sở hữu thấy khu vực lời mời kết bạn, tài liệu đã lưu, form sửa hồ sơ.

---

## 11. Đối chiếu yêu cầu đề bài

| Yêu cầu | Cách đáp ứng | File chính |
|---|---|---|
| Đăng, sửa bài, đổi phạm vi Public/Friends/Only Me | Form đăng/sửa + `visibility` + `canView` | `post-form.html`, `post-form.js`, `common.js` |
| Like/Dislike, bình luận, trả lời, đính kèm ảnh/video | Reaction, comment + parent, media image/iframe/link | `posts.js`, `post.html` |
| Chia sẻ, tìm, lọc, sắp xếp, lưu, mở tài liệu | Form tài liệu, bộ lọc, bubble sort, saved | `resources.html`, `resources.js`, `storage.js` |
| Tìm kiếm nội dung/chủ đề, báo cáo nội dung | Tìm bài theo tiêu đề/nội dung/thẻ; báo cáo bài & tài liệu | `index.html`, `posts.js`, `resources.js` |
| Kết bạn, chia sẻ với bạn bè | Lời mời, chấp nhận/từ chối/huỷ; phạm vi `friends` | `profile.js`, `common.js` |
| Quản lý, thống kê cá nhân | Sửa tên/bio; thống kê bài, tài liệu, bạn, like; danh sách đã lưu | `profile.html`, `profile.js` |
| Kiểm duyệt nội dung | Hàng chờ, duyệt, yêu cầu sửa, từ chối, xoá, ghi chú | `mod.html`, `mod.js` |
| Xử lý báo cáo | Danh sách báo cáo, xử lý/bỏ qua/xoá nội dung | `mod.js` |
| Theo dõi hoạt động hệ thống | Bảng thống kê người dùng, bài, tài liệu, bình luận, báo cáo | `mod.js` |
| Khách xem nội dung Public | `canView` + lọc trạng thái khi duyệt danh sách | `posts.js`, `resources.js` |
| HTML đa dạng | Bảng, form, ảnh, iframe, danh sách, fieldset/legend | Các trang |
| CSS bố cục, màu sắc, tỉ lệ | Float 2 cột, box model, bảng màu teal, phần trăm + max-width | `css/style.css` |
| JS đăng ký/đăng nhập, bài, tài liệu, bạn bè, hồ sơ, kiểm duyệt | Toàn bộ xử lý bằng JS thuần + LocalStorage | `js/*.js` |

---

## 12. Kết quả kiểm thử

Đã kiểm thử tự động bằng **headless Chrome + Chrome DevTools Protocol**, thao tác thật trên giao diện (điền form, bấm nút, chuyển trang) và kiểm tra LocalStorage.

**Tổng: 55/55 kiểm tra đạt.**

| Nhóm | Số kiểm tra | Nội dung |
|---|---|---|
| Khách | 4 | Đếm bài công khai, header, gợi ý đăng nhập, thống kê |
| Đăng nhập / đăng ký | 7 | Sai mật khẩu, đăng nhập đúng, lưu phiên, lời chào, đăng xuất, tạo tài khoản, đăng nhập tài khoản mới |
| Bài viết | 8 | Đăng bài, trạng thái chờ duyệt, mở chi tiết, sửa bài, xoá bài, ẩn bài riêng tư/bạn bè với khách |
| Bình luận | 5 | Gửi bình luận, hiển thị, trả lời, lưu `parent`, xoá trả lời |
| Like/Dislike | 2 | Ghi nhận reaction, cập nhật số lượng |
| Tài liệu | 7 | Đăng tài liệu, lọc, sắp xếp, lưu, duyệt/từ chối, xoá |
| Bạn bè | 5 | Lời mời đến, chấp nhận, đếm bạn, huỷ kết bạn, chặn trang khi chưa đăng nhập |
| Hồ sơ | 2 | Sửa tên, thống kê |
| Báo cáo / kiểm duyệt | 9 | Tạo báo cáo, xem hàng chờ, duyệt bài, từ chối tài liệu kèm ghi chú, xử lý báo cáo, xoá nội dung bị báo cáo |
| Phân quyền | 4 | Khách bị chặn khỏi trang cá nhân/kiểm duyệt, người thường bị chặn khỏi trang kiểm duyệt, khách chỉ thấy nội dung công khai |
| Khác | 2 | Header, thống kê, hiển thị sau khi duyệt |

Ngoài ra đã kiểm tra cú pháp toàn bộ file JS bằng `node --check`.

---

## 13. Hạn chế đã biết

1. **Không có backend:** dữ liệu chỉ nằm trong LocalStorage, mất khi xoá dữ liệu trình duyệt, không dùng được nhiều máy.
2. **Mật khẩu lưu dạng chữ:** chỉ phù hợp bài tập, không an toàn thực tế.
3. **Không upload file:** ảnh/video/tài liệu dùng URL, không lưu nội dung file.
4. **Không có thời gian thực:** không hiển thị ngày giờ, không có thông báo tự động.
5. **Bình luận 1 cấp:** chỉ trả lời bình luận gốc.
6. **Responsive mức cơ bản:** dùng phần trăm và `max-width`, không có media query/breakpoint.
7. **Kiểm duyệt dùng `prompt`:** ghi chú nhập qua hộp thoại, chưa có form riêng.
8. **Không phân trang:** danh sách hiển thị toàn bộ, phù hợp dữ liệu mẫu nhỏ.
9. **Một số quy tắc đơn giản:** không kiểm tra URL hợp lệ ngoài việc bắt đầu bằng `http`, không chuẩn hoá chữ hoa/thường khi đăng nhập.

---

## 14. Gợi ý ôn vấn đáp

**1. Vì sao chọn HTML/CSS/JS thuần?**
Vì đề bài yêu cầu và PDF chỉ dạy ba công nghệ này. Không dùng framework giúp hiểu rõ DOM, sự kiện, box model.

**2. DOM là gì?**
Là mô hình tài liệu gồm 3 thành phần: **Element** (thẻ), **Attribute** (thuộc tính), **Text** (chữ). JavaScript truy cập trang qua đối tượng toàn cục `document`.

**3. Các cách chọn phần tử?**
`getElementById`, `getElementsByClassName`, `getElementsByTagName`, `querySelector`. Sản phẩm dùng `getElementById` vì id là duy nhất và đơn giản nhất.

**4. Tạo và chèn phần tử động?**
`document.createElement('div')` → gán `textContent`/`className` → `parent.appendChild(element)`. Muốn xoá nội dung: `parent.innerHTML = ''`.

**5. Sự kiện trong JS?**
Có thể gắn trực tiếp trong HTML (`onclick="..."`, `onsubmit="return ..."`) hoặc gán bằng JS (`element.onclick = function(){}`). Sản phẩm dùng cả hai; nút được tạo động thì dùng `setAttribute('onclick', ...)`.

**6. Vì sao `onsubmit` trả về `false`?**
Để chặn hành vi mặc định của form (tải lại trang/gửi dữ liệu), sau đó JS tự kiểm tra và xử lý.

**7. LocalStorage là gì?**
Bộ nhớ của trình duyệt, lưu chuỗi vô thời hạn, khoảng 5MB. Dùng `setItem`, `getItem`, `removeItem`, `clear`. Sản phẩm lưu mỗi trường một key để không cần JSON.

**8. Vì sao không lưu cả mảng/đối tượng vào một key?**
LocalStorage chỉ lưu chuỗi; muốn lưu mảng/đối tượng phải dùng JSON – kiến thức không có trong PDF. Tách key giúp chỉ dùng `setItem/getItem`.

**9. Float và clear?**
`float: left/right` đưa phần tử sang cạnh; phần tử sau có thể trôi lên. `clear: both` buộc phần tử nằm dưới các phần tử float. Sản phẩm dùng float cho header, bố cục 2 cột, avatar, hộp thống kê.

**10. `display: none` khác `visibility: hidden` thế nào?**
`display: none`: ẩn và không chiếm chỗ. `visibility: hidden`: ẩn nhưng vẫn giữ chỗ.

**11. Phân quyền hoạt động thế nào?**
- `requireLogin()` kiểm tra `currentUser`.
- `requireMod()` kiểm tra thêm `role === 'mod'`.
- `canView()` kiểm tra chủ sở hữu, trạng thái duyệt, phạm vi và quan hệ bạn bè.
- Giao diện cũng ẩn nút không có quyền, nhưng kiểm tra trong hàm xử lý mới là lớp bảo vệ chính.

**12. Làm sao biết hai người là bạn bè?**
Kiểm tra `friend_a_b` hoặc `friend_b_a` có giá trị `accepted`. Lời mời đang chờ dùng giá trị `pending` theo chiều người gửi.

**13. Đếm like thế nào khi không có JSON?**
Duyệt từng người dùng, đọc key `react_post_<id>_<userId>`; nếu bằng `like` thì tăng biến đếm.

**14. Sắp xếp tài liệu thế nào?**
Lấy mảng kết quả, dùng bubble sort hai vòng `for`: so sánh `id` giảm dần (mới nhất) hoặc `title.toLowerCase()` tăng dần (A–Z).

**15. Kiểm tra dữ liệu form ở đâu?**
Trong hàm xử lý `onsubmit`: kiểm tra rỗng, độ dài, trùng tên đăng nhập, mật khẩu nhập lại, định dạng URL; hiển thị lỗi bằng `textContent` và `return false`.

**16. Vì sao dùng `textContent` thay vì `innerHTML` khi hiển thị dữ liệu người dùng?**
`textContent` hiển thị chữ thuần, không chạy mã HTML, an toàn hơn với nội dung do người dùng nhập. `innerHTML` chỉ dùng để xoá khung (`innerHTML = ''`).

**17. Trạng thái bài viết gồm những gì?**
`pending` (chờ duyệt), `approved` (đã duyệt), `needs_edit` (cần sửa), `rejected` (từ chối), `deleted` (đã xoá).

**18. Vì sao bài của bạn bè vẫn bị ẩn với khách?**
Vì `canView` yêu cầu đã đăng nhập, đúng quan hệ bạn bè và bài đã duyệt. Khách không có `currentUser` nên chỉ thấy `public` + `approved`.

---

## 15. Kết luận

Sản phẩm đã được **xây lại từ đầu** với cách làm đơn giản, bám sát PDF:

- 8 trang HTML tĩnh, mở trực tiếp không cần server.
- 1 file CSS dùng box model, float/clear, phần trăm, pseudo-class.
- 8 file JS chia theo chức năng, dùng DOM, sự kiện, vòng lặp, hàm, LocalStorage.
- Đủ 3 tác nhân: khách, người dùng, kiểm duyệt viên.
- Các luồng chính hoạt động và đã được kiểm thử 55/55.

Đây là bản phù hợp để nộp và vấn đáp môn **Nền tảng phát triển web**, vì mọi kỹ thuật đều có thể giải thích trực tiếp từ kiến thức trong PDF.
