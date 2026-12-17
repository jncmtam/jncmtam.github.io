---
title: "Bắt đầu từ một đầu dò im lặng, kết thúc bằng thí nghiệm của chính bạn"
dek: "Tính toán lượng tử từ những nguyên lý đầu tiên, khoá học miễn phí của chúng tôi, nay đã hoàn chỉnh: 81 bài trong chín phần, từ một câu đố với một photon, qua thuật toán, sửa lỗi và phần cứng, đến những mạch bạn tự chạy. Khoá học dành cho tự học, không cần tài khoản và không cấp chứng chỉ."
---

<div class="stats wide">
<div><strong>81 bài học</strong><span>trong chín phần, khoảng 68 giờ theo thời lượng ước tính của từng bài</span></div>
<div><strong>573 bài tập</strong><span>bảy hoặc tám bài mỗi bài học, từ khởi động đến thử thách, bài nào cũng có lời giải chi tiết</span></div>
<div><strong>88 hình</strong><span>tương tác: thay đổi thí nghiệm và hình sẽ phản hồi</span></div>
<div><strong>347 thuật ngữ</strong><span>trong bảng thuật ngữ, mỗi thuật ngữ có tên tiếng Việt, tên tiếng Anh và bài học giải thích nó</span></div>
</div>

## Khoá học mở đầu bằng một đầu dò không bao giờ kêu

Năm 1986, Philippe Grangier, Gérard Roger và Alain Aspect tại Institut d'Optique ở Orsay cho thấy một photon đơn chiếu vào bộ tách chùm chỉ làm đúng một trong hai đầu dò kêu, một cách ngẫu nhiên. [Bài 1.1](/learn/the-qubit/) bắt đầu từ đó và thêm một bộ tách chùm thứ hai để gộp hai đường đi lại. Khi cả hai đường đều mở và có độ dài bằng nhau, mọi photon đều tới cùng một đầu dò. Đầu dò kia không bao giờ kêu. Chặn một trong hai đường, các photon lọt qua lại rơi ngẫu nhiên, một nửa trong số đó tới chính đầu dò vốn im lặng.

Mở thêm một đường tới đầu dò lại khiến không gì tới được nó. Để giải thích điều đó chỉ cần một ý tưởng mới, biên độ (amplitude), và khoá học dựng mọi thứ khác trên ý tưởng này: trước hết là qubit, cổng và phép đo, rồi đến thuật toán, nhiễu, sửa lỗi, phần cứng, độ phức tạp và mật mã, và cuối cùng là những chương trình chạy trên thiết bị thật.

## Chín phần, phần toán đi trước

<div class="table-wrap" markdown="1">

| Phần | Số bài | Nội dung |
|---|---|---|
| 0. Bộ công cụ toán | 6 | Số phức, vectơ và ký hiệu Dirac, ma trận, tích tensor, xác suất cho phép đo, tính toán khả nghịch |
| 1. Qubit và mạch lượng tử | 12 | Qubit là gì, cổng biến đổi nó ra sao, rối lượng tử liên kết các qubit thế nào, cách đọc và mô phỏng mạch |
| 2. Thuật toán lượng tử | 12 | Từ các bài toán oracle đầu tiên đến Shor, Grover, mô phỏng Hamiltonian và phương pháp biến phân, và tăng tốc dừng lại ở đâu |
| 3. Thông tin lượng tử | 9 | Trạng thái hỗn hợp, nhiễu, kênh lượng tử và entropy |
| 4. Sửa lỗi và chịu lỗi | 14 | Từ mã ba qubit đến mã bề mặt, bộ giải mã, trạng thái ma thuật và mã qLDPC, và cách đọc các thí nghiệm |
| 5. Phần cứng | 9 | Thế nào là một qubit tốt; transmon, ion, nguyên tử trung hoà, photon, spin và qubit tô-pô; đánh giá hiệu năng và hệ điều khiển |
| 6. Độ phức tạp và lý thuyết | 6 | BQP, chặn dưới cho số truy vấn, các thí nghiệm ưu thế lượng tử, QMA, phi lượng tử hoá và các mô hình tính toán khác |
| 7. Mật mã và mạng lượng tử | 6 | Phân phối khoá, mốc thời gian thực tế để phá RSA, mật mã hậu lượng tử, mạng lượng tử và tính toán mù |
| 8. Thực hành | 7 | Viết, biên dịch và chạy chương trình lượng tử trên trình mô phỏng và máy thật |

</div>

Phần 0 dành cho những bạn đã quên bớt đại số tuyến tính. Mỗi bài liệt kê các bài trước mà nó dựa vào, nên bạn có thể quay về bộ công cụ khi một bài chỉ tới đó, và bỏ qua nếu không cần.

## Ba lộ trình qua cùng một bộ bài

Không phải ai cũng cần đủ 81 bài. [Trang khoá học](/learn/) đưa ra ba lộ trình và vẽ từng lộ trình trên bản đồ khoá học.

- **Khám phá**, 14 bài, cho người đọc tò mò có kiến thức đại số phổ thông, muốn hiểu ý tưởng thật.
- **Xây dựng**, 29 bài, cho kỹ sư và sinh viên muốn viết, chạy và lập luận về chương trình lượng tử.
- **Nghiên cứu**, 30 bài, cho người đọc hướng tới các bài báo về thuật toán, sửa lỗi hoặc phần cứng.

## Bài nào cũng được xây theo cùng một cách

Mỗi bài mở đầu bằng một điều có thật, một thí nghiệm, một thiết bị hay một kết quả đã công bố, trước mọi định nghĩa. Một hình tương tác cho bạn tự chạy ý tưởng: gửi photon qua giao thoa kế, đặt một lỗi lên một mã rồi xem các phép kiểm tra sáng lên, hay định tuyến một mạch lên chip. Định nghĩa và kết quả chính nằm trong các khung. Khung "Lỗi thường gặp" sửa những hiểu lầm phổ biến, còn khung "Trong phòng thí nghiệm" cho thấy ý tưởng xuất hiện ở đâu trong nghiên cứu hiện nay.

Tiếp theo là bảy bài tập, tám bài với các bài thuộc bộ công cụ toán. Hai bài khởi động và hai bài thử thách, ở giữa là các bài cốt lõi, và bài nào cũng có lời giải chi tiết để bạn mở ra khi đã sẵn sàng. Một bài trắc nghiệm năm câu giải thích từng đáp án. Danh sách tài liệu đọc thêm chỉ ra các giáo trình và khoá học khác trình bày cùng nội dung, và nói rõ mỗi tài liệu bổ sung được gì. Bạn có thể đánh dấu bài đã học xong; dữ liệu này chỉ lưu trong trình duyệt của bạn.

## Phần cuối chuyển từ giấy sang mã

[Bài 8.1](/learn/first-circuits-in-code/) viết cùng các mạch bằng Qiskit, Cirq và CUDA-Q, và chỉ ra vì sao chúng in ra các chuỗi bit khác nhau. Các bài sau đó biên dịch mạch cho mô hình của một bộ xử lý IBM 156 qubit, giảm ảnh hưởng của nhiễu bằng kỹ thuật giảm thiểu lỗi, chạy vòng lặp biến phân, và đo một trạng thái Bell với thanh sai số trung thực.

Mỗi bài trong bảy bài của Phần 8 có một notebook mở được trên Google Colab. Các notebook chạy trên trình mô phỏng cục bộ, và khi thiết bị cụ thể có ảnh hưởng thì chạy trên FakeFez, mô hình của một bộ xử lý IBM 156 qubit, nên không cần tài khoản. Trong bài chạy trên máy thật, chỉ cần bật một cờ là thí nghiệm được gửi lên phần cứng IBM, dành cho bạn đọc có tài khoản IBM Quantum. [Dự án tổng kết](/learn/capstone-project/) biến tất cả thành một dự án của riêng bạn: một câu hỏi, một ngân sách cho sai số và số lần chạy trước khi chạy bất cứ thứ gì, rồi mô phỏng, mô hình nhiễu, phần cứng, và một báo cáo ngắn.

## Những gì khoá học không cung cấp

- **Chứng chỉ.** Không có tài khoản, điểm số hay chứng chỉ.
- **Người chấm bài.** Lời giải được trình bày đầy đủ, nhưng không ai kiểm tra đáp án của bạn hay đọc báo cáo dự án của bạn.
- **Số liệu thiết bị luôn cập nhật.** Số liệu phần cứng là ảnh chụp tại một thời điểm, và các cỗ máy thay đổi sau vài tháng. Mỗi bài ghi nguồn của số liệu nó trích dẫn, để bạn đối chiếu với dữ liệu mới hơn.

## Khoá học đã được kiểm tra thế nào

Thứ tự và độ sâu của khoá học được đối chiếu với chương trình và giáo trình đại học, gồm MIT 8.370, Stanford CS 259Q và CS 269Q, EPFL CS-308, các khoá học của QuTech (TU Delft), khoá học của John Watrous cho IBM Quantum, bài giảng của Ronald de Wolf và giáo trình của Nielsen và Chuang. Phần giải thích, hình minh hoạ và bài tập là của chúng tôi.

Trình mô phỏng mạch đứng sau các hình tương tác được kiểm thử với những kết quả đã biết. Các kết quả trích trong Phần 8 là đúng những giá trị mà notebook in ra. Trước khi ra mắt, mọi đường dẫn DOI và arXiv trong danh sách đọc thêm đều được kiểm tra, và mọi bài học đều được xem thử trên màn hình cỡ điện thoại.

## Bắt đầu từ đâu

Nếu số phức và ma trận đã hơi xa lạ, hãy bắt đầu với [Bài 0.1](/learn/complex-numbers-and-phase/). Nếu không, hãy bắt đầu với [Bài 1.1](/learn/the-qubit/): hai đường đi cùng mở, và một đầu dò im lặng cho tới khi bạn chặn một trong hai đường.
