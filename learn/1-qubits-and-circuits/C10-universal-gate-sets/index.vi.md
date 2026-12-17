---
title: Bộ cổng phổ dụng
dek: "Một máy tính lượng tử chỉ cung cấp một danh sách cổng ngắn, trong khi các thuật toán đòi hỏi mọi phép quay mặt cầu Bloch với mọi góc. Năm 1995, hai kết quả đã giải quyết cách danh sách ngắn đó bao phủ phần còn lại: các cổng một qubit cùng CNOT dựng chính xác mọi phép toán, và một tập hữu hạn nhỏ tiến gần tuỳ ý bằng những chuỗi ngắn. Bài này chứng minh kết quả thứ nhất, cho thấy vì sao H và T đạt tới mọi phép quay, và giải thích vì sao số cổng T là cái giá mà một máy có sửa lỗi phải trả."
keywords: ["bộ cổng phổ dụng", "tính phổ dụng", "Clifford+T", "cổng T", "số cổng T", "T-count", "định lý Solovay-Kitaev", "tổng hợp cổng", "xấp xỉ", "controlled-U", "giao hoán tử nhóm", "Ross-Selinger", "trạng thái ma thuật", "biên dịch"]
before: "Bài 1.4 cho cổng như phép quay mặt cầu Bloch và phân tích góc Euler, và Bài 1.5 cho CNOT và cổng có điều khiển."
objectives:
  - Nêu được điều gì làm một bộ cổng trở nên phổ dụng, chính xác hoặc xấp xỉ, và vì sao một tập hữu hạn chỉ có thể phổ dụng xấp xỉ
  - Dựng mọi cổng một qubit có điều khiển từ CNOT và các cổng một qubit, và phác thảo vì sao các cổng một qubit cùng CNOT dựng được mọi thứ
  - Chứng minh rằng H và T sinh ra các phép quay quanh hai trục khác nhau với những góc không bao giờ lặp lại, nên chúng xấp xỉ được mọi cổng một qubit
  - Giải thích cách phép đệ quy Solovay-Kitaev giữ cho các chuỗi ngắn, và vì sao số cổng T là thước đo chi phí của các máy có sửa lỗi
reading:
  - ref: nielsen-chuang
    where: "Mục 4.3, Controlled operations; Mục 4.5, Universal quantum gates; Phụ lục 3"
    why: "Cách dựng controlled-U, lập luận về H và T, chứng minh rằng sai số cộng dồn, và một chứng minh của định lý Solovay-Kitaev."
  - ref: barenco-1995
    where: "Các mục 1 đến 5"
    why: "Bài báo chứng minh các cổng một qubit cùng CNOT là phổ dụng, kèm cách dựng các cổng có nhiều điều khiển."
  - ref: dawson-nielsen-2005
    where: "Các mục 1 đến 4"
    why: "Thuật toán Solovay-Kitaev viết thành mã giả ngắn gọn, cùng phần phân tích đứng sau các số mũ. Hình tương tác chạy chính thuật toán này."
  - ref: ross-selinger-2016
    where: "Mục 1"
    why: "Phương pháp gần tối ưu cho các phép quay quanh z mà các trình biên dịch ngày nay dùng, cùng lập luận đếm cho số cổng T của nó."
quiz:
  - q: "Bộ cổng nào dựng chính xác được mọi phép toán trên số qubit bất kỳ?"
    options: ["Mọi cổng một qubit cùng với CNOT", "Mọi cổng một qubit", "H và T", "CNOT và SWAP"]
    answer: 0
    why: "Riêng các cổng một qubit không bao giờ tạo rối, còn CNOT cùng SWAP chỉ hoán vị các trạng thái cơ sở. Barenco và các đồng nghiệp chứng minh rằng các cổng một qubit cùng CNOT là đủ cho mọi thứ."
  - q: "Vì sao không mạch nào gồm H, T và CNOT bằng đúng $R_z(10°)$?"
    options: ["Vì $R_z(10°)$ không phải unita", "Chỉ có đếm được các mạch, và các phần tử của chúng đến từ một tập số hẹp bỏ sót phần lớn các góc", "Vì H và T không giao hoán", "Có thể, với đủ nhiều cổng T"]
    answer: 1
    why: "Một tập hữu hạn cho hữu hạn mạch ở mỗi độ dài, tức một danh sách mạch bỏ sót gần như mọi góc. Dù vậy nó vẫn có thể tiến gần tuỳ ý."
  - q: "Mỗi cổng trong 1,000 cổng được thay bằng một xấp xỉ có phép quay dư tối đa 0.001°. Bạn bảo đảm được gì về cả mạch?"
    options: ["Không gì cả", "Nó nằm trong phạm vi 1°", "Nó nằm trong phạm vi 0.001°", "Nó nằm trong phạm vi 0.03°, vì sai số cộng dồn như những bước ngẫu nhiên"]
    answer: 1
    why: "Trong trường hợp xấu nhất, các phép quay dư cộng dồn: cả mạch nằm trong phạm vi tổng sai số của các cổng. Sai số ngẫu nhiên thường tăng chậm hơn, nhưng điều được bảo đảm là tổng."
  - q: "Theo định lý Solovay-Kitaev, độ dài chuỗi tăng thế nào khi sai số mục tiêu $\\varepsilon$ giảm?"
    options: ["Như $1/\\varepsilon$", "Như $1/\\varepsilon^3$", "Nó không tăng", "Như một luỹ thừa của $\\log(1/\\varepsilon)$"]
    answer: 3
    why: "Mỗi tầng đệ quy nhân độ dài lên 5 và nâng sai số lên khoảng luỹ thừa 3/2, cho độ dài cỡ $\\log^{3.97}(1/\\varepsilon)$ trong phiên bản của Dawson và Nielsen."
  - q: "Vì sao các ước lượng tài nguyên cho máy có sửa lỗi lại đếm cổng T?"
    options: ["Các cổng Clifford như H, S và CNOT rẻ để bảo vệ, còn mỗi cổng T cần một trạng thái ma thuật được chuẩn bị đặc biệt", "Cổng T biên dịch chậm nhất", "Cổng T không thể mô phỏng", "Cổng T gây mất kết hợp nhiều nhất trên phần cứng hiện nay"]
    answer: 0
    why: "Trong các mã sửa lỗi hàng đầu, các cổng Clifford tương đối dễ, còn cổng T là thành phần đắt đỏ, được trình bày trong Phần 4."
---

Năm 1995, nhà logic học Robert Solovay công bố một định lý trên một danh sách thảo luận qua thư điện tử. Định lý nói rằng một nhúm cổng một qubit cố định có thể xấp xỉ mọi cổng một qubit, và phép xấp xỉ vẫn ngắn: số cổng chỉ tăng như một luỹ thừa của logarit độ chính xác. Không có bài báo nào theo sau. Năm 1997, Alexei Kitaev phác thảo một chứng minh, cho số chiều bất kỳ, trong một bài tổng quan về tính toán lượng tử, và sau đó Solovay thông báo rằng ông đã tổng quát hoá chứng minh của mình theo cùng cách. Kết quả này được gọi là định lý Solovay–Kitaev, và nó đứng sau mọi trình biên dịch chuyển một thuật toán thành các cổng của một máy có sửa lỗi.
{: .lead-in }

Tháng 3 cùng năm, chín nhà nghiên cứu ở châu Âu và Bắc Mỹ đăng một bài báo nhan đề *Elementary gates for quantum computation*. Bài báo chứng minh rằng các cổng một qubit cùng với một cổng hai qubit duy nhất, CNOT của Bài 1.5, là đủ để dựng mọi phép toán trên số qubit bất kỳ.

Hai kết quả cùng nhau trả lời một câu hỏi mà mọi cỗ máy đều phải đối mặt. Phần cứng chỉ cung cấp một danh sách ngắn, trong khi thuật toán đòi hỏi các phép quay với góc tuỳ ý và các phép toán trên nhiều qubit cùng lúc. Bài này cho thấy danh sách ngắn đó bao phủ phần còn lại như thế nào, và tốn bao nhiêu.

## "Phổ dụng" nghĩa là gì

::: definition Bộ cổng phổ dụng
Một tập cổng là **phổ dụng** (universal) nếu mọi phép toán unita trên số qubit bất kỳ đều bằng một mạch dựng từ các cổng trong tập. Nó là **phổ dụng xấp xỉ** (approximately universal) nếu mọi phép unita đều khớp được với sai số $\varepsilon > 0$ bất kỳ mà bạn chọn.
:::

Hai khái niệm khác nhau vì một lý do đơn giản. Một tập có vô hạn cổng, như "mọi phép quay một qubit cùng CNOT", có thể phổ dụng chính xác. Một tập hữu hạn, như H, T và CNOT, thì không: có hữu hạn mạch ở mỗi độ dài, nên danh sách mọi mạch là đếm được, trong khi riêng các phép quay $R_z(\theta)$ đã là một continuum. Phần lớn các góc không bao giờ được đạt tới chính xác. Câu hỏi với một tập hữu hạn là nó tiến gần tới đâu, và với bao nhiêu cổng.

## Các cổng một qubit cùng CNOT dựng được mọi thứ

Bước đầu tiên là phiên bản có điều khiển của một cổng một qubit bất kỳ. Bài 1.4 đã cho thấy mọi cổng một qubit đều viết được bằng các góc Euler dưới dạng

$$ U = e^{i\alpha} R_z(\beta)\, R_y(\gamma)\, R_z(\delta). $$

Định nghĩa ba cổng một qubit

$$ A = R_z(\beta)\, R_y(\tfrac{\gamma}{2}), \qquad B = R_y(-\tfrac{\gamma}{2})\, R_z(-\tfrac{\delta + \beta}{2}), \qquad C = R_z(\tfrac{\delta - \beta}{2}). $$

Tích của chúng là $ABC = R_z(\beta) R_z(-\tfrac{\delta + \beta}{2}) R_z(\tfrac{\delta - \beta}{2}) = I$, vì hai cổng $R_y$ triệt tiêu nhau và các góc $R_z$ cộng lại bằng không. Kẹp giữa hai cổng X sẽ đổi dấu mỗi góc, vì $X R_y(\theta) X = R_y(-\theta)$ và $X R_z(\theta) X = R_z(-\theta)$. Vậy $XBX = R_y(\tfrac{\gamma}{2}) R_z(\tfrac{\delta + \beta}{2})$ và

$$ A\,X B X\,C = R_z(\beta)\, R_y(\gamma)\, R_z(\delta) = e^{-i\alpha}\, U. $$

Giờ chạy mạch: $C$ trên qubit đích, một CNOT, $B$ trên qubit đích, một CNOT thứ hai, rồi $A$. Khi qubit điều khiển bằng 0, các CNOT không làm gì và qubit đích nhận $ABC = I$. Khi qubit điều khiển bằng 1, nó nhận $AXBXC$, tức $U$ sai khác pha $e^{-i\alpha}$. Bài 1.5 đã chỉ ra rằng một pha chỉ tác động khi qubit điều khiển bằng 1 là một cổng trên chính qubit điều khiển, ở đây là cổng pha với góc $\alpha$.

::: result Cổng có điều khiển từ CNOT
Mọi cổng một qubit có điều khiển, controlled-$U$, đều dựng được từ hai CNOT và tối đa bốn cổng một qubit: $C$, $B$ và $A$ trên qubit đích, và một cổng pha trên qubit điều khiển.
:::

Từ đó, cách dựng đi lên thêm hai bước nữa, mà ta chỉ phác thảo. Các cổng có hai điều khiển, như cổng Toffoli, được dựng từ các cổng một qubit có điều khiển; mạch Toffoli trong giáo trình dùng sáu CNOT và bảy cổng T hoặc T†. Và mọi phép unita trên $n$ qubit đều phân tích được thành các cổng chỉ tác động lên hai trong $2^n$ trạng thái cơ sở mỗi lần, mỗi cổng như vậy là một cổng một qubit với nhiều điều khiển sau khi gắn nhãn lại các trạng thái cơ sở. Ghép các mảnh lại cho ta định lý của Barenco và các đồng nghiệp.

::: result Các cổng một qubit cùng CNOT là phổ dụng
Mọi phép unita trên số qubit bất kỳ đều dựng được chính xác từ các cổng một qubit và CNOT.
:::

::: pitfall "Phổ dụng nghĩa là mọi thuật toán đều chạy nhanh"
Tính phổ dụng hứa rằng một mạch tồn tại. Nó không nói gì về độ dài của mạch. Một phép unita trên $n$ qubit, bỏ qua pha toàn cục, có $4^n - 1$ tham số thực. Mỗi cổng một qubit mang theo 3 tham số còn CNOT không mang tham số nào, nên gần như mọi phép unita cần ít nhất $(4^n - 1)/3$ cổng một qubit. Với 10 qubit, con số đó là 349,525. Những thuật toán đáng chạy là các phép unita hiếm hoi có mạch ngắn.
:::

## Một tập hữu hạn chỉ có thể tiến gần

Để nói về "gần", ta cần một thước đo sai số. Bài 1.4 đã chỉ ra mọi cổng một qubit đều là một phép quay mặt cầu Bloch. Nếu $V$ xấp xỉ $U$, thì $V U^\dagger$ là phép quay đưa đầu ra lý tưởng tới đầu ra thực tế.

::: definition Phép quay dư
Sai số của một xấp xỉ $V$ cho $U$ là góc $\delta$ của phép quay $V U^\dagger$, bỏ qua pha toàn cục. Mọi vectơ Bloch kết thúc trong phạm vi góc $\delta$ so với nơi $U$ sẽ đặt nó.
:::

Các sai số loại này cộng dồn. Giả sử $V_1 \approx U_1$ và $V_2 \approx U_2$. Góc của một phép quay không đổi khi cả hai cổng được nhân với cùng một cổng, nên

$$ \delta(V_2 V_1,\; U_2 U_1) \;\le\; \delta(V_2 V_1,\; V_2 U_1) + \delta(V_2 U_1,\; U_2 U_1) \;=\; \delta(V_1, U_1) + \delta(V_2, U_2). $$

Điều tương tự đúng với số cổng bất kỳ.

::: result Sai số cộng dồn
Nếu mỗi cổng của một mạch được thay bằng một xấp xỉ trong phạm vi $\delta_j$, cả mạch nằm trong phạm vi $\sum_j \delta_j$.
:::

Điều này cho trình biên dịch biết nó phải đạt được gì. Một thuật toán với $10^6$ phép quay cần chính xác tới $0.01$ radian tổng cộng có thể cho phép $10^{-8}$ radian mỗi phép quay. Câu hỏi là độ chính xác như vậy tốn bao nhiêu cổng từ một tập hữu hạn.

## H và T đạt tới mọi phép quay

Các cổng H và T là một lựa chọn hữu hạn tự nhiên. Bài 1.4 đã chỉ ra T là phép quay 45° quanh $z$, sai khác pha, và $HTH$ là cùng phép quay đó quanh $x$, vì H hoán đổi trục $x$ và trục $z$. Tác động chúng lần lượt. Viết $c = \cos\frac{\pi}{8}$ và $s = \sin\frac{\pi}{8}$,

$$ T \cdot HTH \;\propto\; (c\,I - i s Z)(c\,I - i s X) \;=\; c^2 I - i\,\big(cs\,X + s^2\,Y + cs\,Z\big), $$

nhờ $ZX = iY$. Đây là một phép quay góc $\theta$ với $\cos\frac{\theta}{2} = \cos^2\frac{\pi}{8}$, nên $\theta \approx 62.8°$, quanh trục $\vec n$ theo hướng $(c, s, c)$. Có thể chứng minh rằng $\theta$ là một phần vô tỉ của một vòng (Nielsen và Chuang, Mục 4.5.3). Khi đó các luỹ thừa của phép quay này không bao giờ lặp lại, và một lập luận chuồng bồ câu hoàn tất công việc: trong $N$ luỹ thừa đầu tiên, có hai góc nằm cách nhau không quá $360°/N$ trên vòng tròn, nên có một luỹ thừa là phép quay quanh $\vec n$ một góc nhỏ hơn $360°/N$. Lặp lại phép quay nhỏ đó đạt tới mọi góc quanh $\vec n$ với sai số không quá $360°/N$.

Liên hợp bởi H cho trục thứ hai. Vì H hoán đổi $X$ và $Z$ và đưa $Y$ thành $-Y$, cổng $H\,(T \cdot HTH)\,H$ quay cùng góc $\theta$ quanh $\vec m$ theo hướng $(c, -s, c)$. Các phép quay quanh hai trục khác nhau kết hợp lại thành mọi phép quay, như phân tích Euler của Bài 1.4 làm với $y$ và $z$. Vậy các tích của H và T xấp xỉ được mọi cổng một qubit, và cùng với CNOT và mục trước, mọi phép unita trên số qubit bất kỳ.

::: result H, T và CNOT là phổ dụng xấp xỉ
Mọi phép unita trên số qubit bất kỳ đều xấp xỉ được với độ chính xác tuỳ ý bằng các mạch gồm H, T và CNOT.
:::

Chứng minh này chặt chẽ nhưng chậm. Bước chuồng bồ câu cần khoảng $360°/\delta$ luỹ thừa để đạt độ chính xác $\delta$, nên cách dựng này cho các chuỗi có độ dài tăng như $1/\delta$. Với $\delta = 10^{-8}$ radian, điều đó là vô vọng.

## Chuỗi ngắn: phép đệ quy Solovay–Kitaev

Solovay và Kitaev chứng minh rằng độ dài chỉ cần tăng như một luỹ thừa của $\log(1/\varepsilon)$. Dawson và Nielsen viết chứng minh thành một thuật toán đệ quy ngắn, chạy như sau.

1. **Một bảng các chuỗi ngắn.** Liệt kê mọi cổng khác nhau mà H, T và T† tạo ra với tối đa một số cổng cố định nào đó. Với mọi mục tiêu, mục gần nhất trong bảng là một xấp xỉ thô trong phạm vi $\varepsilon_0$ nào đó.
2. **Sửa phép quay dư.** Cho một xấp xỉ $U_0$ của mục tiêu $U$, phần dư $\Delta = U U_0^\dagger$ là một phép quay nhỏ với góc $\delta$. Viết nó thành một **giao hoán tử nhóm** (group commutator) $\Delta = V W V^\dagger W^\dagger$ của hai phép quay góc $\varphi$ cỡ $\sqrt{\delta}$. Điều này khả thi vì giao hoán tử của hai phép quay nhỏ quanh hai trục vuông góc là một phép quay góc cỡ $\varphi^2$ quanh trục thứ ba.
3. **Đệ quy.** Xấp xỉ $V$ và $W$ bằng chính thủ tục này ở tầng thấp hơn một bậc và trả về $V W V^\dagger W^\dagger U_0$.

Mẹo nằm ở bước 3. Sai số trong $V$ và $W$ triệt tiêu ở bậc một trong giao hoán tử, vì mỗi cổng xuất hiện một lần cùng với nghịch đảo của nó. Phần còn lại là tích của sai số của chúng với độ lớn của $V$ và $W$, cỡ $\varepsilon \cdot \sqrt{\varepsilon}$. Vì vậy mỗi tầng biến sai số $\varepsilon$ thành khoảng $\varepsilon^{3/2}$, trong khi độ dài tăng gấp 5, cho năm mảnh $U_0, V, W, V^\dagger, W^\dagger$.

::: result Định lý Solovay–Kitaev
Với một tập hữu hạn các cổng một qubit chứa nghịch đảo của mỗi cổng và có các tích tiến gần tuỳ ý tới mọi cổng, mọi cổng một qubit đều xấp xỉ được trong phạm vi $\varepsilon$ bằng một chuỗi gồm $O(\log^c(1/\varepsilon))$ cổng. Trong thuật toán của Dawson và Nielsen, $c \approx 3.97$, và chuỗi được tìm ra trong thời gian $O(\log^{2.71}(1/\varepsilon))$.
:::

Số mũ đến trực tiếp từ hai hệ số: sau $k$ tầng, độ dài bằng $5^k$ lần độ dài trong bảng và sai số cỡ $\varepsilon_0^{(3/2)^k}$, nên độ dài tăng như $\log^{\ln 5 / \ln 1.5}(1/\varepsilon) = \log^{3.97}(1/\varepsilon)$.

<figure class="wg-fig">
<div class="wg" data-widget="approx"><p class="wg-alt">Xấp xỉ tương tác một cổng một qubit bằng H, T và T dagger. Mục tiêu là một phép quay quanh z với góc đặt bằng thanh trượt, hoặc một phép quay ngẫu nhiên. Một thanh trượt đặt độ dài chuỗi dài nhất được tìm, từ 0 tới 20 cổng, và một ô cho thấy sai số nhỏ nhất trong mọi chuỗi đó cùng số cổng khác nhau mà chúng tạo ra. Các nút chọn tầng Solovay-Kitaev từ 0 tới 4, và một ô cho thấy sai số cùng số cổng của tầng đó, kèm chuỗi viết ra đầy đủ. Một biểu đồ với các trục logarit vẽ sai số theo số cổng cho cả hai phương pháp.</p></div>
<figcaption><b>Tự thử.</b> Kéo độ dài tìm kiếm từ 0 tới 20 và theo dõi đường cong xám: hàng chục nghìn chuỗi chỉ đưa bạn tới sai số vài độ. Sau đó đi qua từng tầng Solovay–Kitaev. Đặt θ bằng 45° hoặc 90° để tìm những cổng mà H và T đạt tới chính xác, và thử vài phép quay ngẫu nhiên.</figcaption>
</figure>

## Ít cổng T nhất

Solovay–Kitaev dùng được cho mọi bộ cổng, đó là điểm mạnh của nó và cũng là lý do nó chưa phải hồi kết của câu chuyện. Trên một máy có sửa lỗi, các cổng H, S và CNOT, gọi chung là **cổng Clifford** (Clifford gates), tương đối rẻ để bảo vệ, còn mỗi cổng T tiêu thụ một tài nguyên được chuẩn bị đặc biệt, một **trạng thái ma thuật** (magic state), vốn tốn kém để tạo ra (Phần 4). Khi đó chi phí của một mạch được đo bằng **số cổng T** (T-count), tức số cổng T và T†, còn các cổng Clifford được coi là miễn phí.

Phép đếm cho thấy số cổng T có thể thấp tới đâu. Liệt kê mọi cổng một qubit khác nhau, bỏ qua pha toàn cục, mà các cổng Clifford cùng tối đa $n$ cổng T tạo ra, ta được đúng $24 \times (3 \cdot 2^n - 2)$: 24 cổng Clifford một qubit khi $n = 0$, thêm 72 cổng với một cổng T, và với mỗi cổng T thêm vào thì số cổng mới gấp đôi. Mặt khác, các phép quay nằm trong phạm vi $\delta$ quanh một phép quay cho trước chiếm một phần của mọi phép quay co lại như $\delta^3$, vì không gian các phép quay có ba chiều (ba góc Euler). Để có một cổng nằm trong phạm vi $\delta$ quanh mọi mục tiêu, danh sách phải dài ít nhất cỡ $\delta^{-3}$, nên $2^n \gtrsim \delta^{-3}$ và

$$ n \;\gtrsim\; 3 \log_2 \frac{1}{\delta}. $$

Năm 2016, Neil Ross và Peter Selinger đưa ra một thuật toán đạt gần số đếm này với các phép quay quanh z: trong trường hợp điển hình, nó dùng $3 \log_2(1/\varepsilon) + O(\log\log(1/\varepsilon))$ cổng T, trong đó $\varepsilon$ là sai số đo bằng chuẩn toán tử, với sai số nhỏ thì bằng khoảng một nửa phép quay dư. Nó dựa trên lý thuyết số thay vì tìm kiếm. Với $\varepsilon = 10^{-10}$, số cổng là khoảng $3 \times 33.2 \approx 100$ cổng T, ít hơn nhiều so với Solovay–Kitaev.

::: pitfall "H và T đã phổ dụng xấp xỉ thì không cần CNOT"
H và T phổ dụng xấp xỉ cho một qubit. Trên nhiều qubit, các cổng một qubit không bao giờ tạo ra rối lượng tử, nên vẫn cần một cổng hai qubit như CNOT.
:::

::: pitfall "Sai số nhỏ trên mỗi cổng không quan trọng"
Chúng cộng dồn. Với một mạch 10,000 cổng, mỗi cổng chính xác tới 0.1°, cận trong trường hợp xấu nhất là 1,000°, tức không bảo đảm được gì cả. Độ chính xác trên mỗi cổng phải được đặt theo độ dài của cả mạch.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Trên các máy hiện nay, chưa có sửa lỗi, các phép quay liên tục là cổng gốc: các bộ xử lý siêu dẫn thực hiện $R_z(\theta)$ với mọi góc bằng cách dịch pha của các xung về sau, tức cổng Z ảo của Bài 1.4. Các trình biên dịch chuyển một mạch thành cổng gốc của từng máy mà không cần tới Solovay–Kitaev.

Trên các máy có sửa lỗi, danh sách cổng trở nên hữu hạn, và cổng T chiếm phần lớn hoá đơn. Mạch Toffoli trong giáo trình dùng bảy cổng T hoặc T†. Trong [thí nghiệm GPU-in-the-loop](/posts/gpu-in-the-loop/), một cổng Toffoli logic trên một máy ion bẫy chạy đúng như vậy: bảy bước T, mỗi bước tiêu thụ một trạng thái ma thuật và kết thúc tại một ngã rẽ, nơi cỗ máy quyết định, từ các tín hiệu lỗi đã giải mã, có tác động thêm một phép hiệu chỉnh hay không. Vì vậy các ước lượng tài nguyên cho thuật toán lớn được nêu theo số cổng T hoặc cổng Toffoli, và mỗi phép quay góc tuỳ ý trong thuật toán được thay bằng một số cổng T tìm ra bằng những phương pháp như của Ross và Selinger. Bài 1.11 tiếp tục với các phép đo và quyết định; Phần 4 trình bày trạng thái ma thuật.
:::

## Tóm tắt

- Một bộ cổng là phổ dụng nếu nó dựng chính xác mọi phép unita, và phổ dụng xấp xỉ nếu nó tiến tới trong phạm vi sai số bất kỳ được chọn. Một tập hữu hạn chỉ có thể phổ dụng xấp xỉ.
- Controlled-$U$ cần hai CNOT và bốn cổng một qubit. Qua thêm vài bước, các cổng một qubit cùng CNOT dựng được mọi phép unita trên số qubit bất kỳ (Barenco và các đồng nghiệp, 1995). Dù vậy phần lớn phép unita vẫn cần khoảng $4^n/3$ cổng.
- Sai số được đo bằng phép quay dư, và sai số cộng dồn dọc theo mạch.
- $T \cdot HTH$ là một phép quay một phần vô tỉ của vòng tròn, và liên hợp bởi H cho trục thứ hai. Vì vậy H và T xấp xỉ được mọi cổng một qubit, và cùng CNOT là mọi phép unita.
- Solovay–Kitaev dựng các xấp xỉ có độ dài $O(\log^{3.97}(1/\varepsilon))$ bằng cách sửa phép quay dư với các giao hoán tử nhóm. Phép đếm cho thấy cần ít nhất khoảng $3\log_2(1/\delta)$ cổng T, và Ross cùng Selinger đạt gần mức đó với các phép quay quanh z.

## Bài tập

::: exercise 1 · Khởi động
Chứng minh rằng $T^2 = S$, $T^4 = Z$ và $T^8 = I$. Những phép quay $R_z(\theta)$ nào được các luỹ thừa của T tạo ra chính xác, sai khác pha toàn cục?

::: solution
$T = \mathrm{diag}(1, e^{i\pi/4})$, nên $T^k = \mathrm{diag}(1, e^{ik\pi/4})$. Với $k = 2$, đó là $\mathrm{diag}(1, i) = S$, với $k = 4$ là $\mathrm{diag}(1, -1) = Z$, và với $k = 8$ là $I$. Vì $\mathrm{diag}(1, e^{i\theta}) = e^{i\theta/2} R_z(\theta)$, các luỹ thừa của T cho chính xác các phép quay $R_z(\theta)$ với $\theta$ là bội của 45°.
:::
:::

::: exercise 2 · Khởi động
Một thuật toán chứa 5,000 cổng quay, và cả mạch phải nằm trong phạm vi 0.5° so với lý tưởng. Mỗi phép quay được xấp xỉ phải chính xác tới đâu, nếu bạn dựa vào cận trong trường hợp xấu nhất?

::: solution
Sai số cộng dồn, nên chỉ cần mỗi phép quay nằm trong phạm vi $0.5° / 5000 = 10^{-4}$ độ, khoảng $1.7 \times 10^{-6}$ radian.
:::
:::

::: exercise 3 · Cốt lõi
Dùng cách dựng controlled-$U$ cho $U = R_y(\gamma)$. Tìm $\alpha, \beta, \gamma, \delta$ và các cổng $A$, $B$, $C$, rồi kiểm tra bằng tay rằng $ABC = I$ và $AXBXC = R_y(\gamma)$.

::: solution
Ở đây $\alpha = \beta = \delta = 0$, nên $A = R_y(\gamma/2)$, $B = R_y(-\gamma/2)$ và $C = I$. Khi đó $ABC = R_y(\gamma/2) R_y(-\gamma/2) = I$. Và $XBX = R_y(\gamma/2)$, nên $AXBXC = R_y(\gamma/2) R_y(\gamma/2) = R_y(\gamma)$. Không cần cổng pha trên qubit điều khiển. Mạch là: CNOT, $R_y(-\gamma/2)$ trên qubit đích, CNOT, $R_y(\gamma/2)$ trên qubit đích.
:::
:::

::: exercise 4 · Cốt lõi
Với ba qubit, gần như mọi phép unita cần bao nhiêu cổng một qubit? Hai cổng một qubit liên tiếp trên cùng một dây có thể gộp thành một. Dùng điều này để chứng minh rằng một mạch như vậy cần ít nhất 9 CNOT.

::: solution
Có $4^3 - 1 = 63$ tham số thực và mỗi cổng một qubit mang theo 3, nên cần ít nhất 21 cổng một qubit. Không có CNOT, các cổng một qubit gộp lại thành tối đa một cổng trên mỗi dây, tổng cộng 3. Mỗi CNOT chạm vào hai dây, nên sau nó có tối đa hai cổng một qubit mới đứng được mà không bị gộp, mỗi cổng trên một dây của nó. Với $k$ CNOT, có tối đa $3 + 2k$ cổng một qubit hữu ích, và $3 + 2k \ge 21$ đòi hỏi $k \ge 9$. Một phép đếm tinh hơn, có dùng thêm việc một số phép quay trượt qua được CNOT, còn nâng cận này lên cao hơn.
:::
:::

::: exercise 5 · Cốt lõi
Kiểm tra phép quay $T \cdot HTH$: tìm góc $\theta$ của nó làm tròn tới độ và trục của nó dưới dạng vectơ đơn vị. Sau đó tìm trục của $H\,(T \cdot HTH)\,H$.

::: solution
Với $c = \cos 22.5° \approx 0.924$ và $s = \sin 22.5° \approx 0.383$, phần đơn vị là $c^2 \approx 0.854 = \cos\frac{\theta}{2}$, nên $\frac{\theta}{2} \approx 31.4°$ và $\theta \approx 63°$. Trục là $(cs, s^2, cs)$ đã chuẩn hoá, tức $(c, s, c)/\sqrt{2c^2 + s^2} \approx (0.679, 0.281, 0.679)$. Liên hợp bởi H hoán đổi thành phần $x$ và $z$ và lật $y$: $(0.679, -0.281, 0.679)$.
:::
:::

::: exercise 6 · Thử thách
Giải thích bước "góc của một phép quay không đổi khi cả hai cổng được nhân với cùng một cổng": chứng minh rằng $\delta(GV, GU) = \delta(V, U)$ và $\delta(VG, UG) = \delta(V, U)$ với mọi cổng $G$. Sau đó mở rộng cận cho hai cổng thành $m$ cổng.

::: solution
$\delta(V, U)$ là góc của $V U^\dagger$. Với phép nhân bên trái, $(GV)(GU)^\dagger = G\, V U^\dagger G^\dagger$, một phép quay bị liên hợp bởi $G$: cùng góc, quanh một trục đã bị quay. Với phép nhân bên phải, $(VG)(UG)^\dagger = V G G^\dagger U^\dagger = V U^\dagger$, cùng phép quay. Với $m$ cổng, quy nạp: $\delta(V_m \cdots V_1, U_m \cdots U_1) \le \delta(V_m \cdot V_{m-1} \cdots V_1, V_m \cdot U_{m-1} \cdots U_1) + \delta(V_m \cdot U_{m-1} \cdots U_1, U_m \cdot U_{m-1} \cdots U_1)$. Số hạng đầu bằng $\delta(V_{m-1} \cdots V_1, U_{m-1} \cdots U_1)$ và số hạng thứ hai bằng $\delta(V_m, U_m)$; áp dụng giả thiết quy nạp cho số hạng đầu.
:::
:::

::: exercise 7 · Thử thách
Với các phép quay mặt cầu Bloch được chọn ngẫu nhiên đều, khả năng góc quay không quá $\delta$ là $(\delta - \sin\delta)/\pi$, xấp xỉ $\delta^3 / (6\pi)$ khi $\delta$ nhỏ. Kết hợp điều này với số đếm $24 \times (3 \cdot 2^n - 2)$ để ước lượng số cổng T nhỏ nhất $n$ sao cho có thể có một cổng nằm trong phạm vi $\delta = 10^{-6}$ radian quanh mọi mục tiêu. So sánh với $3 \log_2(1/\delta)$.

::: solution
Mỗi cổng trong danh sách phủ một phần cỡ $\delta^3 / (6\pi)$ của mọi phép quay, nên để phủ toàn bộ cần ít nhất $6\pi / \delta^3$ cổng. Với $n$ lớn, số đếm vào khoảng $72 \cdot 2^n$, nên $2^n \ge 6\pi / (72\, \delta^3) \approx 0.26 \times 10^{18}$, cho $n \ge \log_2 0.26 + 3 \log_2 10^6 \approx -1.9 + 59.8 \approx 58$. Công thức $3\log_2(1/\delta)$ cho khoảng 60: hằng số thay đổi rất ít, và số hạng $3\log_2$ là toàn bộ câu chuyện.
:::
:::
