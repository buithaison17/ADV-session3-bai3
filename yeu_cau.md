# Yêu cầu: gợi ý tên khi gõ sai tên trong báo cáo riêng

## Mục tiêu

Khi ai đó chạy báo cáo riêng với một tên không có trong nhóm (gõ sai, gõ chữ thường, gõ tên người không thuộc nhóm), ứng dụng in thêm danh sách tên hợp lệ ngay dưới dòng báo lỗi, để người dùng biết phải gõ lại thế nào mà không cần mở mã nguồn.

Ví dụ hiện nay `node src/app.js 2026-12-11 nam` chỉ in `Không có ai tên nam trong nhóm`, người dùng không biết tên đúng là `Nam`.

## Bối cảnh

- Báo cáo riêng do hàm `personalReport` trong `src/report.js` tạo; dòng `Không có ai tên <tên> trong nhóm` được trả về khi tên không có trong `groupByOwner`.
- Danh sách thành viên nằm ở `src/team.js` (`team = ['An', 'Bình', 'Hà', 'Nam']`).
- Mỗi người chạy báo cáo riêng bằng `node src/app.js <ngày> <Tên>`; chị Linh chạy báo cáo chung bằng `node src/app.js <ngày>` và dán vào bảng tính. Bản lưu báo cáo chung ngày 11/12/2026 ở `ban_luu.txt` (git bỏ qua tệp này).
- `npm test` hiện có 4 test, cả 4 qua.

## Ràng buộc

- Mã nguồn chỉ sửa `src/report.js`; không sửa `src/app.js`, `src/team.js`, `src/tasks.js`, `src/filters.js`.
- Không sửa hai tệp test cũ (`test/report.test.js`, `test/filters.test.js`); được thêm tệp test mới trong `test/`.
- Giữ nguyên dòng `Không có ai tên <tên> trong nhóm` (đúng chữ, tên in đúng như người dùng gõ); dòng mới nằm ngay sau nó.
- Danh sách tên lấy từ `team` trong `src/team.js`, giữ thứ tự trong đó, cách nhau bằng `, `; không ghi cứng tên trong `report.js`.
- Không đổi cách so khớp tên: vẫn phân biệt hoa thường, gõ `nam` vẫn là không tìm thấy (chỉ được gợi ý).
- Báo cáo chung và báo cáo riêng của người có trong nhóm giữ nguyên từng dòng.
- Thay đổi trong `src/` không quá 40 dòng; một commit.

## Tiêu chí hoàn thành

1. `node src/app.js 2026-12-11 Lan` in đúng hai dòng:
   ```text
   Không có ai tên Lan trong nhóm
   Trong nhóm có: An, Bình, Hà, Nam
   ```
2. `node src/app.js 2026-12-11 nam` in `Không có ai tên nam trong nhóm` rồi `Trong nhóm có: An, Bình, Hà, Nam` (không in báo cáo của Nam).
3. Lệnh cũ `node src/app.js 2026-12-11 Nam` in đúng như trước: `Báo cáo tuần của Nam đến 11/12/2026`, `Quá hạn: 2`, `- Gửi báo cáo tuần · Nam · 09/12`, `- Sửa lỗi đăng nhập · Nam · 10/12`, `Sắp đến hạn (thứ Bảy – thứ Hai):`.
4. `node src/app.js 2026-12-11` giống hệt `ban_luu.txt`.
5. `npm test`: `# fail 0`, và có test mới kiểm dòng gợi ý (kể cả khi `team` thay đổi thì dòng gợi ý đổi theo).
6. `git status --short` không in gì sau khi commit; `git diff --name-only HEAD~1 HEAD -- src` chỉ có `src/report.js`; hai tệp test cũ không đổi.

Kiểm bằng `node kiem_chung.js todo-s1` (8 lệnh, xem `kiem_chung.js`).
