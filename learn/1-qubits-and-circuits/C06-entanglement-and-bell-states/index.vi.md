---
title: Rối lượng tử và trạng thái Bell
dek: "Năm 1935, Einstein, Podolsky và Rosen mô tả hai hạt mà phép đo trên chúng khớp nhau hoàn hảo dù chúng cách xa nhau đến đâu, và kết luận rằng cơ học lượng tử hẳn chưa đầy đủ. Cùng năm đó, Schrödinger đặt tên cho tính chất này là rối lượng tử. Bài này dựng bốn trạng thái Bell từ một cổng H và một cổng CNOT, cho thấy mỗi qubit trong cặp trông thế nào khi đứng riêng, và giải thích vì sao sự khớp nhau hoàn hảo đó không thể mang theo thông điệp."
keywords: ["rối lượng tử", "trạng thái Bell", "cơ sở Bell", "EPR", "Einstein-Podolsky-Rosen", "trạng thái tích", "tương quan", "singlet", "trạng thái GHZ", "không truyền tín hiệu", "phép đo Bell", "Schrödinger", "tác động ma quái từ xa", "Micius"]
before: "Bài 1.5 cho CNOT và cách đọc mạch, và Bài 1.3 cho phép đo theo một trục bất kỳ và các trung bình ⟨X⟩, ⟨Y⟩, ⟨Z⟩."
objectives:
  - Dựng bốn trạng thái Bell bằng H và CNOT, và kiểm tra một trạng thái hai qubit có rối hay không
  - Dự đoán kết quả chung khi đo cả hai qubit của một trạng thái Bell theo cùng một trục hoặc theo các trục khác nhau
  - Giải thích vì sao mỗi qubit của một cặp Bell, khi đứng riêng, cho một lần tung đồng xu công bằng theo mọi trục
  - Chứng minh rằng không lựa chọn nào ở một đầu của cặp Bell làm thay đổi thống kê ở đầu kia
reading:
  - ref: epr-1935
    where: "Bài báo, bốn trang"
    why: "Lập luận gốc rằng một lý thuyết cho phép những tương quan như vậy hẳn chưa đầy đủ. Hãy đọc để thấy định nghĩa của họ về một yếu tố thực tại, thứ mà Bài 1.9 đem ra kiểm nghiệm."
  - ref: schrodinger-1935
    where: "Hai trang đầu"
    why: "Câu trả lời của Schrödinger, trong đó ông đưa ra từ rối lượng tử (entanglement) và gọi nó là đặc điểm tiêu biểu của cơ học lượng tử."
  - ref: nielsen-chuang
    where: "Mục 1.3.6, Example: Bell states; Mục 2.6, EPR and the Bell inequality"
    why: "Các trạng thái Bell như đầu ra của mạch, và phần vật lý đứng sau lập luận EPR."
  - ref: watrous-basics
    where: "Bài 2, Multiple systems"
    why: "Trạng thái tích và trạng thái rối được định nghĩa cẩn thận, cùng các trạng thái Bell và tác dụng của việc đo một phần của cặp."
  - ref: yin-2017
    where: "Bài báo"
    why: "Các cặp photon rối được gửi từ vệ tinh Micius xuống hai trạm mặt đất cách nhau 1,203 km, và vẫn khớp nhau khi tới nơi."
quiz:
  - q: "Tác động H lên qubit 1 của $\\ket{00}$, rồi một CNOT từ qubit 1 sang qubit 2. Kết quả là gì?"
    options: ["$\\frac{1}{\\sqrt2}\\left(\\ket{00} + \\ket{11}\\right)$", "$\\ket{+}\\ket{0}$", "$\\frac{1}{\\sqrt2}\\left(\\ket{01} + \\ket{10}\\right)$", "$\\ket{11}$"]
    answer: 0
    why: "H cho $\\frac{1}{\\sqrt2}(\\ket{00} + \\ket{10})$, và CNOT lật qubit 2 trong số hạng thứ hai."
  - q: "Trạng thái hai qubit nào sau đây là trạng thái rối?"
    options: ["$\\frac{1}{\\sqrt2}\\left(\\ket{01} - \\ket{10}\\right)$", "$\\frac{1}{\\sqrt2}\\left(\\ket{00} + \\ket{01}\\right)$", "$\\frac12\\left(\\ket{00} + \\ket{01} + \\ket{10} + \\ket{11}\\right)$", "$\\ket{10}$"]
    answer: 0
    why: "Một trạng thái là trạng thái tích khi và chỉ khi $c_{00}c_{11} = c_{01}c_{10}$. Với trạng thái đầu tiên, vế trái bằng 0 còn vế phải bằng $-\\frac12$. Các trạng thái còn lại là $\\ket{0}\\ket{+}$, $\\ket{+}\\ket{+}$ và $\\ket{1}\\ket{0}$."
  - q: "Alice đo qubit của mình trong $\\frac{1}{\\sqrt2}\\left(\\ket{00} + \\ket{11}\\right)$ theo $x$ và được $\\ket{-}$. Sau đó Bob đo theo $x$. Khả năng Bob được $\\ket{-}$ là bao nhiêu?"
    options: ["$\\frac12$", "1", "0", "Phụ thuộc vào khoảng cách"]
    answer: 1
    why: "Trạng thái này cũng bằng $\\frac{1}{\\sqrt2}\\left(\\ket{++} + \\ket{--}\\right)$. Kết quả $\\ket{-}$ của Alice để qubit của Bob ở $\\ket{-}$."
  - q: "Alice và Bob dùng chung một cặp Bell. Alice có thể gửi tín hiệu cho Bob bằng cách chọn đo theo $z$ hay theo $x$ không?"
    options: ["Có, nếu Bob đo theo $z$", "Có, nhưng chỉ với tốc độ ánh sáng", "Chỉ khi họ dùng chung nhiều hơn một cặp", "Không: kết quả của Bob là một lần tung đồng xu công bằng, bất kể Alice làm gì"]
    answer: 3
    why: "Sau cả hai lựa chọn, qubit của Bob ở một trong hai trạng thái đối nhau với khả năng như nhau, và hỗn hợp đó cho anh kết quả 50:50 theo mọi trục. Tương quan chỉ xuất hiện khi so hai danh sách kết quả với nhau."
  - q: "Một qubit của cặp Bell, khi đứng riêng, nằm ở đâu trên mặt cầu Bloch?"
    options: ["Ở cực bắc", "Ở tâm khối cầu", "Trên xích đạo", "Nó không có vị trí vì nó không phải qubit"]
    answer: 1
    why: "Các trung bình $\\langle X\\rangle$, $\\langle Y\\rangle$ và $\\langle Z\\rangle$ của nó đều bằng 0, nên mũi tên của nó có độ dài 0. Bài 1.2 đã nhắc rằng các điểm bên trong khối cầu mô tả hỗn hợp; tâm là điểm bất định nhất."
---

Tháng 5 năm 1935, tạp chí *Physical Review* đăng một bài báo bốn trang của Albert Einstein, Boris Podolsky và Nathan Rosen, với nhan đề là một câu hỏi: có thể coi mô tả của cơ học lượng tử về thực tại vật lý là đầy đủ không? Họ hình dung hai hạt tương tác với nhau rồi bay xa nhau. Cơ học lượng tử cho phép một trạng thái chung, trong đó đo hạt thứ nhất cho bạn biết chắc chắn cùng phép đo đó trên hạt thứ hai sẽ cho kết quả gì, dù bạn chọn phép đo nào trong hai phép đo không tương thích. Đo hạt thứ nhất không thể làm xáo trộn hạt thứ hai nếu chúng ở xa nhau. Vì vậy, các tác giả lập luận, hạt thứ hai hẳn đã mang sẵn cả hai đáp án từ đầu, và vì cơ học lượng tử không có cách nào viết ra cả hai, nó hẳn chưa đầy đủ.
{: .lead-in }

Erwin Schrödinger trả lời trong vòng vài tháng. Trong một bài báo được nhận ở Cambridge vào tháng 8 năm đó, ông đặt tên cho các trạng thái chung này là rối lượng tử (entanglement), và gọi nó là "nét đặc trưng của cơ học lượng tử". Einstein không bao giờ chấp nhận điều đó. Trong một lá thư năm 1947 gửi Max Born, ông mô tả hiệu ứng này là tác động ma quái từ xa. Câu hỏi ông đặt ra vẫn thuộc về triết học trong gần ba mươi năm, cho tới khi John Bell biến nó thành một con số mà thí nghiệm có thể đo được, chủ đề của Bài 1.9.

Phần vật lý thì đã có từ đầu. Hai qubit là đủ cho tất cả, và hai cổng tạo ra trạng thái đó. Bài này dựng nó, đo nó, và cho thấy nó làm được gì và không làm được gì.

## Một H và một CNOT tạo thành một trạng thái Bell

Bắt đầu với hai qubit ở $\ket{00}$. Tác động H lên qubit 1 rồi một CNOT từ qubit 1 sang qubit 2:

$$ \ket{00} \;\xrightarrow{\;H\;}\; \frac{1}{\sqrt2}\left(\ket{00} + \ket{10}\right) \;\xrightarrow{\;\text{CNOT}\;}\; \frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right) = \ket{\Phi^+}. $$

Đo cả hai qubit theo cơ sở chuẩn. Kết quả là 00 hoặc 11, mỗi kết quả với xác suất $\frac12$, và không bao giờ là 01 hay 10. Mỗi qubit đứng riêng là một đồng xu công bằng. Hai đồng xu luôn rơi cùng một mặt.

Mô tả đó chưa có gì lạ. Một đôi găng tay đặt trong hai chiếc hộp cũng hành xử như vậy: mở một hộp, thấy chiếc găng tay trái, bạn biết chiếc kia là găng tay phải, dù nó ở xa đến đâu. Điều bất ngờ xuất hiện khi bạn đo theo các trục khác, vài mục nữa.

## Rối nghĩa là không phải trạng thái tích

Bài 1.5 đã viết trạng thái của hai qubit độc lập thành một tích tensor, $\ket{a}\otimes\ket{b}$. Rối lượng tử là khi mô tả đó không còn đúng.

::: definition Trạng thái rối
Một trạng thái của hai qubit là **trạng thái tích** (product state) nếu nó viết được dưới dạng $\ket{a}\otimes\ket{b}$ với các trạng thái một qubit $\ket{a}$ và $\ket{b}$ nào đó. Ngược lại, nó là **trạng thái rối** (entangled).
:::

Với hai qubit có một phép thử nhanh. Khai triển $(\alpha\ket{0} + \beta\ket{1}) \otimes (\gamma\ket{0} + \delta\ket{1})$ cho $c_{00}c_{11} = \alpha\delta\beta\gamma = c_{01}c_{10}$. Ngược lại, mỗi khi $c_{00}c_{11} = c_{01}c_{10}$ thì trạng thái phân tích được thành tích. Vậy:

::: result Phép thử cho hai qubit
$\sum c_{ab}\ket{ab}$ là trạng thái tích khi và chỉ khi $c_{00}c_{11} - c_{01}c_{10} = 0$. Hai lần độ lớn của hiệu này, $2\abs{c_{00}c_{11} - c_{01}c_{10}}$, đo mức độ rối của trạng thái, từ 0 với trạng thái tích tới 1 với trạng thái Bell.
:::

Với $\ket{\Phi^+}$, hiệu này bằng $\frac12 - 0$, lớn nhất có thể. Hình tương tác dựng mạch dưới đây báo cùng con số này ở mọi cột, để bạn xem CNOT tạo ra nó.

## Bốn trạng thái Bell

Đưa bốn trạng thái cơ sở vào cùng một mạch, bốn trạng thái rối khác nhau đi ra:

<div class="table-wrap" markdown="1">

| Đầu vào | Đầu ra | Tên | Đo theo cơ sở chuẩn |
|---|---|---|---|
| $\ket{00}$ | $\frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right)$ | $\ket{\Phi^+}$ | luôn khớp |
| $\ket{10}$ | $\frac{1}{\sqrt2}\left(\ket{00} - \ket{11}\right)$ | $\ket{\Phi^-}$ | luôn khớp |
| $\ket{01}$ | $\frac{1}{\sqrt2}\left(\ket{01} + \ket{10}\right)$ | $\ket{\Psi^+}$ | luôn ngược nhau |
| $\ket{11}$ | $\frac{1}{\sqrt2}\left(\ket{01} - \ket{10}\right)$ | $\ket{\Psi^-}$ | luôn ngược nhau |

</div>

Bit đầu vào của qubit 2 quyết định cặp khớp nhau ($\Phi$) hay ngược nhau ($\Psi$); bit đầu vào của qubit 1 quyết định dấu giữa hai số hạng. Bốn đầu ra vuông góc với nhau, nên chúng tạo thành một cơ sở của không gian hai qubit, gọi là **cơ sở Bell** (Bell basis). Chạy mạch theo chiều ngược lại, CNOT rồi H, sẽ biến mỗi trạng thái Bell trở về trạng thái cơ sở tương ứng, và một phép đo chuẩn sau đó cho biết đó là trạng thái nào. Đó là một **phép đo Bell** (Bell measurement), và Bài 1.8 dùng nó hai lần.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="2" data-preset="H:1 CX:1>2" data-title="Bốn trạng thái Bell" data-presets="Φ+=H:1 CX:1>2;Φ−=X:1 H:1 CX:1>2;Ψ+=X:2 H:1 CX:1>2;Ψ−=X:1 X:2 H:1 CX:1>2;Φ+ đo theo x=H:1 CX:1>2 H:1 H:2;Phép đo Bell=X:1 H:1 CX:1>2 CX:1>2 H:1"><p class="wg-alt">Trình dựng mạch tương tác cho hai qubit, nạp sẵn H trên qubit 1 và một CNOT từ qubit 1 sang qubit 2. Các cột và mặt số pha cho thấy bốn biên độ sau một cột bất kỳ; một ô cho biết hai qubit có rối với nhau không và khả năng mỗi qubit đọc ra 1; một nút đo mạch 100 lần. Các nút có sẵn nạp mạch cho bốn trạng thái Bell, cho trạng thái Bell được đo theo x trên cả hai qubit, và cho một trạng thái Bell theo sau là mạch ngược, đưa nó trở về một trạng thái cơ sở.</p></div>
<figcaption><b>Tự thử.</b> Đi qua từng bước của Φ+ và xem chỉ số rối nhảy lên tại CNOT. Bấm <i>Đo 100 lần</i> cho từng trạng thái trong bốn trạng thái Bell. Sau đó nạp <i>Φ+ đo theo x</i>: các cổng H thêm vào đo cả hai qubit theo x, và chúng vẫn khớp nhau. Cuối cùng, nạp <i>Phép đo Bell</i> và xem trạng thái cơ sở nào quay trở lại.</figcaption>
</figure>

## Khớp nhau theo mọi trục

Đến đây thì đôi găng tay không còn đúng nữa. Viết lại $\ket{\Phi^+}$ trong cơ sở X, dùng $\ket{0} = \frac{1}{\sqrt2}(\ket{+} + \ket{-})$ và $\ket{1} = \frac{1}{\sqrt2}(\ket{+} - \ket{-})$. Các số hạng chéo triệt tiêu và

$$ \ket{\Phi^+} = \frac{1}{\sqrt2}\left(\ket{++} + \ket{--}\right). $$

Đo theo $x$ ở cả hai phía, cặp này vẫn luôn khớp nhau. Một chiếc găng tay là trái hoặc phải; nó không có tính chất thứ hai nào cũng tương quan hoàn hảo với chiếc kia theo cùng cách đó. Cặp qubit thì có cả một họ những tính chất như vậy, và tính chất nào hiện ra phụ thuộc vào trục mà hai người làm thí nghiệm chọn.

Để thấy cả họ, cho Alice đo theo một trục $\vec a$ và Bob đo theo một trục $\vec b$, cả hai đều trong mặt phẳng $x$-$z$. Giả sử đáp án của Alice là $+$. Với $\ket{\Phi^+}$, điều đó để qubit của Bob tại điểm $\vec a$, đúng nơi đáp án của Alice chỉ tới; Bài tập 7 cho thấy vì sao. Khi đó Bob được $+$ với xác suất $\cos^2\frac{\Theta}{2}$, trong đó $\Theta$ là góc giữa $\vec a$ và $\vec b$, theo quy tắc của Bài 1.3. Điều tương tự đúng khi Alice được $-$. Vậy:

::: result Sự khớp nhau trong một cặp Bell
Với $\ket{\Phi^+}$, khi Alice và Bob đo theo hai trục trong mặt phẳng $x$-$z$ cách nhau một góc $\Theta$,

$$ P(\text{cùng đáp án}) = \cos^2\frac{\Theta}{2}. $$

Cùng một trục, $\Theta = 0$: họ luôn khớp nhau. Hai trục ngược chiều: họ luôn ngược nhau. Hai trục cách nhau 90°: không có tương quan nào.
:::

Với các trục có thành phần $y$, quy tắc thêm một dấu: đo theo $y$, $\ket{\Phi^+}$ luôn cho kết quả ngược nhau. Singlet $\ket{\Psi^-}$ gọn gàng nhất trong bốn trạng thái: theo mọi trục, miễn là cùng một trục cho cả hai, hai qubit của nó luôn ngược nhau. Đó là trạng thái mà David Bohm dùng năm 1951 để phát biểu lại lập luận EPR bằng spin, và là trạng thái xuất hiện trong phần lớn các phiên bản giáo trình của câu chuyện.

Công thức $\cos^2\frac{\Theta}{2}$ trông vô hại. Bài 1.9 cho thấy không đôi găng tay nào, và không danh sách đáp án nào được chuẩn bị trước, có thể tái tạo nó cho ba hay bốn góc khác nhau cùng lúc.

## Mỗi qubit đứng riêng là một đồng xu công bằng

Hãy nhìn riêng qubit của Alice, bỏ qua qubit của Bob. Dù đo theo trục nào, cô cũng được $+$ và $-$ thường xuyên như nhau: các xác suất ở trên cộng lại thành $\frac12$ cho mỗi đáp án của cô. Các trung bình $\langle X\rangle$, $\langle Y\rangle$ và $\langle Z\rangle$ của cô đều bằng 0, nên theo Bài 1.3, mũi tên của qubit cô có độ dài 0. Nó nằm ở tâm khối cầu Bloch.

Bài 1.2 nói rằng các điểm bên trong khối cầu mô tả hỗn hợp, tức những qubit có trạng thái bất định theo nghĩa thông thường. Tâm là điểm bất định nhất, một qubit mà không gì có thể dự đoán theo bất kỳ trục nào. Mỗi nửa của một cặp Bell đều ở trong tình trạng đó. Cả cặp thì ở một trạng thái xác định, không có gì bất định, vậy mà không phần nào có trạng thái của riêng mình. Toàn bộ thông tin nằm trong mối quan hệ giữa hai phần. Bài 3.2 đưa ra công cụ để mô tả một phần của một hệ lớn hơn, tức vết riêng phần.

## Không thông điệp nào được truyền đi

Giả sử Alice và Bob mỗi người giữ một qubit của $\ket{\Phi^+}$, ở hai thành phố khác nhau. Alice đo và được một kết quả; qubit của Bob tức thì nằm tại một điểm xác định. Alice có thể dùng điều này để gửi cho Bob một thông điệp không?

Cô không thể. Giả sử cô đo theo $z$. Khi đó qubit của Bob là $\ket{0}$ hoặc $\ket{1}$, mỗi khả năng với xác suất $\frac12$. Giả sử cô đo theo $x$ thay vào đó. Khi đó qubit của Bob là $\ket{+}$ hoặc $\ket{-}$, mỗi khả năng với xác suất $\frac12$. Bob không biết kết quả của Alice, nên thứ anh giữ là một hỗn hợp đều trong cả hai trường hợp, và một hỗn hợp đều của hai điểm đối nhau cho một đồng xu công bằng theo mọi trục. Dù anh đo gì, thống kê của anh vẫn như nhau, bất kể Alice đo theo $z$, theo $x$, hay không đo gì.

Lý do tổng quát là các thao tác của Alice đều là cổng và phép đo chỉ trên qubit của cô, tức các phép toán dạng $U \otimes I$, và chúng không bao giờ thay đổi xác suất kết quả của Bob. Bài tập 6 kiểm tra một trường hợp. Các tương quan là có thật, nhưng chúng chỉ xuất hiện khi danh sách kết quả của Alice được đặt cạnh danh sách của Bob, và việc đưa hai danh sách lại gần nhau cần một thông điệp thông thường, không nhanh hơn ánh sáng. Tác động ma quái của Einstein có mặt trong các tương quan, và vắng mặt trong mọi thứ có thể dùng để truyền tín hiệu.

## Nhiều hơn hai qubit

Thêm một qubit thứ ba và một CNOT thứ hai, từ qubit 2 sang qubit 3, và $\ket{\Phi^+}$ lớn lên thành

$$ \ket{\text{GHZ}} = \frac{1}{\sqrt2}\left(\ket{000} + \ket{111}\right), $$

đặt theo tên Daniel Greenberger, Michael Horne và Anton Zeilinger, những người nghiên cứu nó năm 1989. Ba qubit của nó luôn khớp nhau theo cơ sở chuẩn, và mỗi qubit đứng riêng là một đồng xu công bằng. Một chuỗi CNOT mở rộng mẫu này cho số qubit bất kỳ, và các phòng thí nghiệm dùng các "trạng thái mèo" (cat states) thu được như một phép thử sức chịu đựng: một trạng thái GHZ $n$ qubit rất mong manh, và đo xem bao nhiêu phần của nó còn sống sót là một cách kiểm tra nhanh cả một bộ xử lý.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="3" data-preset="H:1 CX:1>2 CX:2>3" data-title="Trạng thái GHZ ba qubit"><p class="wg-alt">Trình dựng mạch tương tác cho ba qubit, nạp sẵn H trên qubit 1, một CNOT từ qubit 1 sang qubit 2 và một CNOT từ qubit 2 sang qubit 3. Các cột và mặt số pha cho thấy tám biên độ sau một cột bất kỳ, và một nút đo mạch 100 lần.</p></div>
<figcaption><b>Tự thử.</b> Đo 100 lần: chỉ 000 và 111 xuất hiện. Lùi về cột 2 và xem trạng thái của hai qubit đầu. Sau đó thêm H vào cả ba qubit ở cuối và đo lại: giờ chỉ các chuỗi có số chữ số 1 chẵn xuất hiện.</figcaption>
</figure>

::: pitfall "Đo một qubit sẽ gửi tín hiệu tới qubit kia"
Nó thay đổi những gì Alice có thể dự đoán về kết quả của Bob. Nó không thay đổi gì mà Bob có thể thấy. Thống kê của anh là một đồng xu công bằng trước và sau, theo mọi trục, và tương quan chỉ hiện ra khi so hai bản ghi với nhau.
:::

::: pitfall "Mỗi qubit của cặp Bell bí mật ở một trạng thái xác định"
Nếu vậy, mỗi qubit sẽ có một mũi tên ở đâu đó trên mặt cầu, và một phép đo dọc theo mũi tên đó sẽ cho đáp án chắc chắn. Thực tế mọi trục đều cho một đồng xu công bằng. Bài 1.9 loại bỏ phiên bản tinh vi hơn của ý tưởng này, trong đó các qubit mang theo một danh sách đáp án ẩn.
:::

::: pitfall "Rối nghĩa là có tương quan"
Hai qubit được chuẩn bị ở $\ket{00}$ hoặc $\ket{11}$ bằng cách tung đồng xu thì tương quan hoàn hảo theo $z$. Đo cặp đó theo $x$ thì tương quan biến mất. $\ket{\Phi^+}$ tương quan theo $z$ và theo $x$, điều mà không cách tung đồng xu nào trên các trạng thái tích sắp đặt được. Tương quan thì phổ biến; rối lượng tử là thứ tương quan mà không cách chuẩn bị các trạng thái riêng rẽ nào tạo ra được.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Trên một bộ xử lý lượng tử, trạng thái Bell là thứ đầu tiên người ta tạo ra với một cổng hai qubit mới, và phần còn sống sót của nó, tức **độ trung thực trạng thái Bell** (Bell state fidelity), là một chỉ số tóm tắt tiêu chuẩn cho chất lượng của cổng.

Với khoảng cách xa, các phòng thí nghiệm làm rối các photon, thường bằng cách chiếu ánh sáng laser qua một tinh thể thỉnh thoảng tách một photon thành một cặp có phân cực liên kết với nhau. Năm 2017, vệ tinh Micius của Trung Quốc làm việc này trên quỹ đạo và gửi hai photon của mỗi cặp xuống các trạm mặt đất ở Delingha và Lijiang, cách nhau 1,203 km. Trong lần chạy đó, 1,167 cặp được nhận và đo, và tương quan của chúng vẫn khớp với một trạng thái rối. Giải Nobel Vật lý năm 2022 được trao cho Alain Aspect, John Clauser và Anton Zeilinger vì các thí nghiệm với photon rối, chủ đề của Bài 1.9. Các cặp Bell dùng chung giữa những nút ở xa là nguyên liệu thô của mạng lượng tử, Phần 7.
:::

## Tóm tắt

- Một trạng thái hai qubit là trạng thái rối khi nó không phải tích $\ket{a}\otimes\ket{b}$. Với hai qubit, nó là trạng thái tích khi và chỉ khi $c_{00}c_{11} = c_{01}c_{10}$.
- H trên qubit 1 và một CNOT biến $\ket{00}, \ket{10}, \ket{01}, \ket{11}$ thành bốn trạng thái Bell $\Phi^\pm$, $\Psi^\pm$, tạo thành cơ sở Bell. Mạch ngược là một phép đo Bell.
- $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11}) = \frac{1}{\sqrt2}(\ket{++} + \ket{--})$ khớp nhau theo $z$ và theo $x$. Với hai trục trong mặt phẳng $x$-$z$ cách nhau một góc $\Theta$, $P(\text{cùng}) = \cos^2\frac{\Theta}{2}$.
- Mỗi qubit của một cặp Bell, đứng riêng, là một đồng xu công bằng theo mọi trục: mũi tên của nó có độ dài 0. Thông tin nằm trong các tương quan.
- Không điều gì Alice làm với qubit của cô làm thay đổi thống kê của Bob. Tự thân rối lượng tử không thể mang theo thông điệp.
- Các chuỗi CNOT mở rộng cách dựng này thành các trạng thái GHZ của nhiều qubit.

## Bài tập

::: exercise 1 · Khởi động
Theo dõi $\ket{01}$ và $\ket{11}$ qua H trên qubit 1 và một CNOT từ qubit 1 sang qubit 2, và xác nhận hai hàng cuối của bảng.

::: solution
$\ket{01} \to \frac{1}{\sqrt2}(\ket{01} + \ket{11}) \to \frac{1}{\sqrt2}(\ket{01} + \ket{10}) = \ket{\Psi^+}$. $\ket{11} \to \frac{1}{\sqrt2}(\ket{01} - \ket{11}) \to \frac{1}{\sqrt2}(\ket{01} - \ket{10}) = \ket{\Psi^-}$. Dấu trừ đến từ $H\ket{1} = \ket{-}$.
:::
:::

::: exercise 2 · Khởi động
Trạng thái nào sau đây là trạng thái rối? (a) $\frac12(\ket{00} - \ket{01} + \ket{10} - \ket{11})$; (b) $\frac{1}{\sqrt3}(\ket{00} + \ket{01} + \ket{10})$; (c) $\frac{1}{\sqrt2}(\ket{00} + i\ket{11})$.

::: solution
(a) $c_{00}c_{11} = -\frac14$ và $c_{01}c_{10} = -\frac14$: trạng thái tích, cụ thể là $\ket{+}\ket{-}$. (b) $c_{00}c_{11} = 0$ và $c_{01}c_{10} = \frac13$: rối. (c) $c_{00}c_{11} = \frac{i}{2}$ và $c_{01}c_{10} = 0$: rối, mạnh như một trạng thái Bell, vì $2\abs{\frac{i}{2}} = 1$.
:::
:::

::: exercise 3 · Cốt lõi
Chứng minh rằng $\ket{\Phi^+} = \frac{1}{\sqrt2}\left(\ket{++} + \ket{--}\right)$ bằng cách khai triển vế phải.

::: solution
$\ket{++} = \frac12(\ket{00} + \ket{01} + \ket{10} + \ket{11})$ và $\ket{--} = \frac12(\ket{00} - \ket{01} - \ket{10} + \ket{11})$. Tổng của chúng là $\ket{00} + \ket{11}$, và chia cho $\sqrt2$ được $\ket{\Phi^+}$.
:::
:::

::: exercise 4 · Cốt lõi
Alice và Bob dùng chung $\ket{\Phi^+}$. Alice đo theo $z$ và được 1. Trạng thái của Bob là gì? Sau đó Bob đo theo $x$. Các xác suất của anh là bao nhiêu, và tương quan có giúp được gì cho anh không?

::: solution
Chỉ số hạng $\ket{11}$ phù hợp với kết quả 1 của Alice, nên qubit của Bob là $\ket{1}$. Đo theo $x$, $\ket{1}$ cho $\ket{+}$ và $\ket{-}$ với xác suất $\frac12$ mỗi bên. Hai trục cách nhau 90°, nên $\cos^2 45° = \frac12$: kết quả theo $z$ của Alice không cho Bob biết gì về kết quả theo $x$ của anh.
:::
:::

::: exercise 5 · Cốt lõi
Chứng minh rằng singlet $\ket{\Psi^-} = \frac{1}{\sqrt2}(\ket{01} - \ket{10})$ cũng bằng $\frac{1}{\sqrt2}(\ket{-+} - \ket{+-})$. Điều này nói gì về việc đo cả hai qubit theo $x$?

::: solution
$\ket{-+} = \frac12(\ket{00} + \ket{01} - \ket{10} - \ket{11})$ và $\ket{+-} = \frac12(\ket{00} - \ket{01} + \ket{10} - \ket{11})$. Hiệu của chúng là $\ket{01} - \ket{10}$, nên $\frac{1}{\sqrt2}(\ket{-+} - \ket{+-}) = \ket{\Psi^-}$. Đo theo $x$, chỉ $-+$ và $+-$ xuất hiện: hai qubit luôn ngược nhau, giống như theo $z$.
:::
:::

::: exercise 6 · Thử thách
Alice và Bob dùng chung $\ket{\Phi^+}$. Chứng minh rằng xác suất Bob đọc được 0 theo $z$ bằng $\frac12$ trong cả ba trường hợp: (a) Alice không làm gì; (b) Alice đo theo $z$; (c) Alice đo theo $x$. Vì sao Alice không thể gửi tín hiệu bằng cách chọn giữa (b) và (c)?

::: solution
(a) $P(\text{Bob } 0) = \abs{c_{00}}^2 + \abs{c_{10}}^2 = \frac12 + 0 = \frac12$. (b) Alice được 0 với khả năng $\frac12$, để Bob ở $\ket{0}$, hoặc được 1 với khả năng $\frac12$, để anh ở $\ket{1}$: $P = \frac12\cdot 1 + \frac12\cdot 0 = \frac12$. (c) Dùng $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{++} + \ket{--})$, Alice để Bob ở $\ket{+}$ hoặc $\ket{-}$ với khả năng $\frac12$ mỗi bên, và cả hai đều cho 0 với xác suất $\frac12$: $P = \frac12$. Thống kê của Bob giống hệt nhau trong cả ba trường hợp, nên không phép đo nào của anh làm lộ ra lựa chọn của Alice.
:::
:::

::: exercise 7 · Thử thách
Đặt $\ket{a_+} = \cos\frac{\alpha}{2}\ket{0} + \sin\frac{\alpha}{2}\ket{1}$ và $\ket{a_-} = -\sin\frac{\alpha}{2}\ket{0} + \cos\frac{\alpha}{2}\ket{1}$, hai đầu của một trục nghiêng góc $\alpha$ so với $z$ trong mặt phẳng $x$-$z$. (a) Chứng minh rằng $\ket{\Phi^+} = \frac{1}{\sqrt2}\left(\ket{a_+}\ket{a_+} + \ket{a_-}\ket{a_-}\right)$. (b) Suy ra rằng nếu Alice đo theo trục này và được $+$, qubit của Bob nằm ở cùng điểm đó. (c) Suy ra $P(\text{cùng}) = \cos^2\frac{\Theta}{2}$ khi trục của Bob nghiêng góc $\beta$, với $\Theta = \alpha - \beta$.

::: solution
(a) Viết $c = \cos\frac{\alpha}{2}$, $s = \sin\frac{\alpha}{2}$. Khi đó $\ket{a_+}\ket{a_+} + \ket{a_-}\ket{a_-} = (c^2 + s^2)\ket{00} + (cs - sc)\ket{01} + (sc - cs)\ket{10} + (s^2 + c^2)\ket{11} = \ket{00} + \ket{11}$. (b) Ở dạng này, số hạng duy nhất phù hợp với đáp án $+$ của Alice là $\ket{a_+}\ket{a_+}$, nên Bob ở lại $\ket{a_+}$. (c) Bob đo theo trục của anh, cách trục của Alice một góc $\Theta$ trên mặt cầu, nên anh được $+$ với xác suất $\cos^2\frac{\Theta}{2}$. Theo cùng lập luận, sau kết quả $-$ của Alice, Bob ở $\ket{a_-}$, điểm đối diện, và được $-$ với xác suất $\cos^2\frac{\Theta}{2}$. Dù thế nào, hai đáp án khớp nhau với xác suất $\cos^2\frac{\Theta}{2}$.
:::
:::
