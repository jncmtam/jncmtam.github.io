---
title: "Huang nói phải vài thập kỷ. Chip của ông đã nằm trong vòng lặp."
dek: "Trên máy Helios 98 qubit của Quantinuum, một GPU của NVIDIA đọc tín hiệu lỗi của máy ngay trong lúc phép tính đang chạy và quyết định, bảy lần, phép tính nên đi tiếp thế nào. Kết quả còn nhỏ và ở giai đoạn đầu, với những giới hạn thật sự. Nó cũng cho thấy cuộc cạnh tranh tiếp theo trong tính toán lượng tử có thể diễn ra ở đâu."
---

<figure class="wide">
<div class="fig" id="tree" role="img" aria-label="Cây nhị phân bảy tầng rẽ nhánh, toả ra 128 điểm kết thúc, tất cả đều được đánh dấu là đã quan sát được, với một đường đi được tô sáng"><svg></svg></div>
<figcaption><b>Bảy ngã rẽ, 128 đường đi.</b> Mỗi bước T trong bảy bước T của cổng Toffoli kết thúc ở một ngã rẽ: áp thêm một phép hiệu chỉnh hoặc không. GPU giải mã tín hiệu lỗi và chọn hướng. Bảy ngã rẽ hai nhánh tạo ra 2⁷ = 128 đường đi có thể, và đường nào cũng xuất hiện trong các lần chạy được giữ lại (mỗi đường từ 2 đến 19 lần). Đường tô sáng là một lần chạy.</figcaption>
</figure>

<div class="stats wide">
<div><strong>128 / 128</strong><span>đường đi qua phép tính, đường nào cũng quan sát được</span></div>
<div><strong>1.17 ms</strong><span>thời gian giải mã trung vị trên GPU, so với khoảng 40 ms cho một lớp thao tác</span></div>
<div><strong>8 trong 30</strong><span>qubit logic giữ trong 30 qubit dữ liệu, trong khi mã kinh điển cần 72</span></div>
<div><strong>64.6%</strong><span>lần chạy Toffoli cho đầu ra đúng trên các đầu vào thử; đoán ngẫu nhiên đạt 12.5%</span></div>
</div>

## Từ "vài thập kỷ" đến đồng tác giả trong 23 tháng

Tháng 1 năm 2025, Jensen Huang nói rằng chờ 15 năm để có máy tính lượng tử thật sự hữu ích là ước tính sớm, còn 30 năm là ước tính muộn. Cổ phiếu của nhiều công ty lượng tử niêm yết giảm khoảng một phần ba hoặc hơn chỉ trong một ngày. Các ước tính về tổng giá trị thị trường bị mất dao động từ hơn 4 tỉ đô la đến hơn 8 tỉ đô la.

Những gì diễn ra sau đó trông giống một sự đổi hướng. Tại Quantum Day đầu tiên của NVIDIA vào tháng 3 năm 2025, Huang lên sân khấu cùng lãnh đạo các công ty lượng tử, đùa rằng ông mời họ tới "để giải thích vì sao ông sai". Tháng 9, quỹ đầu tư mạo hiểm của NVIDIA tham gia vòng gọi vốn 600 triệu đô la định giá Quantinuum ở mức 10 tỉ đô la trước khi nhận vốn mới, gấp đôi mức định giá tháng 1 năm 2024. Tháng 10, NVQLink ra mắt, một kết nối để nối bộ xử lý lượng tử với hệ thống GPU của NVIDIA, cùng 17 nhà chế tạo máy lượng tử và chín phòng thí nghiệm khoa học. Một tháng sau, hơn mười trung tâm siêu máy tính, phần lớn ở châu Âu và châu Á, cho biết sẽ dùng nó.

<ol class="timeline">
<li><time>01/2025</time><span>Huang ước tính máy tính lượng tử hữu ích còn 15 đến 30 năm nữa; cổ phiếu lượng tử giảm mạnh</span></li>
<li><time>20/03/2025</time><span>Quantum Day đầu tiên của NVIDIA tại GTC</span></li>
<li><time>04/09/2025</time><span>Quantinuum gọi vốn 600 triệu đô la với định giá 10 tỉ đô la trước vốn mới; NVentures tham gia</span></li>
<li><time>28/10/2025</time><span>NVQLink ra mắt cùng 17 nhà chế tạo máy lượng tử và 9 phòng thí nghiệm</span></li>
<li><time>11/2025</time><span>Các trung tâm siêu máy tính ở châu Âu, châu Á và nơi khác dùng NVQLink</span></li>
<li class="now"><time>1–2/12/2026</time><span>Quantinuum và NVIDIA công bố phép tính logic được GPU giải mã theo thời gian thực trên Helios</span></li>
</ol>

Những thị trường dựa trên lời hứa dài hạn vay niềm tin từ người có vẻ hiểu rõ nhất. Tháng 1 năm 2025, tiếng nói đó bảo "vài thập kỷ", và tiền rút đi. Giờ đây kỹ sư của chính công ty ấy là đồng tác giả của một kết quả tính toán lượng tử, và điều đó cũng sẽ làm tâm lý thị trường dịch chuyển. Vì vậy các chi tiết dưới đây quan trọng hơn dòng tít.

## GPU đưa ra bảy quyết định trực tiếp, nhanh hơn hẳn nhịp của máy

Helios lưu mỗi qubit trong một ion bẫy. Qubit rất dễ hỏng, nên các máy có sửa lỗi trải mỗi đơn vị thông tin ra một nhóm qubit và liên tục đo nhóm đó để tìm hư hỏng mà không đọc bản thân thông tin. Các phép đo ấy là manh mối. Biến chúng thành kết luận về chỗ hỏng là một công việc tính toán cổ điển gọi là giải mã, và một kết luận đến muộn thì vô dụng, vì máy đã mang lỗi đi tiếp.

Phép thử là một cổng Toffoli logic, một thao tác ba qubit nằm ở trung tâm của số học lượng tử, chạy trên các qubit được bảo vệ bằng mã sửa lỗi. Qubit được bảo vệ không thực hiện trực tiếp được bảy bước T của cổng này. Mỗi bước tiêu thụ một "trạng thái ma thuật" (magic state) được chuẩn bị trong một mã thứ hai (mã bảy qubit của Steane), và mỗi bước kết thúc ở một ngã rẽ, nơi máy phải quyết định có áp thêm một phép hiệu chỉnh hay không. Nhánh đúng phụ thuộc vào việc giải mã đúng tín hiệu lỗi. Việc giải mã đó chạy trên một hệ thống NVIDIA Grace Hopper nối với Helios, dùng thuật toán BP+OSD trong thư viện CUDA-Q QEC của NVIDIA.

Hãy hình dung một chiếc GPS phải đọc tình hình giao thông và chọn rẽ trái hay phải trước khi xe tới mỗi giao lộ trong bảy giao lộ. Như vậy có 128 lộ trình khả dĩ, và trong các lần chạy được giữ lại, cả 128 lộ trình đều được đi qua.

Trên cả bốn thí nghiệm trong bài báo, 61,428 lần gọi bộ giải mã có thời gian trung vị 1.17 ms. Một lớp thao tác trên Helios mất khoảng 40 ms, mốc mà các tác giả dùng để so sánh. Ngay cả lần gọi chậm nhất, 34.17 ms sau bước T thứ năm của cổng Toffoli, vẫn nằm dưới mốc đó.

<figure>
<div class="bars" id="bars" role="img" aria-label="Thời gian giải mã trên GPU cho mỗi lần gọi: trung vị 1.17 ms, phân vị 95 là 6.99 ms, phân vị 99 là 11.54 ms, chậm nhất 34.17 ms, so với 40 ms cho một lớp thao tác trên Helios"></div>
<figcaption><b>Thời gian giải mã trên GPU cho mỗi lần gọi, tính bằng mili giây.</b> Chỉ tính phần xử lý trên GPU: tạo manh mối lỗi, giải mã và trả kết quả. Thời gian chuyển kết quả đo từ Helios sang GPU không được tính. 61,428 lần gọi trên 31,600 lần chạy hoàn tất.</figcaption>
</figure>

## Tám qubit logic từ 30 qubit, trong khi mã kinh điển cần 72

Lớp bảo vệ chính đến từ mã Bring, một mã bề mặt hyperbolic vẽ trên một mặt có bốn lỗ, được lát bằng mười hai hình ngũ giác, năm hình gặp nhau ở mỗi đỉnh. 30 cạnh của nó mang 30 qubit dữ liệu, 22 phép kiểm tra độc lập theo dõi chúng, và cùng nhau chúng giữ 8 qubit logic ở khoảng cách mã 3.

<figure class="codes">
<div><div class="dots" id="bring"></div><p><b>Mã Bring.</b> 30 qubit dữ liệu giữ 8 qubit logic.</p></div>
<div><div class="dots surf" id="surf"></div><p><b>Mã bề mặt xoay.</b> 72 qubit dữ liệu cho cùng 8 qubit logic, mỗi qubit chín qubit dữ liệu.</p></div>
</figure>

Mã bề mặt xoay mà phần lớn các lộ trình phát triển giả định dùng 9 qubit dữ liệu cho mỗi qubit logic ở khoảng cách 3, nên 8 qubit logic sẽ cần 72. Phép so sánh này do chúng tôi tự tính và chỉ đếm qubit dữ liệu. Các mã đặc hơn tiết kiệm phần cứng, đó là lý do IBM cũng xây kế hoạch quanh chúng. Chúng cũng khó giải mã hơn, và đó là việc mà GPU được đưa vào để làm.

## Các cột mốc trước giữ cho một bộ nhớ sống sót; lần này là một phép tính

Giải mã thời gian thực không phải điều mới. Những kết quả mang tính cột mốc trước đây bảo vệ thông tin được lưu trữ. Ở đây, câu trả lời của bộ giải mã được đưa ngược vào một phép tính đang chạy, dùng một bộ thao tác phổ dụng, điều mà Quantinuum gọi là phép tính lượng tử chịu lỗi đầu tiên nhờ giải mã GPU theo thời gian thực.

| Kết quả | Công bố | Đối tượng được bảo vệ | Tốc độ giải mã | Tình trạng |
|---|---|---|---|---|
| Google, chip Willow | 12/2024 | Một bộ nhớ lượng tử, mã bề mặt khoảng cách 5, tới một triệu chu kỳ | Độ trễ trung bình 63 µs; chu kỳ 1.1 µs | Đã bình duyệt, Nature |
| IBM, với FPGA của AMD | 10/2025 | Bộ nhớ cho mã gross [[144,12,12]] | Dưới 1 µs mỗi chu kỳ, thiết kế nguyên mẫu | Bản thảo |
| **Quantinuum, với GPU của NVIDIA** | **12/2026** | **Một phép tính logic với bảy quyết định trực tiếp** | **Trung vị 1.17 ms, phía GPU** | **Bản thảo** |

Không thể so sánh tốc độ giữa các hàng. Chip siêu dẫn chạy một chu kỳ sửa lỗi trong khoảng một micro giây; ion bẫy chậm hơn chừng một nghìn lần, nên chấp nhận được thời gian giải mã cỡ mili giây.
{: .note }

## Cuộc cạnh tranh có thể nằm ở vòng lặp không kém gì ở qubit

Mọi máy tính lượng tử, dù qubit làm bằng gì, đều sẽ cần một máy cổ điển bên cạnh làm công việc này, nhanh hơn và ở quy mô lớn hơn mỗi năm. Điều đó cho phép NVIDIA đứng ngoài cuộc tranh luận xem loại qubit nào sẽ thắng. Ion bẫy, mạch siêu dẫn, nguyên tử trung hoà và quang tử đều có mặt trong số các đối tác NVQLink, và bộ giải mã trong thí nghiệm này chạy trên CUDA-Q, phần mềm lượng tử của NVIDIA.

Ai từng chứng kiến CUDA trở thành công cụ mặc định của nghiên cứu AI sẽ nhận ra nước đi này: đến sớm với phần mềm, rồi để cả hệ sinh thái xây trên đó. Liệu điều đó có lặp lại trong lĩnh vực lượng tử hay không vẫn là câu hỏi mở. Dù vậy, hai công ty đã công khai mục tiêu năm 2029 cho các máy chịu lỗi cỡ lớn nay đều đã trình diễn bộ giải mã trên phần cứng của hai hãng chip đối thủ. Quantinuum, dự kiến ra máy Apollo vào năm 2029, trình diễn giải mã thời gian thực trên GPU của NVIDIA, và quỹ đầu tư của NVIDIA là nhà đầu tư của họ. IBM, đặt mục tiêu năm 2029 cho Starling với 200 qubit logic chạy 100 triệu cổng, làm nguyên mẫu bộ giải mã Relay-BP trên FPGA của AMD. Cả hai mốc thời gian đều là mục tiêu của công ty, chưa phải lịch trình chắc chắn.

Số qubit chiếm các dòng tít. Cuộc cạnh tranh quanh vòng lặp cổ điển bao bọc các qubit thì lặng lẽ hơn, và nó có thể quyết định giá trị của ngành này cuối cùng sẽ nằm ở đâu.

## Những gì kết quả chưa cho thấy

<div class="callout" markdown="1">

- **Một mã nhỏ.** Khoảng cách 3 là khoảng cách nhỏ nhất sửa được một lỗi đơn bất kỳ. Máy hữu ích cần các mã lớn hơn nhiều, và việc giải mã khó dần khi mã lớn lên.
- **Độ chính xác khiêm tốn.** Cổng Toffoli khớp bảng chân trị trong 64.6% số lần chạy, chỉ thử trên các đầu vào thuộc cơ sở tính toán, nên đây chưa phải độ trung thực quá trình đầy đủ.
- **Hậu chọn lọc.** 1,205 trong 1,600 lần chạy Toffoli được giữ lại. Số còn lại bị loại do rò rỉ hoặc do khâu chuẩn bị trạng thái ma thuật bị gắn cờ.
- **Một phần xử lý sau.** Kết quả đọc cuối cùng được giải mã sau khi chạy xong. Bộ giải mã dùng 254 mô hình lỗi giữa mạch và 128 mô hình lỗi cuối mạch được biên dịch từ trước; các tác giả nói các thí nghiệm sau phải tạo chúng ngay trong lúc chạy.
- **Mili giây, tính phía GPU.** Số liệu thời gian không gồm việc truyền dữ liệu. Chúng phù hợp với ion bẫy, không phù hợp với máy siêu dẫn có chu kỳ một micro giây.
- **Hai con số cần đọc kỹ.** Con số "lỗi thấp hơn 15 lần" đến từ một phép đo chuẩn riêng chỉ gồm cổng Clifford (từ 10.79% xuống 0.719% mỗi lớp) với phép hiệu chỉnh áp dụng sau khi đọc. Mức tăng độ trung thực khối Toffoli từ 0.6% lên 54.9% một phần phản ánh việc ghi sổ khung Pauli, không chỉ riêng sửa lỗi.
- **Ai viết.** Một bản thảo, chưa qua bình duyệt, của các tác giả Quantinuum và NVIDIA cùng một tác giả từ Perimeter Institute. Quỹ đầu tư của NVIDIA là nhà đầu tư của Quantinuum. Điều này phổ biến trong nghiên cứu công nghiệp, và đó là lý do việc lặp lại độc lập quan trọng.

</div>

## Điều gì sẽ khiến chúng tôi đổi ý

Bài báo khép kín một vòng lặp thật trên một máy nhỏ. Đây là những kết quả sẽ cho thấy nó mở rộng được:

- Cùng vòng lặp đó ở khoảng cách mã lớn hơn, với khâu giải mã vẫn theo kịp.
- Độ trễ trọn vòng, từ phép đo tới phép hiệu chỉnh được áp dụng, được công bố và kéo xuống cỡ micro giây.
- Các mô hình lỗi được tạo ngay trong lúc chạy thay vì biên dịch trước.
- Một nhóm ngoài hai công ty lặp lại được kết quả, và bài báo qua bình duyệt.

## Nguồn

1. Brown et al., [Real-time decoding of quantum kirigami for fast computation with a high-rate code](https://arxiv.org/abs/2612.02257), arXiv:2612.02257, bản thảo, 1/12/2026
2. Quantinuum, [thông cáo](https://www.quantinuum.com/press-releases/quantinuum-demonstrates-first-fault-tolerant-quantum-computation-enabled-by-real-time-gpu-decoding), 2/12/2026
3. PostQuantum, [phân tích độc lập và số liệu thời gian](https://postquantum.com/engineering-news/quantinuum-gpu-decoding-helios/), 12/2026
4. Quantum Computing Report, [tin về kết quả](https://quantumcomputingreport.com/quantinuum-demonstrates-real-time-gpu-decoded-universal-fault-tolerant-computation-on-98-qubit-helios-processor/), 12/2026
5. Axios, [phát biểu của Huang và đợt bán tháo](https://www.axios.com/2025/01/08/quantum-computing-stock-nvidia-jensen-huang), 8/1/2025
6. Bloomberg, [cổ phiếu lượng tử giảm](https://www.bloomberg.com/news/articles/2025-01-08/quantum-computing-stocks-drop-as-nvidia-ceo-sees-use-years-away), 8/1/2025
7. Fortune, [Quantum Day tại GTC](https://fortune.com/2025/03/21/nvidia-jensen-huang-quantum-computing-stocks-gtc-rigetti-dwave-ionq/), 21/3/2025
8. NVIDIA, [GTC 2025 Quantum Day](https://blogs.nvidia.com/blog/gtc-2025-quantum-day), 3/2025
9. The Quantum Insider, [vòng gọi vốn 600 triệu đô la của Quantinuum](https://thequantuminsider.com/2025/09/04/honeywell-announces-600-million-capital-raise-for-quantinuum-at-10-billion-pre-money-equity-valuation-to-advance-quantum-computing-at-scale/), 4/9/2025
10. NVIDIA, [ra mắt NVQLink](https://nvidianews.nvidia.com/news/nvidia-nvqlink-quantum-gpu-computing), 28/10/2025
11. NVIDIA, [các trung tâm siêu máy tính dùng NVQLink](https://nvidianews.nvidia.com/news/scientific-supercomputing-centers-nvqlink-grace-blackwell-quantum-processors), 11/2025
12. Google Quantum AI, [Quantum error correction below the surface code threshold](https://www.nature.com/articles/s41586-024-08449-y), Nature 638, 12/2024
13. IBM, [Real-time decoding of the gross code memory with FPGAs](https://arxiv.org/abs/2510.21600), arXiv:2510.21600, 10/2025
14. IBM, [bộ giải mã Relay-BP](https://www.ibm.com/quantum/blog/relay-bp-error-correction-decoder), blog IBM Quantum
15. IBM, [con đường tới Starling](https://www.ibm.com/quantum/blog/large-scale-ftqc), blog IBM Quantum, 6/2025

Số liệu thị trường là số liệu được công bố tại thời điểm đó và không phải lời khuyên đầu tư.
{: .note }
