
# Hướng dẫn Thiết lập API Key cho English Tutor Grade 9

Ứng dụng này sử dụng trí tuệ nhân tạo (AI) từ Google Gemini để giải thích ngữ pháp và sửa lỗi câu. Để sử dụng app, bạn cần tự trang bị API Key cá nhân.

## 1. Cách lấy Google Gemini API Key (Miễn phí)

1. Truy cập vào **[Google AI Studio](https://aistudio.google.com/api-keys)**.
2. Đăng nhập bằng tài khoản Google của bạn.
3. Nhấp vào nút **"Create API key"**.
4. Chọn một project (hoặc tạo mới) và nhấp **"Create API key in existing project"**.
5. Sao chép (Copy) đoạn mã bắt đầu bằng `AIza...`.

## 2. Cách nhập Key vào ứng dụng

1. Khi mở ứng dụng lần đầu, một cửa sổ (Modal) sẽ hiện ra yêu cầu nhập Key.
2. **Dán** đoạn mã API Key bạn vừa copy vào ô nhập liệu.
3. Chọn **Model AI** ưu tiên (Khuyên dùng: *Gemini 1.5 Flash* để có tốc độ nhanh nhất).
4. Nhấn **"Lưu và Bắt đầu học"**.

## 3. Cách thay đổi hoặc cập nhật Key

Nếu Key của bạn hết hạn (quota) hoặc bạn muốn đổi sang Key khác:
1. Nhìn lên thanh tiêu đề (Header), nhấp vào nút **"Cấu hình AI"** (hoặc nút màu đỏ **"Lấy API key..."** nếu chưa có).
2. Nhập Key mới và nhấn Lưu.

---
**Lưu ý an toàn:**
- API Key của bạn được lưu **cục bộ (localStorage)** trên trình duyệt của chính bạn.
- Chúng tôi không lưu trữ hoặc gửi Key của bạn về bất kỳ máy chủ nào khác ngoài Google API.
- Đừng chia sẻ Key của bạn cho người khác để tránh bị dùng hết hạn mức miễn phí.
