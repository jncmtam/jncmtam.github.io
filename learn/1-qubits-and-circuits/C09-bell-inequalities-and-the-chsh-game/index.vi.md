---
title: Bất đẳng thức Bell và trò chơi CHSH
dek: "Năm 2015, một nhóm ở Delft làm rối hai electron nằm trong hai viên kim cương cách nhau 1.3 km và đặt cho mỗi electron một câu hỏi chọn ngẫu nhiên, quá muộn để bất kỳ tín hiệu nào đi với tốc độ ánh sáng kịp truyền giữa chúng. Các câu trả lời khớp và lệch nhau theo một khuôn mẫu mà không kế hoạch nào lập sẵn tạo ra được. Bài này biến định lý năm 1964 của John Bell thành một trò chơi hai người, chứng minh rằng người chơi cổ điển thắng tối đa 75% số ván, và cho thấy một cặp Bell dùng chung thắng khoảng 85%."
keywords: ["định lý Bell", "bất đẳng thức Bell", "CHSH", "trò chơi CHSH", "trò chơi phi định xứ", "biến ẩn định xứ", "chủ nghĩa hiện thực định xứ", "cận Tsirelson", "không kẽ hở", "Delft", "Aspect", "Clauser", "độc lập thiết bị", "E91", "Nobel 2022"]
before: "Bài 1.6 cho các cặp Bell và quy tắc khớp nhau cos²(Θ/2), và Bài 1.3 cho phép đo theo một trục bất kỳ. Bài 0.5 giúp với các thanh sai số."
objectives:
  - Phát biểu luật chơi CHSH và chứng minh rằng không chiến lược nào không dùng rối lượng tử thắng quá 75% số ván
  - Tính khả năng thắng của một chiến lược dùng chung một cặp Bell, và tìm các góc đạt khoảng 85%
  - Giải thích một phép thử Bell loại bỏ điều gì, dựa trên những giả định nào, và vì sao không thể dùng nó để truyền tín hiệu
  - Mô tả cách các thí nghiệm không kẽ hở năm 2015 được dựng lên, và cách phép thử Bell giờ được dùng như công cụ
reading:
  - ref: bell-1964
    where: "Bài báo, sáu trang"
    why: "Định lý gốc của Bell, truy cập mở. Mục 2 dựng mô hình biến ẩn định xứ mà trò chơi loại bỏ."
  - ref: chsh-1969
    where: "Bài báo"
    why: "Bất đẳng thức ở dạng các thí nghiệm sử dụng, với bốn thiết lập của bài này."
  - ref: hensen-2015
    where: "Bài báo và Hình 1"
    why: "Thí nghiệm ở Delft: bố trí ba phòng thí nghiệm, cách định thời đóng kẽ hở định xứ, và phần thống kê."
  - ref: aspect-1982
    where: "Bài báo"
    why: "Thí nghiệm ở Orsay chuyển đổi thiết lập đo trong lúc photon đang bay."
  - ref: watrous-basics
    where: "Bài 4, Entanglement in action"
    why: "Trò chơi CHSH được phát biểu và phân tích đúng như trong bài này, kèm chứng minh cho chiến lược lượng tử."
quiz:
  - q: "Trong trò chơi CHSH, khả năng thắng cao nhất của một chiến lược không dùng rối lượng tử là bao nhiêu?"
    options: ["50%", "75%", "85.4%", "100%"]
    answer: 1
    why: "Mọi bảng đáp án cố định đều thua ít nhất một trong bốn cặp câu hỏi, nên nó thắng tối đa 3 trên 4. Tính ngẫu nhiên dùng chung chỉ chọn ngẫu nhiên một bảng."
  - q: "Khả năng thắng cao nhất với một cặp Bell dùng chung là bao nhiêu?"
    options: ["75%", "Khoảng 80%", "100%", "Khoảng 85.4%, tức $\\cos^2 22.5°$"]
    answer: 3
    why: "Với các góc tốt nhất, mỗi cặp câu hỏi thắng với xác suất $\\cos^2 22.5° \\approx 0.854$. Tsirelson chứng minh rằng không chiến lược lượng tử nào làm tốt hơn."
  - q: "Vì sao các số ngẫu nhiên dùng chung, thoả thuận trước trò chơi, không thể vượt 75%?"
    options: ["Có thể, nếu có đủ nhiều", "Luật chơi cấm số ngẫu nhiên", "Mỗi giá trị ngẫu nhiên chỉ chọn một bảng cố định, và trung bình của các bảng không tốt hơn bảng tốt nhất", "Vì trọng tài có thể nhìn thấy chúng"]
    answer: 2
    why: "Khi tính ngẫu nhiên dùng chung đã cố định, cả hai người chơi theo một bảng cố định. Khả năng thắng là trung bình trên các bảng, mỗi bảng tối đa 3 trên 4."
  - q: "Một phép thử Bell như thí nghiệm ở Delft loại bỏ điều gì?"
    options: ["Mọi cách giải thích trong đó mỗi hạt mang sẵn đáp án, cố định trước khi có câu hỏi, và không bị ảnh hưởng bởi câu hỏi ở xa", "Mọi tín hiệu đi chậm hơn ánh sáng", "Cơ học lượng tử", "Sự tồn tại của rối lượng tử"]
    answer: 0
    why: "Những kế hoạch định xứ như vậy chính là các bảng đáp án, và tỉ lệ thắng đo được cao hơn mức mà mọi bảng đạt được."
  - q: "Alice có thể dùng qubit đã đo của mình trong chiến lược lượng tử để gửi thông điệp cho Bob không?"
    options: ["Có, bằng cách chọn trục đo", "Có, nhưng chỉ một bit mỗi ván", "Chỉ khi họ thắng ván đó", "Không: đáp án của Bob là một đồng xu công bằng, bất kể Alice làm gì"]
    answer: 3
    why: "Đây là kết quả không truyền tín hiệu của Bài 1.6. Các tương quan chỉ thấy được khi so hai bản ghi với nhau."
---

Năm 2015, một nhóm do Ronald Hanson dẫn đầu tại QuTech ở Delft tiến hành một thí nghiệm trải rộng trên ba phòng thí nghiệm trong khuôn viên đại học. Hai phòng, cách nhau 1.3 km, mỗi phòng giữ một electron bị bẫy trong một khuyết tật của một viên kim cương nhỏ. Photon từ hai electron gặp nhau ở phòng thí nghiệm thứ ba, và khi đúng cặp đầu dò kêu lên, người ta biết hai electron đã rối với nhau. Sau đó mỗi phòng thí nghiệm ở xa chọn một phép đo ngẫu nhiên, bằng một bộ sinh số ngẫu nhiên tốc độ cao, và đo electron của mình. Mỗi phép đo kết thúc trước khi một tín hiệu đi với tốc độ ánh sáng có thể mang lựa chọn của phòng bên kia băng qua khuôn viên.
{: .lead-in }

Qua 245 ván, các kết quả khớp và lệch nhau theo một khuôn mẫu được tóm lại bằng một con số, mà mọi kế hoạch electron có thể mang theo đều giữ ở mức 2 hoặc thấp hơn. Họ đo được $2.42 \pm 0.20$. Nếu các electron đi theo một kế hoạch, một kết quả cao hơn ngưỡng tới mức này chỉ xuất hiện với xác suất khoảng 4%. Các nhóm ở Vienna và Boulder báo cáo những phép thử tương tự với photon chỉ trong vài tháng. Năm 2022, Alain Aspect, John Clauser và Anton Zeilinger cùng nhận giải Nobel Vật lý cho những thí nghiệm dẫn tới các kết quả này.

Con số này đến từ một định lý John Bell công bố năm 1964, biến lập luận của Einstein, Podolsky và Rosen thành một thứ đo được. Bài này phát biểu nó thành một trò chơi cho hai người, chứng minh giới hạn, và cho thấy một cặp Bell vượt qua giới hạn đó thế nào.

## Trò chơi

Alice và Bob chơi cùng một đội với nhau, đấu với một trọng tài. Họ có thể gặp nhau từ trước và thoả thuận bất cứ điều gì họ muốn. Sau đó họ bị tách ra và không thể liên lạc. Trong mỗi ván:

1. Trọng tài chọn hai bit ngẫu nhiên, $x$ cho Alice và $y$ cho Bob, mỗi bit bằng 0 hoặc 1 với khả năng như nhau.
2. Alice trả lời bằng một bit $a$, chỉ biết $x$. Bob trả lời bằng một bit $b$, chỉ biết $y$.
3. Họ thắng ván đó nếu $a \oplus b = x \cdot y$.

Nói bằng lời: họ nên đưa ra cùng một đáp án, trừ khi cả hai cùng được hỏi 1, khi đó đáp án của họ phải khác nhau. Trò chơi mang tên CHSH theo John Clauser, Michael Horne, Abner Shimony và Richard Holt, những người năm 1969 viết lại bất đẳng thức của Bell thành dạng các thí nghiệm sử dụng, và trò chơi này chính là bất đẳng thức đó trong một hình thức khác.

## Không kế hoạch nào thắng quá ba ván trên bốn

Một kế hoạch của Alice là một bảng: đáp án $a_0$ của cô khi được hỏi 0 và $a_1$ khi được hỏi 1. Kế hoạch của Bob là $b_0$ và $b_1$. Để thắng mọi ván, cả bốn điều kiện phải cùng đúng:

$$ a_0 \oplus b_0 = 0, \qquad a_0 \oplus b_1 = 0, \qquad a_1 \oplus b_0 = 0, \qquad a_1 \oplus b_1 = 1. $$

Kết hợp cả bốn vế trái bằng phép OR loại trừ. Mỗi biến $a_0, a_1, b_0, b_1$ xuất hiện đúng hai lần, và bất kỳ thứ gì XOR với chính nó đều bằng 0, nên kết quả bằng 0. Các vế phải kết hợp thành $0 \oplus 0 \oplus 0 \oplus 1 = 1$. Bốn điều kiện mâu thuẫn với nhau, nên mọi bảng đều thua ít nhất một trong bốn cặp câu hỏi và thắng tối đa 3 ván trên 4. "Luôn trả lời 0" đạt được mức đó.

Tính ngẫu nhiên có giúp được không? Alice và Bob có thể dùng chung một danh sách số ngẫu nhiên và dùng chúng để chọn đáp án. Nhưng khi các số ngẫu nhiên đã cố định, mỗi người chơi đang theo một bảng. Tính ngẫu nhiên dùng chung chỉ chọn ngẫu nhiên một bảng, và trung bình của các bảng mà mỗi bảng thắng tối đa $\frac34$ thì cũng thắng tối đa $\frac34$.

::: result Giới hạn cổ điển
Mọi chiến lược cho trò chơi CHSH trong đó đáp án của mỗi người chơi chỉ phụ thuộc vào câu hỏi của chính họ và vào thông tin dùng chung từ trước đều thắng với xác suất tối đa $\frac34$.
:::

Đây là định lý Bell. Một "kế hoạch" bao gồm mọi cách giải thích trong đó mỗi hạt mang theo đáp án của nó, dù thông tin ẩn phức tạp đến đâu và được thiết lập thế nào, miễn là đáp án không phụ thuộc vào câu hỏi được đặt ở đầu xa. Các nhà vật lý gọi những cách giải thích như vậy là **lý thuyết biến ẩn định xứ** (local hidden-variable theories). EPR đã lập luận rằng các hạt phải mang sẵn đáp án; trò chơi cho thấy nếu chúng làm vậy, chúng không thể thắng quá 75%.

## Một cặp Bell dùng chung thắng khoảng 85%

Giờ cho Alice và Bob dùng chung trạng thái Bell $\ket{\Phi^+}$ trước khi bị tách ra, mỗi người một qubit. Khi được hỏi, mỗi người đo qubit của mình theo một trục trong mặt phẳng $x$-$z$ của mặt cầu Bloch tuỳ theo câu hỏi, và trả lời 0 cho đầu gần của trục, 1 cho đầu xa. Bài 1.6 đã cho quy tắc của kết quả: nếu trục của Alice và trục của Bob cách nhau một góc $\Theta$ trên mặt cầu,

$$ P(\text{cùng đáp án}) = \cos^2\frac{\Theta}{2}. $$

Mỗi cặp câu hỏi cần đáp án giống nhau hoặc khác nhau, nên việc cần làm là chọn bốn trục, $A_0, A_1$ của Alice và $B_0, B_1$ của Bob, sao cho ba cặp cần khớp nằm gần nhau và một cặp cần khác nằm xa nhau. Đặt chúng trên vòng tròn cách nhau 45°, theo thứ tự $A_0, B_0, A_1$ đi một chiều và $B_1$ ở phía bên kia của $A_0$:

$$ A_0 = 0°, \qquad A_1 = 90°, \qquad B_0 = 45°, \qquad B_1 = -45°. $$

Khi đó $A_0$ và $B_0$, $A_0$ và $B_1$, $A_1$ và $B_0$ đều cách nhau 45°, và các đáp án khớp nhau với xác suất $\cos^2 22.5° \approx 0.854$. $A_1$ và $B_1$ cách nhau 135°, nên các đáp án khớp nhau với xác suất $\cos^2 67.5° \approx 0.146$ và khác nhau với xác suất $0.854$, đúng như cặp đó cần.

::: result Chiến lược lượng tử
Dùng chung $\ket{\Phi^+}$ và đo theo các trục ở trên sẽ thắng mỗi cặp câu hỏi, và do đó mỗi ván, với xác suất

$$ \cos^2 22.5° = \frac{2 + \sqrt2}{4} \approx 0.854. $$
:::

<figure class="wg-fig">
<div class="wg" data-widget="chsh"><p class="wg-alt">Trò chơi CHSH tương tác. Ở chế độ bảng đáp án, các nút đặt đáp án của Alice cho từng câu hỏi trong hai câu hỏi của cô và của Bob cho từng câu hỏi của anh, và một sơ đồ cho thấy hai bảng. Ở chế độ cặp Bell, các thanh trượt đặt bốn góc đo, hai góc của Alice và hai góc của Bob, vẽ thành các mũi tên trong mặt phẳng x-z của mặt cầu Bloch. Bốn ô cho thấy khả năng thắng với mỗi cặp câu hỏi, và một thanh cho thấy khả năng thắng tổng thể so với các mốc 75 phần trăm, giới hạn của bảng đáp án, và 85.4 phần trăm. Các nút chơi một ván hoặc 1,000 ván và báo tỉ lệ thắng kèm thanh sai số.</p></div>
<figcaption><b>Tự thử.</b> Chơi 1,000 ván với các góc ban đầu, rồi bấm <i>Góc tốt nhất</i> và chơi lại. Chuyển sang <i>Bảng đáp án</i> và tìm một bảng thắng cả bốn ô. Quay lại chế độ cặp Bell, kéo các góc của Bob ra xa giá trị tốt nhất và xem ô nào bị ảnh hưởng.</figcaption>
</figure>

## Vì sao là 85% mà không phải 100%

Người chơi lượng tử thắng thường xuyên hơn mức mọi kế hoạch cho phép, nhưng không phải luôn luôn. Năm 1980, Boris Tsirelson chứng minh rằng không chiến lược lượng tử nào, với bất kỳ trạng thái rối và bất kỳ phép đo nào, thắng trò chơi CHSH với xác suất trên $\cos^2 22.5°$. Các thí nghiệm thường báo cáo đại lượng CHSH

$$ S = E_{00} + E_{01} + E_{10} - E_{11}, $$

trong đó $E_{xy}$ là trung bình của $(-1)^{a \oplus b}$ với các câu hỏi $x, y$: $+1$ khi các đáp án luôn khớp, $-1$ khi chúng luôn khác nhau. Bài tập 6 cho thấy khả năng thắng là $\frac12 + \frac{S}{8}$. Các kế hoạch cho $S \le 2$, cơ học lượng tử cho phép tới $2\sqrt2 \approx 2.83$, và một chiến lược thắng mọi ván sẽ cần $S = 4$. Giá trị $S = 2.42$ của Delft tương ứng với thắng khoảng 80% số ván.

Vì sao trần nằm ở đó là một câu hỏi sâu hơn vẻ bề ngoài. Năm 1994, Sandu Popescu và Daniel Rohrlich mô tả một chiếc hộp tưởng tượng thắng mọi ván mà vẫn không thể dùng để gửi thông điệp, nên riêng việc không thể truyền tín hiệu không giải thích được con số 85%. Giới hạn này đến từ cấu trúc của cơ học lượng tử, và nguyên lý đơn giản nào chỉ ra nó vẫn đang được nghiên cứu. Điều chắc chắn là thứ tự của ba con số: các kế hoạch đạt 75%, cặp Bell đạt 85%, và chưa từng thấy thứ gì tồn tại trong tự nhiên đạt cao hơn.

## Phép thử Bell loại bỏ điều gì, và không loại bỏ điều gì

Trò chơi chứng minh một điều về mọi lý thuyết, không chỉ cơ học lượng tử. Nếu tỉ lệ thắng đo được trên 75%, thì ít nhất một trong các giả định đứng sau giới hạn cổ điển là sai:

- **Đáp án cố định từ trước.** Kết quả của mỗi hạt cho mỗi câu hỏi có thể được định sẵn trước khi câu hỏi được đặt ra, bởi thông tin hạt mang theo.
- **Tính định xứ** (locality). Đáp án của một hạt không phụ thuộc vào câu hỏi được đặt cho hạt kia ở nơi xa cùng thời điểm.
- **Tự do chọn câu hỏi.** Các câu hỏi không tương quan với thông tin ẩn, như sẽ xảy ra nếu các bộ sinh số ngẫu nhiên và các hạt được sắp đặt bởi một nguyên nhân chung.

Cơ học lượng tử từ bỏ giả định đầu tiên: các đáp án không tồn tại cho tới khi phép đo được thực hiện. Một số cách diễn giải giữ các đáp án xác định với cái giá là một cơ chế phi định xứ, vốn vẫn không thể dùng để truyền tín hiệu. Không cách diễn giải nào giữ được cả ba.

Các thí nghiệm trước năm 2015 còn để lại những khe hở, gọi là kẽ hở (loophole). Phép thử năm 1972 của Stuart Freedman và John Clauser ở Berkeley đặt các bộ phân tích trước khi photon được phát ra, nên về nguyên tắc một tín hiệu chậm có thể đã điều phối các đáp án. Nhóm của Alain Aspect ở Orsay chuyển đổi thiết lập trong lúc photon đang bay vào năm 1982, nhưng các đầu dò của họ bỏ sót phần lớn photon, để ngỏ khả năng các photon được phát hiện là một mẫu không đại diện. Các thí nghiệm năm 2015 đóng cả hai khe hở trong cùng một lần chạy: Delft bằng cách ghi nhận đáp án của mọi electron và nhờ khoảng cách cùng cách định thời, còn các nhóm Vienna và Boulder bằng các đầu dò photon hiệu suất rất cao. Giả định thứ ba, tự do lựa chọn, không thí nghiệm nào đóng được hoàn toàn; nó chỉ có thể được đẩy lùi, chẳng hạn bằng cách để ánh sáng từ các ngôi sao xa hoặc lựa chọn của những tình nguyện viên chọn câu hỏi.

::: pitfall "Một phép thử Bell cho thấy tín hiệu đi nhanh hơn ánh sáng"
Đáp án của mỗi người chơi khi đứng riêng là những đồng xu công bằng, bất kể người kia được hỏi gì, Bài 1.6. Các tương quan chỉ xuất hiện khi so hai danh sách với nhau, việc đòi hỏi một thông điệp thông thường. Phép thử Bell loại bỏ các kế hoạch định xứ; nó không tạo ra một kênh nhanh hơn ánh sáng.
:::

::: pitfall "85% chỉ hơn 75% một chút, nên có thể là may mắn"
Qua 1,000 ván, sai số chuẩn của một tỉ lệ thắng gần 0.85 là khoảng $\sqrt{0.85 \times 0.15 / 1000} \approx 0.011$. Khoảng cách khoảng 0.10 là chín lần sai số chuẩn. Hình tương tác cho bạn kiểm tra một bảng đạt 85% do may mắn thường xuyên tới đâu: trên thực tế là không bao giờ.
:::

::: pitfall "Định lý Bell chứng minh cơ học lượng tử là ngẫu nhiên, và chỉ vậy thôi"
Nó nói nhiều hơn thế: không mô hình nào với đáp án do các hạt mang theo, dù tất định hay ngẫu nhiên, tái tạo được các tương quan, trừ khi đáp án có thể phụ thuộc vào câu hỏi ở xa. Riêng tính ngẫu nhiên, được dùng chung từ trước, chính là thứ mà giới hạn cổ điển đã bao gồm.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Phép thử Bell giờ là một công cụ. Năm 1991, Artur Ekert đề xuất một sơ đồ phân phối khoá trong đó Alice và Bob kiểm tra các cặp dùng chung bằng một phép thử Bell: một điểm số đủ cao chứng minh rằng không kẻ nghe lén nào giữ bản sao đáp án của họ, bất kể thiết bị họ được bán là gì. Ý tưởng này phát triển thành mật mã **độc lập thiết bị** (device-independent) và sinh số ngẫu nhiên có chứng nhận, trong đó tính an toàn dựa trên mức vi phạm Bell đo được thay vì niềm tin vào phần cứng. Bài 7.2 trình bày chủ đề này.

Trên các bộ xử lý lượng tử, một phép thử CHSH là cách trình diễn nhanh rằng hai qubit thực sự rối với nhau, và điểm số của nó là một phép kiểm tra tiện lợi cho cổng hai qubit. Nhiều nền tảng đám mây đưa nó vào nhóm những mạch hướng dẫn đầu tiên.
:::

## Tóm tắt

- Trong trò chơi CHSH, Alice nhận $x$, Bob nhận $y$, và họ thắng khi $a \oplus b = x \cdot y$.
- Không bảng đáp án cố định nào thắng cả bốn cặp câu hỏi, vì bốn điều kiện mâu thuẫn với nhau. Tính ngẫu nhiên dùng chung chỉ trộn các bảng. Giới hạn cổ điển là 75%.
- Dùng chung $\ket{\Phi^+}$ và đo tại $A_0 = 0°$, $A_1 = 90°$, $B_0 = 45°$, $B_1 = -45°$ thắng với xác suất $\cos^2 22.5° \approx 85.4\%$, mức mà Tsirelson chứng minh là cực đại lượng tử.
- Theo $S = E_{00} + E_{01} + E_{10} - E_{11}$, khả năng thắng là $\frac12 + \frac{S}{8}$: các kế hoạch cho $S \le 2$, cơ học lượng tử cho tới $2\sqrt2$.
- Một tỉ lệ thắng trên 75% loại bỏ các đáp án cố định từ trước và do các hạt mang theo, với điều kiện tính định xứ và tự do lựa chọn. Các phép thử không kẽ hở năm 2015 đã xác nhận sự vi phạm; không phần nào trong đó cho phép truyền tín hiệu.

## Bài tập

::: exercise 1 · Khởi động
Alice luôn trả lời $x$ và Bob luôn trả lời 0. Họ thắng những cặp câu hỏi nào, và khả năng thắng là bao nhiêu?

::: solution
Họ thắng khi $x \oplus 0 = x \cdot y$, tức khi $x = xy$. Với $x = 0$, cả hai vế bằng 0: thắng với $y = 0$ và $y = 1$. Với $x = 1, y = 1$: $1 = 1$, thắng. Với $x = 1, y = 0$: $1 \ne 0$, thua. Ba trên bốn, tức 75%.
:::
:::

::: exercise 2 · Khởi động
Alice và Bob dùng chung $\ket{\Phi^+}$ và cả hai đo theo $z$ với câu hỏi 0 và theo $x$ với câu hỏi 1, nên các góc là $0°, 90°$ cho cả hai. Tìm khả năng thắng.

::: solution
$(0, 0)$: cùng trục, luôn khớp, thắng với xác suất 1. $(0, 1)$ và $(1, 0)$: hai trục cách nhau 90°, khớp với xác suất $\frac12$. $(1, 1)$: cùng trục, luôn khớp, nhưng họ cần khác nhau: xác suất 0. Trung bình: $\frac{1 + \frac12 + \frac12 + 0}{4} = \frac12$. Riêng rối lượng tử là chưa đủ; các góc mới quan trọng.
:::
:::

::: exercise 3 · Cốt lõi
Giải thích, không dùng mẹo XOR, vì sao bảng $a_0 = a_1 = b_0 = 0$, $b_1 = 1$ thua một cặp câu hỏi, và đó là cặp nào.

::: solution
Các cặp cần: $(0,0)$ giống, $(0,1)$ giống, $(1,0)$ giống, $(1,1)$ khác. Với $a_0 = 0$ và $b_1 = 1$, cặp $(0,1)$ cho $0, 1$: khác nhau, thua. Các cặp còn lại: $(0,0)$ cho $0, 0$, thắng; $(1,0)$ cho $0, 0$, thắng; $(1,1)$ cho $0, 1$, khác nhau, thắng. Nó chỉ thua $(0, 1)$. Mọi bảng đều thua ở đâu đó, và sửa một ô sẽ làm hỏng một ô khác.
:::
:::

::: exercise 4 · Cốt lõi
Với các trục của Alice ở $0°$ và $90°$, chứng minh rằng các trục tốt nhất của Bob nằm ở $\pm 45°$ bằng cách tính khả năng thắng của các ô $(0, y)$ và $(1, y)$ như hàm của góc $\beta_y$ của Bob.

::: solution
Với $y = 0$, cả hai ô của Bob đều cần khớp: khả năng là $\frac12\left[\cos^2\frac{\beta_0}{2} + \cos^2\frac{\beta_0 - 90°}{2}\right]$, lớn nhất khi $\beta_0$ nằm chính giữa $0°$ và $90°$, tức $45°$. Với $y = 1$, ô có $x = 0$ cần khớp còn ô có $x = 1$ cần khác: $\frac12\left[\cos^2\frac{\beta_1}{2} + \sin^2\frac{\beta_1 - 90°}{2}\right]$. Vì $\sin^2\frac{\beta - 90°}{2} = \cos^2\frac{\beta + 90°}{2}$, biểu thức này đòi $\beta_1$ gần cả $0°$ lẫn $-90°$, nên $\beta_1 = -45°$. Khi đó mỗi ô cho $\cos^2 22.5° \approx 0.854$.
:::
:::

::: exercise 5 · Cốt lõi
Alice và Bob chơi 1,000 ván với chiến lược lượng tử tốt nhất và thắng 846 ván. Nêu tỉ lệ thắng kèm sai số chuẩn, và cho biết nó cao hơn 75% bao nhiêu lần sai số chuẩn.

::: solution
Tỉ lệ là 0.846. Sai số chuẩn là $\sqrt{0.846 \times 0.154 / 1000} \approx 0.0114$. Khoảng cách tới 0.75 là 0.096, khoảng 8.4 lần sai số chuẩn. Một kết quả cao hơn giới hạn cổ điển tới mức này về cơ bản sẽ không bao giờ đến từ một kế hoạch do may mắn.
:::
:::

::: exercise 6 · Thử thách
Đặt $E_{xy} = P(\text{giống}) - P(\text{khác})$ với các câu hỏi $x, y$. Chứng minh rằng khả năng thắng là $\frac12 + \frac{S}{8}$ với $S = E_{00} + E_{01} + E_{10} - E_{11}$. Tính $S$ cho các góc lượng tử tốt nhất, và cho bảng "luôn trả lời 0".

::: solution
Với một ô cần khớp, $P(\text{thắng}) = P(\text{giống}) = \frac{1 + E}{2}$. Với ô $(1,1)$, $P(\text{thắng}) = P(\text{khác}) = \frac{1 - E_{11}}{2}$. Lấy trung bình bốn ô: $\frac14\left[\frac{1 + E_{00}}{2} + \frac{1 + E_{01}}{2} + \frac{1 + E_{10}}{2} + \frac{1 - E_{11}}{2}\right] = \frac12 + \frac{S}{8}$. Với $\ket{\Phi^+}$ và hai trục cách nhau $\Theta$, $E = \cos^2\frac{\Theta}{2} - \sin^2\frac{\Theta}{2} = \cos\Theta$, nên các góc tốt nhất cho $S = 3\cos 45° - \cos 135° = 4\cdot\frac{1}{\sqrt2} = 2\sqrt2$. "Luôn trả lời 0" cho $E = 1$ ở mọi ô, nên $S = 1 + 1 + 1 - 1 = 2$.
:::
:::

::: exercise 7 · Thử thách
Delft đo được $S = 2.42 \pm 0.20$ từ 245 ván. Chuyển giá trị này thành tỉ lệ thắng kèm thanh sai số. Theo bạn, vì sao nhóm nghiên cứu báo cáo xác suất khoảng 4% để một kế hoạch tạo ra kết quả đó, thay vì chỉ nói "2.1 lần sai số chuẩn"?

::: solution
Tỉ lệ thắng là $\frac12 + \frac{2.42}{8} \approx 0.80$, với sai số $\frac{0.20}{8} = 0.025$. Giá trị $S = 2.42$ cao hơn giới hạn $(2.42 - 2)/0.20 = 2.1$ lần sai số chuẩn. Chỉ với 245 ván, phép xấp xỉ phân phối chuẩn đứng sau khái niệm "sai số chuẩn" khá thô, và một kế hoạch còn có thể thích nghi theo thời gian theo những cách phá vỡ giả định các ván độc lập với nhau. Một xác suất được tính trực tiếp, đúng với mọi kế hoạch dù nó hành xử thế nào từ ván này sang ván khác, là một khẳng định mạnh hơn, đúng thứ mà một phép thử quan trọng cỡ này cần.
:::
:::
