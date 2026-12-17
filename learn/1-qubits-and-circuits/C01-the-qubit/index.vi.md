---
title: Qubit
dek: "Gửi từng photon một qua hai bộ tách chùm thì có một đầu dò không bao giờ kêu, cho tới khi bạn chặn một đường đi. Để giải thích điều này cần một ý tưởng mới: biên độ. Một qubit là một cặp biên độ."
before: "Đại số phổ thông. Biết số phức sẽ có ích, và trong bài có phần ôn nhanh hai phút."
objectives:
  - Giải thích vì sao cộng xác suất không đúng với thí nghiệm hai đường đi, còn cộng biên độ thì đúng
  - Viết trạng thái qubit dưới dạng $\alpha\ket{0} + \beta\ket{1}$ và kiểm tra rằng nó đã được chuẩn hoá
  - Dùng quy tắc Born để dự đoán thống kê phép đo, và ước lượng một phép đo cần bao nhiêu lần chạy
  - Phân biệt pha toàn cục, thứ không bao giờ hiện ra, với pha tương đối, thứ có thể quyết định kết quả
reading:
  - ref: feynman-iii
    where: "Chương 1, Quantum Behavior; Chương 3, Probability Amplitudes"
    why: "Phiên bản gốc của lập luận trong bài này, kể qua thí nghiệm hai khe. Chương 3 phát biểu các quy tắc cho biên độ."
  - ref: mit-8370-1x
    where: "Phần 1, cơ học lượng tử và phép đo"
    why: "Chuỗi khoá học sau đại học của MIT do Chuang, Harrow và Shor giảng. Phần đầu trình bày cùng nội dung với nhiều hình thức toán học hơn."
  - ref: watrous-basics
    where: "Bài 1, Single systems"
    why: "Cách trình bày cẩn thận, chặt chẽ về mặt toán học cho trạng thái, phép đo và phép biến đổi của một hệ đơn."
  - ref: dewolf-notes
    where: "Chương 1"
    why: "Bài giảng ngắn gọn của QuSoft ở Amsterdam. Chương 1 giới thiệu chồng chập, phép đo và tiến hoá unita trong vài trang."
  - ref: nielsen-chuang
    where: "Mục 1.2, Quantum bits"
    why: "Giáo trình sau đại học chuẩn mực, và là tài liệu tham khảo chính cho các khoá học như CS-308 của EPFL."
  - ref: grangier-1986
    where: "Thí nghiệm"
    why: "Photon đơn không bị tách đôi ở bộ tách chùm nhưng vẫn giao thoa: đây là thí nghiệm đứng sau đoạn mở đầu của bài."
quiz:
  - q: "Một qubit ở trạng thái $\\frac{1}{\\sqrt2}\\left(\\ket{0} - \\ket{1}\\right)$. Đo trực tiếp, xác suất thu được 1 là bao nhiêu?"
    options: ["$-\\frac12$", "$\\frac12$", "$\\frac{1}{\\sqrt2}$", "0"]
    answer: 1
    why: "Xác suất là bình phương độ lớn của biên độ: $\\left|-\\frac{1}{\\sqrt2}\\right|^2 = \\frac12$. Dấu trừ là một pha tương đối. Phép đo trực tiếp không thấy được nó; một bộ tách chùm đặt trước đầu dò thì thấy được."
  - q: "Thay đổi nào đối với trạng thái của qubit mà không phép đo nào có thể phát hiện?"
    options: ["Chỉ đổi dấu $\\beta$", "Hoán đổi $\\alpha$ và $\\beta$", "Nhân cả $\\alpha$ và $\\beta$ với $e^{i\\gamma}$", "Đổi $|\\alpha|$ từ 0.6 thành 0.8"]
    answer: 2
    why: "Pha toàn cục nhân mọi biên độ của mọi kết quả với cùng một số có độ lớn 1, và $|e^{i\\gamma}A|^2 = |A|^2$. Chỉ đổi dấu $\\beta$ là một pha tương đối, và giao thoa sẽ làm lộ ra nó."
  - q: "Cả hai đường đều mở, pha bằng 0, và mọi photon đều tới D0. Bạn chặn đường trên. Giờ đây bao nhiêu phần photon bạn gửi đi sẽ tới D0?"
    options: ["Tất cả", "Một phần tư", "Không photon nào", "Một nửa"]
    answer: 1
    why: "Chỉ còn một cách tới D0, với biên độ $\\frac12$, nên xác suất là $\\frac14$. Một phần tư khác tới D1 và một nửa bị vật chắn giữ lại. Không còn gì để triệt tiêu, nên D1 không còn im lặng."
  - q: "Bạn đo một qubit và thu được 0. Bạn đo lại ngay theo đúng cách đó. Bạn thu được gì?"
    options: ["0 hoặc 1, khả năng như nhau", "0 với xác suất $|\\alpha|^2$", "Chắc chắn 0", "Chắc chắn 1"]
    answer: 2
    why: "Sau phép đo, qubit ở đúng trạng thái vừa tìm thấy, ở đây là $\\ket{0}$, nên đo lại lần nào cũng được 0. Các biên độ ban đầu đã mất."
  - q: "Một đầu dò đường đi đặt ở nhánh trên ghi lại đường đi của từng photon mà không chặn nó. Với pha bằng 0, D1 kêu thường xuyên đến mức nào?"
    options: ["Với một nửa số photon", "Với một phần tư số photon", "Không bao giờ", "Với mọi photon"]
    answer: 0
    why: "Bản ghi khiến hai cách trở nên phân biệt được, nên ta cộng xác suất của chúng chứ không cộng biên độ: $\\frac14 + \\frac14 = \\frac12$. Giao thoa biến mất ngay cả khi không ai đọc bản ghi."
---

Lấy một nguồn phát ánh sáng từng photon một và chiếu vào một bộ tách chùm (beam splitter), tức một tấm gương tráng bạc một nửa, cho một nửa ánh sáng đi qua và phản xạ phần còn lại. Đặt một đầu dò trên mỗi chùm. Mỗi photon làm đúng một đầu dò kêu, và đầu dò nào kêu là ngẫu nhiên: sau một thời gian dài, mỗi bên nhận một nửa số tiếng kêu. Năm 1986, Philippe Grangier, Gérard Roger và Alain Aspect tại Institut d'Optique ở Orsay đã cho thấy điều này với một nguồn photon đơn thật sự. Một photon không tách làm đôi.
{: .lead-in }

Bây giờ thay hai đầu dò bằng hai tấm gương lái hai chùm sáng gặp lại nhau ở một bộ tách chùm thứ hai, rồi đặt các đầu dò sau đó. Cách bố trí này gọi là giao thoa kế Mach–Zehnder (Mach–Zehnder interferometer), và bạn có thể chạy nó ngay bên dưới. Chặn một trong hai đường, các photon lọt qua vẫn rơi ngẫu nhiên, mỗi đầu dò một nửa. Mở cả hai đường, với độ dài hai đường bằng nhau, thì mọi photon đều tới cùng một đầu dò, D0. Đầu dò còn lại, D1, không bao giờ kêu.

Mở thêm một đường tới D1 lại khiến không gì tới được D1. Richard Feynman, khi giới thiệu cùng câu đố này dưới dạng thí nghiệm hai khe, nói rằng nó chứa "bí ẩn duy nhất" của cơ học lượng tử. Bài này gỡ câu đố bằng một ý tưởng mới, biên độ (amplitude), và kết thúc bằng đối tượng mà toàn bộ phần còn lại của khoá học được xây trên đó: qubit.

## Cộng xác suất không thể làm một đầu dò im lặng

Thử cách giải thích hiển nhiên trước. Mỗi photon đi theo một trong hai đường, mỗi đường với xác suất $\frac12$. Dù đi đường nào, bộ tách chùm thứ hai cũng gửi nó tới D1 với xác suất $\frac12$. Vậy

$$ P(\text{D1}) = \tfrac12\cdot\tfrac12 + \tfrac12\cdot\tfrac12 = \tfrac12 . $$

Lập luận này đúng khi một đường bị chặn: một nửa số photon bị giữ lại, phần còn lại chia đều một phần tư và một phần tư, đúng như thí nghiệm cho thấy. Khi cả hai đường đều mở, nó dự đoán $\frac12$, còn thí nghiệm cho 0.

Vấn đề nằm ở cấu trúc. Xác suất không bao giờ âm, nên thêm một cách để sự kiện xảy ra chỉ có thể làm xác suất của nó tăng lên hoặc giữ nguyên. Ở đây, thêm một cách lại làm nó giảm về 0. Bất kỳ câu chuyện nào trong đó photon thật sự đi đường này hoặc đường kia, chỉ là ta không biết đường nào, đều cho cùng một dự đoán sai.

## Biên độ cộng lại, và có thể triệt tiêu

Cơ học lượng tử thay quy tắc này. Mỗi cách để một sự kiện xảy ra được gán một **biên độ** (amplitude), một con số mà, khác với xác suất, có thể âm hoặc thậm chí là số phức. Khi đó ba quy tắc làm hết mọi việc.

::: result Các quy tắc cho biên độ
1. Dọc theo một đường đi, nhân biên độ của các bước với nhau.
2. Khi một sự kiện có thể xảy ra theo nhiều cách mà không để lại dấu vết nào về cách đã đi, cộng biên độ của chúng lại.
3. Xác suất của sự kiện là bình phương độ lớn của tổng: $P = |A|^2$.
:::

Với các bộ tách chùm trong bài, ta dùng quy ước sau. Mọi cách đi qua bộ tách chùm đều có biên độ $\frac{1}{\sqrt2}$, trừ một: ở bộ tách chùm thứ hai, bước từ đường dưới tới D1 có biên độ $-\frac{1}{\sqrt2}$. Bộ tách chùm thật gắn những pha cố định vào các lần phản xạ; một quy ước như thế này chỉ dời các pha đó đi chỗ khác mà không làm thay đổi dự đoán nào trong bài.

Giờ đếm các cách tới D1. Qua đường trên, biên độ là $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2} = \frac12$. Qua đường dưới, biên độ là $\frac{1}{\sqrt2}\cdot\left(-\frac{1}{\sqrt2}\right) = -\frac12$. Hai cách không để lại dấu vết, nên quy tắc 2 cộng chúng lại, và tổng là $\frac12 - \frac12 = 0$. Tại D0, cả hai cách đều đóng góp $+\frac12$, tổng bằng 1, và mọi photon đều tới đó.

Chặn một đường thì mỗi đầu dò chỉ còn một cách để tới, với biên độ $\pm\frac12$ và xác suất $\frac14$. Quy tắc 2 không còn gì để cộng, nên không gì có thể triệt tiêu.

Sẽ dễ hình dung hơn nếu vẽ mỗi biên độ thành một mũi tên, độ dài là độ lớn còn hướng là pha của nó. Cộng biên độ nghĩa là đặt các mũi tên nối đuôi nhau. Tại D1, hai mũi tên chỉ ngược chiều nhau, và tổng của chúng không có độ dài nào cả.

<figure class="wg-fig">
<div class="wg" data-widget="mach-zehnder"><p class="wg-alt">Giao thoa kế Mach–Zehnder tương tác. Một nguồn gửi photon tới bộ tách chùm; đường trên và đường dưới gặp lại nhau ở bộ tách chùm thứ hai, sau đó là các đầu dò D0 và D1. Các nút điều khiển cho phép chặn từng đường, đặt một pha trên đường dưới, và thêm một đầu dò đường đi. Khi cả hai đường mở và pha bằng 0, D1 không bao giờ kêu; khi pha bằng 180 độ, D0 không bao giờ kêu; khi một đường bị chặn hoặc bật đầu dò đường đi, photon chia đều hai bên.</p></div>
<figcaption><b>Tự thử.</b> Bắt đầu với cả hai đường mở và pha 0°. Đầu dò nào im lặng, và hai mũi tên của nó làm gì? Gửi 100 photon. Sau đó chặn một đường, rồi cuối cùng bật đầu dò đường đi. Mỗi khung mũi tên cho thấy đóng góp của đường trên (trắng), đường dưới (xám) và tổng của chúng (xanh lá).</figcaption>
</figure>

## Một pha trên một đường quyết định photon rơi vào đâu

Đặt một tấm kính mỏng trên đường dưới. Nó làm ánh sáng chậm lại một chút, khiến biên độ ở đường dưới quay đi một góc $\varphi$: biên độ được nhân với $e^{i\varphi}$, một số phức có độ lớn 1. Trên riêng đường của nó, sự chậm trễ này không thấy được, vì $\left|e^{i\varphi}/\sqrt2\right|^2 = \frac12$ với mọi $\varphi$. Nhưng tại bộ tách chùm thứ hai, nó quyết định tất cả:

$$ A(\text{D0}) = \tfrac12\left(1 + e^{i\varphi}\right), \qquad A(\text{D1}) = \tfrac12\left(1 - e^{i\varphi}\right). $$

Vì $\left|1 \pm e^{i\varphi}\right|^2 = 2 \pm 2\cos\varphi$, các xác suất là

$$ P(\text{D0}) = \cos^2\frac{\varphi}{2}, \qquad P(\text{D1}) = \sin^2\frac{\varphi}{2}. $$

Tại $\varphi = 0$, mọi photon tới D0. Tại $\varphi = 180°$, các mũi tên triệt tiêu ở D0 và mọi photon tới D1. Ở giữa, bạn có thể đặt tỉ lệ chia theo ý muốn. Đây chính là nước đi mà mọi thuật toán lượng tử thực hiện ở quy mô lớn: sắp xếp phép tính sao cho biên độ của các đáp án sai triệt tiêu nhau còn biên độ của đáp án đúng cộng dồn lại.

::: refresher Số phức trong hai phút
Số phức $z = a + ib$ có phần thực $a$, phần ảo $b$, và $i^2 = -1$. Hãy vẽ nó thành mũi tên từ gốc toạ độ tới điểm $(a, b)$. Độ lớn của nó là $|z| = \sqrt{a^2 + b^2}$, nên $|z|^2 = a^2 + b^2$.

Công thức Euler (Euler's formula), $e^{i\varphi} = \cos\varphi + i\sin\varphi$, là mũi tên dài 1 ở góc $\varphi$. Nhân một số bất kỳ với $e^{i\varphi}$ sẽ quay mũi tên của nó một góc $\varphi$ và giữ nguyên độ dài, vì vậy $|e^{i\varphi} z| = |z|$. Hai trường hợp nên nhớ: $e^{i\pi} = -1$ là nửa vòng quay, và $e^{i\pi/2} = i$ là một phần tư vòng quay.

[Bài 0.1](/learn/complex-numbers-and-phase/) trình bày kỹ phần này, và [Bài 0.2](/learn/vectors-and-dirac-notation/) làm tương tự cho ket và tích trong.
:::

## Ghi lại đường đi thì đồng xu quay trở lại

Quy tắc 2 có một điều kiện: các cách đi không được để lại dấu vết về cách nào đã được chọn. Đặt trên đường trên một đầu dò ghi nhận từng photon đi qua mà không chặn nó. Hai cách đi giờ phân biệt được, và với các khả năng phân biệt được, quy tắc cổ điển quay trở lại: cộng xác suất, không cộng biên độ.

$$ P(\text{D1}) = \left|\tfrac12\right|^2 + \left|-\tfrac12\right|^2 = \tfrac12 . $$

Sự im lặng ở D1 biến mất, và tấm kính không còn tác dụng gì. Không ai cần đọc bản ghi. Chỉ cần thông tin tồn tại ở đâu đó là đủ, trong một đầu dò, một nguyên tử lạc hay một rung động của giá đỡ gương. Đây là mất kết hợp (decoherence) ở dạng thu nhỏ, và là lý do máy tính lượng tử khó chế tạo: mọi bản ghi ngoài ý muốn về trạng thái của qubit đều bào mòn sự giao thoa mà phép tính dựa vào. Bài 3.4 làm rõ điều này một cách chính xác, và Phần 4 cho thấy sửa lỗi kiểm tra hư hỏng của qubit thế nào mà không ghi lại thông tin chúng mang.

## Qubit là một cặp biên độ

Hãy nhìn photon ở giữa hai bộ tách chùm. Nó có hai khả năng phân biệt được, đường trên và đường dưới, và mọi điều có thể biết về nó chính là cặp biên độ ứng với hai khả năng đó. Đặt nhãn cho hai khả năng là $\ket{0}$ và $\ket{1}$. Dấu ngoặc này là ký hiệu của Paul Dirac; tạm thời, hãy đọc $\ket{0}$ là "hệ được tìm thấy ở khả năng 0".

::: definition Qubit
Qubit là một hệ lượng tử có hai trạng thái phân biệt được, ký hiệu $\ket{0}$ và $\ket{1}$. Trạng thái của nó là

$$ \ket{\psi} = \alpha\ket{0} + \beta\ket{1}, $$

trong đó các biên độ $\alpha$ và $\beta$ là số phức thoả $|\alpha|^2 + |\beta|^2 = 1$.
:::

Sau bộ tách chùm thứ nhất, trạng thái của photon là $\frac{1}{\sqrt2}\ket{0} + \frac{1}{\sqrt2}\ket{1}$. Sau tấm kính, nó là $\frac{1}{\sqrt2}\ket{0} + \frac{e^{i\varphi}}{\sqrt2}\ket{1}$. Điều kiện $|\alpha|^2 + |\beta|^2 = 1$ nói rằng xác suất của hai kết quả cộng lại bằng 1. Nhiều khi sẽ tiện hơn nếu viết cùng trạng thái đó thành một cột hai số,

$$ \ket{\psi} = \begin{pmatrix} \alpha \\ \beta \end{pmatrix}, \qquad \ket{0} = \begin{pmatrix} 1 \\ 0 \end{pmatrix}, \qquad \ket{1} = \begin{pmatrix} 0 \\ 1 \end{pmatrix}, $$

đó là cách các trình mô phỏng trong khoá học lưu trạng thái, và là cách Bài 1.4 biến bộ tách chùm và tấm kính thành ma trận.

Định nghĩa không nhắc gì tới photon. Cùng phần toán này mô tả:

- hai mức năng lượng bên trong của một ion bẫy, tức qubit của máy Helios của Quantinuum;
- hai mức năng lượng thấp nhất của một mạch siêu dẫn, tức qubit của chip Willow của Google và các bộ xử lý của IBM;
- spin của một electron bị giữ trong một linh kiện silic, hướng lên hoặc hướng xuống;
- phân cực của một photon, ngang hoặc dọc.

Phần 5 giải thích từng loại được chế tạo và điều khiển ra sao. Cho tới lúc đó, các bài học không cần biết loại nào đang được dùng.

## Phép đo cho ra một bit

::: result Quy tắc Born
Đo $\alpha\ket{0} + \beta\ket{1}$ cho ra 0 với xác suất $|\alpha|^2$ và 1 với xác suất $|\beta|^2$. Sau đó qubit ở đúng trạng thái vừa tìm thấy, $\ket{0}$ hoặc $\ket{1}$, nên đo lại ngay sẽ cho cùng đáp án.
:::

Hai hệ quả định hình mọi thứ phía sau. Thứ nhất, một phép đo trả về một bit, không bao giờ trả về bản thân các biên độ. Muốn biết $|\alpha|^2$, bạn phải chuẩn bị cùng một trạng thái nhiều lần rồi đếm, và kết quả đếm có nhiễu: sau $N$ lần chạy, sai số điển hình của ước lượng vào khoảng $\sqrt{p(1-p)/N}$, với $p = |\alpha|^2$. Muốn giảm sai số đi một nửa phải chạy gấp bốn lần. Thứ hai, phép đo trong quy tắc chỉ thấy độ lớn. Pha của $\beta$ không bao giờ xuất hiện trong đó. Muốn thấy pha cần giao thoa, và đó là điều bộ tách chùm thứ hai mang lại.

<figure class="wg-fig">
<div class="wg" data-widget="sampler"><p class="wg-alt">Phép đo qubit tương tác. Các thanh trượt đặt trọng số cho 0 và pha của beta. Các nút đo trạng thái 1, 10, 100 hoặc 1000 lần và hiển thị số đếm so với dự đoán của quy tắc Born, kèm giá trị ước lượng và sai số chuẩn. Một công tắc đặt bộ tách chùm trước đầu dò, khiến pha của beta ảnh hưởng tới số đếm.</p></div>
<figcaption><b>Tự thử.</b> Đo một lần, rồi mười lần, rồi một nghìn lần, và xem giá trị ước lượng ổn định dần. Tiếp theo, kéo pha của β: khi không có gì trước đầu dò, các cột đứng yên. Đặt một bộ tách chùm trước đầu dò, cùng thanh trượt đó bắt đầu có tác dụng.</figcaption>
</figure>

Biên độ của qubit là những số thực có vô hạn chữ số, điều này khiến nhiều người cho rằng một qubit lưu được lượng thông tin không giới hạn. Quy tắc Born là lý do thông tin đó không đọc ra được: mỗi phép đo chỉ cho một bit và để qubit lại ở $\ket{0}$ hoặc $\ket{1}$. Bài 3.7 chứng minh giới hạn tổng quát, tức giới hạn Holevo.

## Chỉ pha tương đối mới có ý nghĩa vật lý

Nhân toàn bộ trạng thái với một số có độ lớn 1, $e^{i\gamma}\ket{\psi}$. Mọi biên độ của mọi kết quả, trong bất kỳ thí nghiệm nào, đều được nhân với cùng $e^{i\gamma}$, và $\left|e^{i\gamma}A\right|^2 = |A|^2$. Không phép đo nào phân biệt được hai trạng thái này, nên chúng là cùng một trạng thái vật lý. Thừa số chung đó gọi là **pha toàn cục** (global phase).

Pha trên một thành phần thì khác. Các trạng thái $\frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ và $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ cho thống kê giống hệt nhau khi đo trực tiếp. Trong giao thoa kế, trạng thái đầu gửi mọi photon tới D0, còn trạng thái sau gửi mọi photon tới D1. **Pha tương đối** (relative phase) đó có ý nghĩa vật lý.

Giờ đếm xem còn lại gì. Hai số phức mang bốn tham số thực; điều kiện chuẩn hoá bỏ đi một, pha toàn cục bỏ thêm một. Trạng thái của qubit được mô tả bằng hai số thực, có thể viết dưới dạng góc:

$$ \ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}. $$

Hai góc xác định một điểm trên mặt cầu. Mặt cầu đó, mặt cầu Bloch, là nội dung của [Bài 1.2](/learn/the-bloch-sphere/).

::: pitfall "Qubit vừa là 0 vừa là 1 cùng lúc"
Khẩu hiệu này bỏ mất phần quan trọng. Các trạng thái $\frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ và $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ đều "vừa 0 vừa 1" theo nghĩa đó, vậy mà chúng gửi photon tới hai đầu dò đối diện nhau. Qubit có một biên độ cho mỗi kết quả, và chính các biên độ, kể cả dấu và pha, quyết định giao thoa sẽ làm gì.
:::

::: pitfall "Chồng chập chỉ có nghĩa là ta không biết nó ở trạng thái nào"
Nếu mỗi photon bí mật đi một đường, D1 sẽ kêu với một nửa số photon, như phép tính xác suất ở trên đã cho thấy. Thực tế nó không kêu lần nào. Không biết photon đi đường nào là một trạng thái khác, gọi là hỗn hợp (mixture), và Bài 3.1 cho thấy cách viết nó ra.
:::

::: pitfall "Biên độ chỉ là xác suất được tính vòng vèo hơn"
Xác suất nằm giữa 0 và 1 và chỉ cộng dồn lại. Biên độ có thể âm hoặc là số phức, và hai biên độ có thể triệt tiêu nhau. Chỉ bình phương độ lớn của biên độ ở bước cuối, sau khi đã cộng mọi cách dẫn tới một kết quả.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Thí nghiệm Orsay năm 1986 dùng cùng một nguồn cho hai phép thử. Ở một bộ tách chùm đơn, các photon không bao giờ được ghi nhận ở cả hai phía cùng lúc. Trong một giao thoa kế, chính những photon đó, gửi đi từng cái một, dựng nên các vân giao thoa rõ nét.

Mọi máy tính lượng tử hiện nay đều kết thúc mỗi lần chạy bằng các phép đo tuân theo quy tắc Born, và các máy cổ điển xung quanh qubit chỉ bao giờ thấy những bit đó. Trong [thí nghiệm Helios mà chúng tôi đã phân tích](/posts/gpu-in-the-loop/), một GPU của NVIDIA đã giải mã 61,428 lô bit đo như vậy để lái một phép tính ngay trong lúc nó chạy.
:::

## Tóm tắt

- Khi các cách dẫn tới một kết quả không để lại dấu vết, biên độ của chúng cộng lại, và biên độ có thể triệt tiêu. Khi chúng để lại dấu vết, xác suất của chúng cộng lại.
- Xác suất của một kết quả là bình phương độ lớn của tổng biên độ, $P = |A|^2$.
- Trạng thái của qubit là $\alpha\ket{0} + \beta\ket{1}$ với $|\alpha|^2 + |\beta|^2 = 1$.
- Quy tắc Born: phép đo cho 0 với xác suất $|\alpha|^2$ và 1 với xác suất $|\beta|^2$, và trạng thái trở thành kết quả vừa đo.
- Một phép đo cho một bit. Ước lượng một xác suất cần nhiều lần chạy, với sai số cỡ $\sqrt{p(1-p)/N}$.
- Pha toàn cục không bao giờ quan sát được. Pha tương đối có ý nghĩa vật lý, và giao thoa làm lộ ra nó.

## Bài tập

::: exercise 1 · Khởi động
$\frac35\ket{0} + \frac45\ket{1}$ có phải là một trạng thái qubit hợp lệ không? Nếu có, xác suất đo được 0 và 1 là bao nhiêu?

::: solution
Có: $\left(\frac35\right)^2 + \left(\frac45\right)^2 = \frac{9}{25} + \frac{16}{25} = 1$. Các xác suất là $P(0) = \frac{9}{25} = 0.36$ và $P(1) = \frac{16}{25} = 0.64$.
:::
:::

::: exercise 2 · Khởi động
Chuẩn hoá $\ket{0} + 2i\ket{1}$, rồi tìm xác suất đo được 1.

::: solution
Bình phương độ lớn là $|1|^2 = 1$ và $|2i|^2 = 4$, tổng bằng 5. Chia cho $\sqrt5$: trạng thái là $\frac{1}{\sqrt5}\left(\ket{0} + 2i\ket{1}\right)$, và $P(1) = \frac45$. Thừa số $i$ là một pha; nó không làm thay đổi xác suất.
:::
:::

::: exercise 3 · Cốt lõi
Trong giao thoa kế, tìm $P(\text{D0})$ và $P(\text{D1})$ với $\varphi = 90°$ và với $\varphi = 60°$. Pha nào khiến D0 kêu nhiều gấp ba lần D1?

::: solution
Tại $90°$: $\cos^2 45° = \frac12$, nên chia đều. Tại $60°$: $\cos^2 30° = \frac34$ và $\sin^2 30° = \frac14$, nên D0 kêu nhiều gấp ba lần. $\varphi = 300°$ cũng được, vì $\cos^2 150° = \frac34$. Hãy kiểm tra cả hai trong hình tương tác ở trên.
:::
:::

::: exercise 4 · Cốt lõi
Chứng minh rằng $\ket{\psi}$ và $e^{i\gamma}\ket{\psi}$ cho cùng xác suất với mọi kết quả của giao thoa kế, với mọi $\gamma$.

::: solution
Mỗi bước đều nhân hoặc cộng biên độ, nên mỗi biên độ cuối $A$ của $\ket{\psi}$ trở thành $e^{i\gamma}A$ đối với $e^{i\gamma}\ket{\psi}$. Xác suất của nó là $\left|e^{i\gamma}A\right|^2 = \left|e^{i\gamma}\right|^2 |A|^2 = |A|^2$. Lập luận này đúng với mọi thí nghiệm, vì vậy pha toàn cục không quan sát được.
:::
:::

::: exercise 5 · Cốt lõi
Xét $\ket{+} = \frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ và $\ket{-} = \frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$. (a) Xác suất khi đo trực tiếp của chúng là bao nhiêu? (b) Cho mỗi trạng thái đi qua một bộ tách chùm, theo quy ước của bài, rồi đo. Điều gì xảy ra?

::: solution
(a) Cả hai đều cho $\frac12$ và $\frac12$: phép đo trực tiếp không phân biệt được chúng.

(b) Theo quy ước của ta, bộ tách chùm đưa $\alpha\ket{0} + \beta\ket{1}$ thành biên độ $\frac{\alpha + \beta}{\sqrt2}$ cho 0 và $\frac{\alpha - \beta}{\sqrt2}$ cho 1. Với $\ket{+}$, đó là 1 và 0, nên kết quả luôn là 0. Với $\ket{-}$, đó là 0 và 1, nên kết quả luôn là 1. Một bộ tách chùm biến một khác biệt về pha thành một câu trả lời hoàn toàn đáng tin cậy.
:::
:::

::: exercise 6 · Thử thách
Bạn chuẩn bị cùng một trạng thái 1,000 lần và thu được 540 số 0. Ước lượng $|\alpha|^2$ kèm sai số chuẩn. Kết quả có phù hợp với $\ket{+}$ không?

::: solution
Giá trị ước lượng là $\hat p = 0.54$, với sai số chuẩn $\sqrt{0.54 \times 0.46 / 1000} \approx 0.016$. Với $\ket{+}$, giá trị kỳ vọng là 0.5, với sai số chuẩn $\sqrt{0.25/1000} \approx 0.0158$, nên 0.54 cách đó khoảng 2.5 lần sai số chuẩn. Một độ lệch lớn như vậy chỉ xảy ra ngẫu nhiên khoảng 1% số lần: đáng ngờ, nhưng chưa phải bằng chứng. Với 10,000 lần chạy, nếu giá trị thật là 0.54 thì nó sẽ cách 0.5 tới 8 lần sai số chuẩn.
:::
:::

::: exercise 7 · Thử thách
Trong trường hợp xấu nhất, bạn cần bao nhiêu lần chạy để xác định $|\alpha|^2$ với sai lệch không quá $\pm 0.01$ ở độ tin cậy 95%?

::: solution
Độ tin cậy 95% ứng với khoảng 1.96 lần sai số chuẩn, nên ta cần $1.96\sqrt{p(1-p)/N} \le 0.01$. Trường hợp xấu nhất là $p = \frac12$, cho $N \ge \left(\frac{1.96 \times 0.5}{0.01}\right)^2 = 98^2 = 9604$. Khoảng mười nghìn lần chạy để có hai chữ số thập phân. Đây là lý do kết quả phần cứng được báo cáo từ hàng nghìn lần chạy (shot), và vì sao thời gian đo là một chi phí thật trên máy tính lượng tử.
:::
:::
