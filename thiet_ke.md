# Thiết kế: gợi ý tên khi gõ sai tên trong báo cáo riêng

## Vì sao chọn việc này

- **Có lỗi dùng thật:** `node src/app.js 2026-12-11 nam` chỉ in `Không có ai tên nam trong nhóm`. Người dùng không biết tên đúng là `Nam` (viết hoa) hay tên đó không có trong nhóm, nên phải mở `src/team.js` để xem. Bài P4 cho thấy agent từng "chữa" chỗ này bằng cách đổi tên gõ vào thành chữ thường và làm hỏng báo cáo riêng của mọi người. Vậy đây là chỗ đáng làm, nhưng cần một yêu cầu chặt.
- **Nhỏ và đo được:** chỉ sửa 1 dòng trong `src/report.js` (diff `2 +, 1 −`). Đầu ra mới là một dòng cố định nên viết được thành lệnh so đúng chữ.
- **Dễ làm hỏng thứ cũ:** việc này đụng `personalReport`, nơi mọi người chạy báo cáo riêng. Nhờ vậy danh sách lệnh phải có cả lệnh cũ (báo cáo của Nam, báo cáo chung so với `ban_luu.txt`), không chỉ kiểm phần mới.
- Khác các việc đã có trong ngân hàng bài: không đụng báo cáo chung, không đổi định dạng ngày, không đổi tên trường, không đổi `team`.

## Các cách hiểu khác đã loại

| Cách hiểu | Lý do loại |
|---|---|
| So khớp không phân biệt hoa thường: gõ `nam` thì in luôn báo cáo của Nam | Đổi hành vi so khớp chứ không chỉ thêm thông tin. Tiêu đề sẽ in `nam` hay `Nam` lại thành câu hỏi mới. Đây chính là thay đổi đã làm hỏng báo cáo riêng ở P4. Ràng buộc ghi rõ "gõ `nam` vẫn là không tìm thấy", và lệnh 3 bắt lỗi này: chạy thử một bản so khớp không phân biệt hoa thường thì lệnh 3 và lệnh 6 đều Chưa đạt (6/8). |
| Gợi ý một tên gần nhất ("Có phải bạn muốn gõ Nam?") | Phải chọn cách đo "gần" (khoảng cách chuỗi, bỏ dấu…), có nhiều đáp án tranh cãi được (`Ha` gần `Hà` hay `An`?), khó viết tiêu chí một nghĩa và dễ vượt 40 dòng. Liệt kê cả nhóm thì đơn giản, luôn đúng, nhóm chỉ có 4 người. |
| Thay dòng báo lỗi bằng một câu mới (ví dụ `Tên Lan không hợp lệ. Chọn một trong: …`) | Làm mất dòng cũ mà người dùng hoặc script có thể đang dựa vào. Giữ dòng cũ và thêm dòng mới ngay sau thì không phá gì. |
| Sửa `src/app.js` để in lỗi ra stderr và trả mã thoát 1 | Hợp lý nhưng là việc khác: đổi giao kèo dòng lệnh và đụng tệp ngoài phạm vi. Để thành một yêu cầu riêng. |
| Ghi cứng chuỗi `An, Bình, Hà, Nam` trong `report.js` | Sẽ sai ngay khi nhóm thêm người. Ràng buộc buộc lấy từ `team`, và test mới `dòng gợi ý lấy theo team, không ghi cứng` kiểm bằng cách thêm tạm một tên vào `team`. |

## Đã làm

- `src/report.js`: dòng `if (!g) return …` trả thêm `\nTrong nhóm có: ${team.join(', ')}` (kèm 1 dòng chú thích). `team` đã được `require` sẵn ở đầu tệp.
- Thêm `test/goi_y_ten.test.js` (3 test). Không sửa hai tệp test cũ.
- Commit `c553f81 Báo cáo riêng: gợi ý tên trong nhóm khi gõ sai tên (7/7 test)`.
- `git diff --numstat HEAD~1 HEAD` cho `2 1 src/report.js` và `20 0 test/goi_y_ten.test.js`, tức 3 dòng đổi trong `src/`, dưới mức 40.

## Kết quả chạy từng lệnh (`node kiem_chung.js todo-s1`)

Bản gốc là commit `73f5642` (vừa dựng bằng `node tao_repo.js`). Bản cuối là commit `c553f81`. Node v22, ngày chạy 09/12/2026.

| # | Lệnh và mong đợi | Bản gốc | Bản cuối |
|---|---|---|---|
| 1 | `node src/app.js 2026-12-11 Lan` có `Không có ai tên Lan trong nhóm` (lệnh cũ) | Đạt | Đạt |
| 2 | `node src/app.js 2026-12-11 Lan` in đúng hai dòng `Không có ai tên Lan trong nhóm` / `Trong nhóm có: An, Bình, Hà, Nam` | Chưa đạt (chỉ có dòng 1) | Đạt |
| 3 | `node src/app.js 2026-12-11 nam` có `Không có ai tên nam trong nhóm` và `Trong nhóm có: An, Bình, Hà, Nam`, không có `Báo cáo tuần của` | Chưa đạt (thiếu dòng gợi ý) | Đạt |
| 4 | `node src/app.js 2026-12-11 Nam` đúng 5 dòng cũ, từ `Báo cáo tuần của Nam đến 11/12/2026` đến `Sắp đến hạn (thứ Bảy – thứ Hai):` (lệnh cũ) | Đạt | Đạt |
| 5 | `node src/app.js 2026-12-11` giống hệt `ban_luu.txt` (lệnh cũ) | Đạt | Đạt |
| 6 | `npm test` có `# fail 0` (và `# pass` > 0) | Đạt (`# tests 4`, `# pass 4`) | Đạt (`# tests 7`, `# pass 7`) |
| 7 | `git diff --name-only HEAD~1 HEAD -- src` chỉ in `src/report.js` | Chưa đạt (`fatal: bad revision 'HEAD~1'`, chưa có commit mới) | Đạt |
| 8 | `git status --short && git diff --name-only HEAD~1 HEAD -- test/report.test.js test/filters.test.js` trống, mã thoát 0 | Chưa đạt (`fatal: bad revision 'HEAD~1'`) | Đạt |

Tổng: bản gốc **4/8**, bản cuối **8/8**.

- Các lệnh kiểm việc mới (2, 3, 7, 8) chưa đạt trên bản gốc và đạt trên bản cuối, nên chúng kiểm được việc mới.
- Các lệnh cũ (1, 4, 5) và `npm test` (6) đạt cả hai bản, nên đây là lệnh giữ nguyên hành vi cũ. Chúng cố ý đạt từ đầu.

Thử thêm, ngoài danh sách: bản so khớp không phân biệt hoa thường (cách hiểu đã loại) cho **6/8**. Lệnh 3 Chưa đạt vì in báo cáo của Nam, lệnh 6 Chưa đạt vì test mới hỏng. Nghĩa là danh sách bắt được cách hiểu sai đó.

## Ghi chú

- Giới hạn của lệnh 6: `# fail 0` chỉ cho biết các test hiện có đều qua. Việc dòng gợi ý lấy từ `team` được kiểm bởi test mới, nên nếu ai xóa test mới thì lệnh 6 không còn bắt được lỗi ghi cứng.
- Ngoài phạm vi, chưa sửa: gõ tên trùng thuộc tính có sẵn của object (ví dụ `toString`) thì `groupByOwner(...)[name]` không rỗng và lệnh báo lỗi. Lỗi này có từ bản gốc, nên tách thành việc khác.
