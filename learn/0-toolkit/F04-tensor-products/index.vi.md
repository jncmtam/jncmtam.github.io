---
title: Tích tensor
dek: "Ghi lại mười bit cần mười con số. Ghi lại trạng thái của mười qubit cần 1,024 biên độ, và mỗi qubit thêm vào làm con số đó gấp đôi. Năm 1981, Richard Feynman biến sự gấp đôi đó thành lý lẽ để chế tạo máy tính lượng tử. Tích tensor là quy tắc đứng sau nó, và bài này là tài liệu tra cứu để dùng nó: dựng trạng thái và cổng của nhiều qubit, nhận ra rối lượng tử, và theo dõi qubit nào là qubit nào."
keywords: ["tích tensor", "tích Kronecker", "trạng thái tích", "rối lượng tử", "trạng thái Bell", "độ đồng quy", "chuỗi Pauli", "CNOT", "biến đổi Hadamard", "đo một phần", "thứ tự qubit", "Qiskit", "bộ nhớ", "mạng tensor", "Feynman"]
before: "Bài 0.2 và 0.3: ket, tích trong, ma trận và ma trận unita."
objectives:
  - Dựng trạng thái của nhiều qubit độc lập bằng tích tensor, và viết nó thành một cột $2^n$ biên độ
  - Dùng các quy tắc của tích tensor cho trạng thái, tích trong và toán tử, kể cả $(A \otimes B)(\ket{a} \otimes \ket{b}) = A\ket{a} \otimes B\ket{b}$
  - Quyết định một trạng thái hai qubit là trạng thái tích hay rối, bằng phép thử $c_{00}c_{11} = c_{01}c_{10}$
  - Viết cổng trên một qubit trong nhiều qubit thành $I \otimes U \otimes I$, và các cổng hai qubit không phải tích như CNOT
  - Dùng $H^{\otimes n}\ket{x} = 2^{-n/2}\sum_y(-1)^{x\cdot y}\ket{y}$, và chuyển đổi giữa các thứ tự qubit
reading:
  - ref: nielsen-chuang
    where: "Mục 2.1.7, Tensor products; Mục 1.3.2, Multiple qubit gates"
    why: "Các định nghĩa và quy tắc ở dạng gọn, và những mạch đầu tiên dùng chúng."
  - ref: watrous-basics
    where: "Bài 2, Multiple systems"
    why: "Xây dựng tích tensor cẩn thận từ vectơ xác suất cổ điển tới trạng thái lượng tử, với các quy ước thứ tự được nói rõ."
  - ref: dewolf-notes
    where: "Chương 1, Qubits and quantum memory; Chương 2, The circuit model"
    why: "Trình bày ngắn về trạng thái nhiều qubit và biến đổi Hadamard, dẫn thẳng vào các thuật toán đầu tiên."
  - ref: feynman-1982
    where: "Bài báo"
    why: "Lập luận của Feynman rằng một máy tính cổ điển cần số lượng con số tăng theo hàm mũ để theo dõi một hệ lượng tử, và đề xuất của ông mô phỏng vật lý lượng tử bằng máy lượng tử."
  - ref: arute-2019
    where: "Phần mở đầu và Hình 1"
    why: "Một bộ xử lý 53 qubit và không gian trạng thái có số chiều $2^{53}$: phép đếm của bài này ở quy mô một thí nghiệm thật."
quiz:
  - q: "$\\ket{1} \\otimes \\ket{+}$ viết thành một cột bốn biên độ, theo thứ tự 00, 01, 10, 11, là gì?"
    options: ["$\\frac{1}{\\sqrt2}(0, 0, 1, 1)$", "$\\frac{1}{\\sqrt2}(1, 1, 0, 0)$", "$\\frac{1}{\\sqrt2}(0, 1, 0, 1)$", "$\\frac{1}{\\sqrt2}(1, 0, 1, 0)$"]
    answer: 0
    why: "Mỗi phần tử của cột thứ nhất nhân với toàn bộ cột thứ hai: $0 \\cdot \\ket{+}$ lấp hai vị trí đầu và $1 \\cdot \\ket{+}$ lấp hai vị trí cuối. Nói bằng lời, trạng thái là $\\frac{1}{\\sqrt2}(\\ket{10} + \\ket{11})$."
  - q: "Trạng thái hai qubit nào dưới đây bị rối?"
    options: ["$\\frac12(\\ket{00} + \\ket{01} + \\ket{10} + \\ket{11})$", "$\\frac{1}{\\sqrt2}(\\ket{00} + \\ket{01})$", "$\\frac{1}{\\sqrt2}(\\ket{01} + \\ket{10})$", "$\\ket{11}$"]
    answer: 2
    why: "Với $\\frac{1}{\\sqrt2}(\\ket{01} + \\ket{10})$, $c_{00}c_{11} = 0$ trong khi $c_{01}c_{10} = \\frac12$, nên nó không qua được phép thử trạng thái tích. Trạng thái đầu là $\\ket{+}\\ket{+}$, trạng thái thứ hai là $\\ket{0}\\ket{+}$, và trạng thái cuối là $\\ket{1}\\ket{1}$."
  - q: "Cần bao nhiêu biên độ để mô tả trạng thái của 20 qubit?"
    options: ["20", "40", "400", "1,048,576"]
    answer: 3
    why: "$2^{20} = 1{,}048{,}576$. Với 16 byte mỗi biên độ, con số đó là 16 MiB, dễ dàng với một máy tính xách tay. Mỗi qubit thêm vào làm nó gấp đôi, và khoảng 30 qubit thì một danh sách đầy đủ cần 16 GiB."
  - q: "Một cổng $U$ chỉ tác động lên qubit thứ hai trong ba qubit. Ma trận nào mô tả nó?"
    options: ["$I \\otimes U \\otimes I$", "$U \\otimes I \\otimes I$", "$I \\otimes I \\otimes U$", "$U \\otimes U \\otimes U$"]
    answer: 0
    why: "Mỗi vị trí của tích tensor thuộc về một qubit, theo thứ tự. Ma trận đơn vị đứng ở các qubit mà cổng không chạm tới."
  - q: "$H^{\\otimes 2}\\ket{00}$ là gì?"
    options: ["$\\ket{00}$", "$\\frac{1}{\\sqrt2}(\\ket{00} + \\ket{11})$", "$\\frac12(\\ket{00} + \\ket{01} + \\ket{10} + \\ket{11})$", "$\\frac12(\\ket{00} - \\ket{01} - \\ket{10} + \\ket{11})$"]
    answer: 2
    why: "$H\\ket{0} \\otimes H\\ket{0} = \\ket{+}\\ket{+}$, chồng chập đều của cả bốn chuỗi. Các cổng Hadamard trên những qubit riêng rẽ không bao giờ làm chúng rối; trạng thái Bell ở lựa chọn thứ hai cần một CNOT."
---

Tháng 5 năm 1981, Richard Feynman trình bày tại một hội nghị về vật lý của tính toán gần Boston, bài nói được xuất bản năm sau với tên *Simulating Physics with Computers*. Câu hỏi của ông là liệu một máy tính thông thường có thể mô phỏng chính xác vật lý lượng tử không. Câu trả lời của ông bắt đầu từ một phép đếm. Để mô tả một hạt hai trạng thái, bạn cần hai biên độ. Để mô tả hai hạt, bạn cần bốn, mỗi biên độ cho một tổ hợp trạng thái của chúng. Để mô tả $N$ hạt, bạn cần $2^N$. Một máy tính lưu hết chúng sẽ cần bộ nhớ gấp đôi với mỗi hạt, nên Feynman đề xuất chế tạo chính bộ mô phỏng từ các bộ phận lượng tử. Sự gấp đôi diễn ra rất nhanh: ở 266 hạt, $2^N$ vượt quá $10^{80}$, một ước lượng thường gặp về số nguyên tử trong vũ trụ quan sát được.
{: .lead-in }

Phép đếm này dễ phát biểu bằng con số. Một danh sách mười bit là mười con số. Trạng thái của mười qubit là 1,024 biên độ phức; của ba mươi qubit, khoảng một tỉ; của năm mươi qubit, khoảng một triệu tỉ. Quy tắc tạo ra sự tăng trưởng này gọi là tích tensor (tensor product). Nó cho biết trạng thái của các hệ riêng rẽ kết hợp thành trạng thái của cả tổng thể ra sao, và các cổng trên từng phần trở thành cổng trên tổng thể ra sao. Mọi công thức nhiều qubit trong khoá học đều dùng nó, nên bài này trình bày nó đầy đủ.

## Hai qubit có bốn biên độ

Lấy hai qubit, $A$ và $B$. Đo cùng nhau, chúng cho một trong bốn kết quả: 00, 01, 10 hoặc 11, trong đó chữ số đầu là của $A$ và chữ số thứ hai là của $B$. Theo [Bài 1.1](/learn/the-qubit/), trạng thái của cặp gán một biên độ cho mỗi kết quả phân biệt được:

$$ \ket{\psi} = c_{00}\ket{00} + c_{01}\ket{01} + c_{10}\ket{10} + c_{11}\ket{11} = \begin{pmatrix}c_{00}\\ c_{01}\\ c_{10}\\ c_{11}\end{pmatrix}, \qquad \sum_{ab}|c_{ab}|^2 = 1. $$

Đo cả hai qubit cho $ab$ với xác suất $|c_{ab}|^2$. Với $n$ qubit có $2^n$ chuỗi bit và $2^n$ biên độ. Thứ tự của cột là thứ tự các chuỗi bit đọc như số nhị phân: phần tử 0 là $\ket{00\dots0}$, phần tử 1 là $\ket{00\dots01}$, và phần tử $2^n - 1$ là $\ket{11\dots1}$.

## Tích tensor nhân các biên độ độc lập

Giả sử $A$ được chuẩn bị ở $\ket{a} = a_0\ket{0} + a_1\ket{1}$ và, một cách riêng rẽ, $B$ ở $\ket{b} = b_0\ket{0} + b_1\ket{1}$, không có tương tác nào giữa chúng. Biên độ để cặp được tìm thấy ở $ij$ là bao nhiêu? Quy tắc đầu tiên về biên độ trong Bài 1.1 là nhân dọc theo một con đường, và "A cho $i$, và độc lập B cho $j$" là một con đường hai bước. Vậy biên độ là $a_ib_j$.

::: definition Tích tensor của các trạng thái
**Tích tensor** của $\ket{a} \in \mathbb{C}^m$ và $\ket{b} \in \mathbb{C}^n$ là vectơ trong $\mathbb{C}^{mn}$ có các phần tử là mọi tích $a_ib_j$:

$$ \ket{a} \otimes \ket{b} = \begin{pmatrix}a_0\\ a_1\end{pmatrix} \otimes \begin{pmatrix}b_0\\ b_1\end{pmatrix} = \begin{pmatrix}a_0\begin{pmatrix}b_0\\ b_1\end{pmatrix}\\ a_1\begin{pmatrix}b_0\\ b_1\end{pmatrix}\end{pmatrix} = \begin{pmatrix}a_0b_0\\ a_0b_1\\ a_1b_0\\ a_1b_1\end{pmatrix}. $$

Lần lượt từng phần tử của vectơ thứ nhất nhân với toàn bộ vectơ thứ hai. Phép toán này còn gọi là **tích Kronecker** (Kronecker product). Các cách viết ngắn hơn: $\ket{a} \otimes \ket{b} = \ket{a}\ket{b} = \ket{ab}$, và với các trạng thái cơ sở $\ket{0} \otimes \ket{1} = \ket{01}$.
:::

Khi đó các xác suất cũng nhân với nhau, $|a_ib_j|^2 = |a_i|^2|b_j|^2$, đúng như ý nghĩa của tính độc lập trong xác suất thông thường, Bài 0.5.

::: example Viết ra một trạng thái tích
$\ket{+} \otimes \ket{0} = \frac{1}{\sqrt2}\begin{pmatrix}1\\1\end{pmatrix} \otimes \begin{pmatrix}1\\0\end{pmatrix} = \frac{1}{\sqrt2}\begin{pmatrix}1\\0\\1\\0\end{pmatrix} = \frac{1}{\sqrt2}\left(\ket{00} + \ket{10}\right).$

Qubit thứ nhất ở một chồng chập đều và qubit thứ hai chắc chắn là 0; các biên độ cho 01 và 11 bằng không.
:::

## Các quy tắc của tích

Mọi điều về tích tensor đều suy ra từ định nghĩa. Các quy tắc dùng nhiều nhất:

- **Nó phân phối với phép cộng**, ở mỗi vị trí: $\left(\alpha\ket{u} + \beta\ket{v}\right) \otimes \ket{w} = \alpha\ket{u}\otimes\ket{w} + \beta\ket{v}\otimes\ket{w}$. Bạn có thể khai triển tích của các chồng chập như khai triển tích các ngoặc trong đại số, giữ nguyên thứ tự các thừa số.
- **Các số di chuyển tự do**: $(\alpha\ket{u}) \otimes \ket{w} = \ket{u} \otimes (\alpha\ket{w}) = \alpha\left(\ket{u} \otimes \ket{w}\right)$. Nói riêng, các pha toàn cục của từng phần gộp thành một pha toàn cục của tổng thể.
- **Thứ tự là quan trọng**: $\ket{a} \otimes \ket{b}$ và $\ket{b} \otimes \ket{a}$ nói chung là hai vectơ khác nhau. Vị trí của một thừa số cho biết nó mô tả qubit nào.
- **Tích trong nhân với nhau**: $\left(\bra{a} \otimes \bra{b}\right)\left(\ket{c} \otimes \ket{d}\right) = \langle a|c\rangle\,\langle b|d\rangle$. Vậy tích của các trạng thái đã chuẩn hoá là đã chuẩn hoá, và một tích vuông góc với một tích khác mỗi khi một cặp thừa số vuông góc.
- **Cơ sở nhân với nhau**: nếu $\{\ket{e_i}\}$ và $\{\ket{f_j}\}$ là các cơ sở trực chuẩn, các tích $\ket{e_i}\ket{f_j}$ tạo thành một cơ sở trực chuẩn của cặp. Số chiều nhân với nhau, $\dim = m \cdot n$, và đó là nơi $2^n$ xuất hiện.

Khai triển bằng quy tắc đầu tiên cho thấy cơ sở chuẩn của hai qubit là $\ket{0}\ket{0}, \ket{0}\ket{1}, \ket{1}\ket{0}, \ket{1}\ket{1}$, bốn chuỗi ở trên.

## Phần lớn trạng thái không phải tích: rối lượng tử

Một trạng thái tích có bốn biên độ dựng từ bốn con số, $a_ib_j$. Một trạng thái hai qubit tổng quát có bốn biên độ có thể là bất kỳ (đã chuẩn hoá). Không phải cột bốn số nào cũng là một tích, và khác biệt đó có tên riêng.

::: definition Rối lượng tử
Một trạng thái của hai hệ là một **trạng thái tích** (product state) nếu nó viết được thành $\ket{a} \otimes \ket{b}$. Ngược lại, nó là **rối** (entangled).
:::

Xếp bốn biên độ vào một lưới vuông, hàng cho $A$ và cột cho $B$:

$$ \begin{pmatrix}c_{00} & c_{01}\\ c_{10} & c_{11}\end{pmatrix}. $$

Với một trạng thái tích, lưới này là $\begin{pmatrix}a_0b_0 & a_0b_1\\ a_1b_0 & a_1b_1\end{pmatrix}$: mọi hàng đều là bội của cùng một hàng $(b_0, b_1)$. Một lưới $2 \times 2$ có các hàng tỉ lệ đúng khi định thức của nó bằng không.

::: result Phép thử trạng thái tích cho hai qubit
$c_{00}\ket{00} + c_{01}\ket{01} + c_{10}\ket{10} + c_{11}\ket{11}$ là một trạng thái tích khi và chỉ khi

$$ c_{00}\,c_{11} = c_{01}\,c_{10}. $$

Độ lớn $C = 2\,|c_{00}c_{11} - c_{01}c_{10}|$, gọi là **độ đồng quy** (concurrence), chạy từ 0 với trạng thái tích tới 1 với những trạng thái rối nhất.
:::

Trạng thái Bell $\frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right)$ có $c_{00}c_{11} = \frac12$ và $c_{01}c_{10} = 0$, nên nó bị rối, với độ đồng quy bằng 1. Không cách gán trạng thái riêng cho hai qubit nào tái tạo được nó. Đo theo cơ sở chuẩn, nó cho 00 hoặc 11, mỗi kết quả một nửa số lần, không bao giờ 01 hay 10: hai kết quả tương quan hoàn hảo, dù riêng mỗi kết quả là một đồng xu công bằng. Bài 1.6 và 1.9 khám phá những gì sự tương quan đó làm được và không làm được.

Phép đếm cho thấy trạng thái tích hiếm đến mức nào. Một tích của $n$ qubit được xác định bởi $2n$ số thực, hai góc Bloch cho mỗi qubit. Một trạng thái tổng quát của $n$ qubit cần $2^{n + 1} - 2$. Với mười qubit, đó là 20 so với 2,046. Gần như mọi trạng thái của nhiều qubit đều bị rối, và số lượng biên độ tăng theo hàm mũ hoàn toàn do các trạng thái rối mang theo.

<figure class="wg-fig">
<div class="wg" data-widget="tensor"><p class="wg-alt">Trạng thái hai qubit tương tác. Hai thanh trượt đặt trạng thái của mỗi qubit, cosin của một góc nhân không cộng sin của góc đó nhân một, vẽ thành một mũi tên. Bốn cột cho thấy biên độ của 00, 01, 10 và 11, dựng thành các tích. Một nút CNOT áp dụng cổng NOT có điều khiển với qubit A làm qubit điều khiển, sau đó các cột không còn phân tích thành tích được nữa. Một ô hiển thị c00 nhân c11 trừ c01 nhân c10 và cho biết trạng thái là tích hay rối. Hai mặt số nữa cho thấy trạng thái còn lại trên qubit B nếu A cho 0 và nếu A cho 1, và một nút đo A một lần.</p></div>
<figcaption><b>Tự thử.</b> Đặt A và B ở góc bất kỳ: ô hiển thị vẫn bằng không, và đo A không bao giờ làm B thay đổi. Giờ đặt A ở 45° và B ở 0°, trạng thái |+⟩|0⟩, rồi áp dụng CNOT. Các cột cho thấy trạng thái Bell; phép thử trạng thái tích thất bại, và giờ đo A quyết định B.</figcaption>
</figure>

## Toán tử trên từng phần: A ⊗ B

Các cổng cũng kết hợp bằng tích tensor. Nếu $A$ tác động lên hệ thứ nhất và $B$ lên hệ thứ hai, cổng trên cặp là $A \otimes B$, được định nghĩa sao cho nó tác động lên từng thừa số của một tích:

$$ (A \otimes B)\left(\ket{a} \otimes \ket{b}\right) = A\ket{a} \otimes B\ket{b}, $$

và lên mọi trạng thái khác theo tính tuyến tính. Ma trận của nó được dựng giống tích tensor của vectơ: mỗi phần tử của $A$ nhân với toàn bộ $B$.

::: definition Tích tensor của ma trận
$$ A \otimes B = \begin{pmatrix}a_{00}B & a_{01}B\\ a_{10}B & a_{11}B\end{pmatrix}. $$
:::

Một cổng chỉ trên một qubit đặt ma trận đơn vị lên các qubit khác. Với hai qubit:

$$ X \otimes I = \begin{pmatrix}0&0&1&0\\0&0&0&1\\1&0&0&0\\0&1&0&0\end{pmatrix}, \qquad I \otimes X = \begin{pmatrix}0&1&0&0\\1&0&0&0\\0&0&0&1\\0&0&1&0\end{pmatrix}. $$

Ma trận thứ nhất hoán đổi nửa trên của cột với nửa dưới, lật qubit $A$; ma trận thứ hai hoán đổi các phần tử kề nhau trong mỗi nửa, lật qubit $B$. Trên $n$ qubit, một cổng $U$ trên qubit $k$ là $I \otimes \dots \otimes U \otimes \dots \otimes I$ với $U$ ở vị trí $k$, một ma trận cỡ $2^n \times 2^n$.

::: result Các quy tắc cho toán tử
$$ (A \otimes B)(C \otimes D) = AC \otimes BD, \qquad (A \otimes B)^\dagger = A^\dagger \otimes B^\dagger, \qquad \operatorname{tr}(A \otimes B) = \operatorname{tr}A\,\operatorname{tr}B. $$

Nếu $A$ và $B$ là unita thì $A \otimes B$ cũng vậy. Nếu $A$ có trị riêng $\lambda_i$ và $B$ có $\mu_j$, thì $A \otimes B$ có trị riêng $\lambda_i\mu_j$.
:::

Quy tắc đầu tiên giải thích một thói quen của sơ đồ mạch. Các cổng trên những qubit khác nhau giao hoán với nhau, $(A \otimes I)(I \otimes B) = A \otimes B = (I \otimes B)(A \otimes I)$, nên chúng có thể trượt qua nhau dọc theo dây của mình, và một cột các cổng một qubit là một tích tensor duy nhất.

Tích tensor của các ma trận Pauli gọi là **chuỗi Pauli** (Pauli strings), viết gọn: $X \otimes Z \otimes I$ là $XZI$, hoặc $X_1Z_2$ với nhãn qubit. Có $4^n$ chuỗi như vậy trên $n$ qubit, và chúng tạo thành một cơ sở cho mọi ma trận $2^n \times 2^n$, như bốn ma trận Pauli làm với một qubit. Các Hamiltonian của hoá học ở Bài 2.9 và các phép kiểm tra của mã sửa lỗi ở Bài 4.4 được viết bằng chuỗi Pauli.

## Các cổng không phải tích: CNOT

Một số cổng hai qubit không viết được thành $A \otimes B$, và đó là những cổng tạo ra rối lượng tử. Cổng được dùng nhiều nhất là NOT có điều khiển, lật qubit thứ hai khi qubit thứ nhất là 1:

$$ \text{CNOT} = \ket{0}\bra{0} \otimes I + \ket{1}\bra{1} \otimes X = \begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&0&1\\0&0&1&0\end{pmatrix}, \qquad \text{CNOT}\ket{ab} = \ket{a}\ket{a \oplus b}, $$

trong đó $\oplus$ là phép cộng modulo 2. Áp dụng sau một cổng Hadamard trên qubit thứ nhất, nó biến một trạng thái tích thành một trạng thái Bell:

$$ \text{CNOT}\,(H \otimes I)\ket{00} = \text{CNOT}\,\frac{1}{\sqrt2}\left(\ket{00} + \ket{10}\right) = \frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right). $$

Cùng mẫu đó cho mọi **cổng có điều khiển** (controlled gate): $\text{C-}U = \ket{0}\bra{0} \otimes I + \ket{1}\bra{1} \otimes U$ áp dụng $U$ lên qubit đích khi qubit điều khiển là 1. Các cổng một qubit cùng với CNOT có thể dựng mọi ma trận unita trên bất kỳ số qubit nào, Bài 1.10. Bài 1.5 biến các ma trận này thành ngôn ngữ của mạch.

## Hadamard trên mọi qubit

Áp dụng $H$ lên mỗi qubit trong $n$ qubit cho cổng $H^{\otimes n} = H \otimes H \otimes \dots \otimes H$. Trên $\ket{0}^{\otimes n} = \ket{00\dots0}$, nó tạo ra chồng chập đều của mọi chuỗi bit:

$$ H^{\otimes n}\ket{0\dots0} = \ket{+}^{\otimes n} = \frac{1}{\sqrt{2^n}}\sum_{x \in \{0,1\}^n}\ket{x}. $$

Phần lớn các thuật toán bắt đầu theo cách này. Trên mọi trạng thái cơ sở khác, các dấu thay đổi. Một qubit cho $H\ket{b} = \frac{1}{\sqrt2}\left(\ket{0} + (-1)^b\ket{1}\right) = \frac{1}{\sqrt2}\sum_{y\in\{0,1\}}(-1)^{by}\ket{y}$, và lấy tích trên cả $n$ qubit thì nhân các dấu với nhau:

::: result Biến đổi Hadamard
$$ H^{\otimes n}\ket{x} = \frac{1}{\sqrt{2^n}}\sum_{y \in \{0,1\}^n}(-1)^{x\cdot y}\ket{y}, \qquad x \cdot y = x_1y_1 \oplus x_2y_2 \oplus \dots \oplus x_ny_n. $$

Số mũ $x \cdot y$ là tích trong theo từng bit modulo 2: tính chẵn lẻ của số vị trí mà cả hai chuỗi đều có số 1.
:::

Công thức này là động cơ của những thuật toán lượng tử đầu tiên. Deutsch–Jozsa, Bernstein–Vazirani và Simon (Bài 2.1 và 2.2) đưa thông tin của một chuỗi vào các dấu, rồi áp dụng $H^{\otimes n}$ để các dấu giao thoa và đáp án rơi vào một $\ket{y}$ duy nhất. Vì $H^{\otimes n}$ là nghịch đảo của chính nó, áp dụng nó lên tổng ở vế phải trả về $\ket{x}$: $2^n$ dấu cộng lại thành $2^n$ trên $\ket{x}$ và triệt tiêu ở mọi chỗ khác, cùng kiểu triệt tiêu như các căn của đơn vị trong [Bài 0.1](/learn/complex-numbers-and-phase/), với $N = 2$ trên mỗi qubit.

## Đo một qubit trong nhiều qubit

Chỉ đo qubit $A$ của một trạng thái hai qubit. Xác suất của kết quả $a$ cộng xác suất của mọi chuỗi bắt đầu bằng $a$, và trạng thái còn lại chỉ giữ những số hạng đó, đã chuẩn hoá lại:

$$ P(A = a) = \sum_b |c_{ab}|^2, \qquad \ket{\psi} \;\longrightarrow\; \frac{1}{\sqrt{P(A = a)}}\sum_b c_{ab}\ket{a}\ket{b}. $$

Với một trạng thái tích $\ket{a}\ket{b}$, thứ còn lại trên $B$ là $\ket{b}$ bất kể kết quả trên $A$. Với một trạng thái rối, nó phụ thuộc vào kết quả. Đo qubit thứ nhất của trạng thái Bell cho 0 hoặc 1 với tần suất như nhau, và để cặp ở $\ket{00}$ hoặc $\ket{11}$: trạng thái của qubit thứ hai giờ đã được kết quả của qubit thứ nhất quyết định. Bài 3.2 cho thấy cách mô tả riêng $B$ khi $A$ chưa được đo, bằng vết riêng phần.

## Qubit nào là qubit nào

Một tích tensor có thứ tự, và quy ước ánh xạ các qubit vào thứ tự đó khác nhau giữa các giáo trình và phần mềm. Khoá học này theo Nielsen và Chuang:

- Trong $\ket{x_1x_2\dots x_n}$, nhãn ngoài cùng bên trái thuộc về qubit 1, dây trên cùng của sơ đồ mạch.
- Chỉ số cột của $\ket{x_1\dots x_n}$ là số nhị phân $x_1x_2\dots x_n$ với $x_1$ là bit có trọng số cao nhất.

Qiskit đánh số qubit từ 0 và đặt qubit 0 ở bên phải: nó in chuỗi $q_{n-1}\dots q_1q_0$. Một mạch áp dụng $X$ lên dây trên cùng của hai qubit tạo ra $\ket{10}$ trong khoá học này và kết quả đếm `01` trong Qiskit. Không cách nào sai. Khi kết quả từ hai nguồn khác nhau ở chỗ chuỗi bit bị đảo ngược, thứ tự là nghi phạm đầu tiên.

## Vì sao con số tăng, và nó không có nghĩa là gì

Một danh sách đầy đủ các biên độ cho $n$ qubit cần $2^n$ số phức, mỗi số 16 byte ở độ chính xác kép:

| Số qubit | Số biên độ | Bộ nhớ cho trạng thái đầy đủ |
|---|---|---|
| 10 | 1,024 | 16 KiB |
| 20 | khoảng $10^6$ | 16 MiB |
| 30 | khoảng $10^9$ | 16 GiB |
| 40 | khoảng $10^{12}$ | 16 TiB |
| 50 | khoảng $10^{15}$ | 16 PiB |

Áp dụng một cổng một qubit duy nhất lên danh sách như vậy chạm tới mọi phần tử, nên thời gian cũng tăng theo cùng cách. Khoảng 30 qubit vừa với bộ nhớ của một máy tính xách tay và những siêu máy tính lớn nhất dừng lại ở khoảng bốn mươi mấy qubit. Bài 1.12 trình bày những cách các trình mô phỏng đi xa hơn bằng cách không bao giờ lưu danh sách đầy đủ, điều này hiệu quả khi trạng thái có độ rối hạn chế.

::: pitfall "Số biên độ tăng theo hàm mũ nghĩa là số đáp án tăng theo hàm mũ"
Một phép đo $n$ qubit trả về một chuỗi $n$ bit. Không thể đọc ra $2^n$ biên độ; chỉ có thể khiến chúng giao thoa để những chuỗi hữu ích trở nên có khả năng cao, và đó là điều một thuật toán phải sắp đặt. Bài 2.7 cho thấy những giới hạn mà điều này đặt ra cho việc tăng tốc.
:::

::: pitfall "Chỉ trạng thái lượng tử mới cần số lượng con số tăng theo hàm mũ"
Một phân phối xác suất trên $n$ bit cũng có $2^n$ phần tử. Khác biệt là một máy cổ điển có thể lấy mẫu từ một quá trình xác suất mà không bao giờ lưu phân phối: nó tung đồng xu trong lúc chạy. Biên độ có thể âm hoặc phức và triệt tiêu nhau, và chưa ai biết một lối tắt tương tự để theo dõi chúng trong trường hợp tổng quát. Lập luận của Feynman dựa trên khác biệt đó, chứ riêng phép đếm thì chưa đủ.
:::

::: pitfall Đọc một cặp ket như tích của hai con số
$\ket{0}\ket{1}$ là một vectơ trong $\mathbb{C}^4$, trạng thái cơ sở $\ket{01}$. Nó không phải $0 \times 1$, và nó không bằng không.
:::

::: lab 2 mũ 53
Thí nghiệm năm 2019 của Google chạy các mạch ngẫu nhiên trên 53 qubit siêu dẫn. Bài báo của họ mô tả kết quả là một trạng thái lượng tử trong không gian có số chiều $2^{53}$, khoảng $10^{16}$, và con số đó định hình cuộc tranh luận diễn ra sau đó. Một danh sách đầy đủ các biên độ cần khoảng 144 petabyte với 16 byte mỗi biên độ, nhiều hơn bộ nhớ của bất kỳ máy tính nào. Các nhà nghiên cứu IBM lập luận rằng danh sách đó sẽ vừa với bộ lưu trữ đĩa của siêu máy tính Summit. Những mô phỏng cổ điển sau này thực sự được chạy đi theo hướng khác, tính các đại lượng cần thiết bằng mạng tensor khai thác cấu trúc của mạch, mà không bao giờ dựng danh sách đầy đủ. Bài 6.3 theo dõi cuộc so tài đó. Mọi bên trong đó đều tranh luận về việc có thể tránh được bao nhiêu phần của hàm mũ.
:::

## Tóm tắt

- Trạng thái của nhiều hệ là một tích tensor của các không gian của chúng; số chiều nhân với nhau, nên $n$ qubit có $2^n$ biên độ.
- Với các hệ độc lập, biên độ nhân với nhau: $\ket{a} \otimes \ket{b}$ có các phần tử $a_ib_j$.
- Tích phân phối với phép cộng, nhân các tích trong, và giữ thứ tự: vị trí cho biết hệ nào.
- Một trạng thái hai qubit là trạng thái tích đúng khi $c_{00}c_{11} = c_{01}c_{10}$. Các trạng thái khác bị rối, và gần như mọi trạng thái đều thế.
- Cổng trên từng phần kết hợp thành $A \otimes B$, với $(A \otimes B)(\ket{a}\ket{b}) = A\ket{a}\,B\ket{b}$. Các cổng trên những qubit khác nhau giao hoán với nhau.
- CNOT không phải một tích và tạo ra rối lượng tử: $\text{CNOT}(H \otimes I)\ket{00}$ là một trạng thái Bell.
- $H^{\otimes n}\ket{x} = 2^{-n/2}\sum_y(-1)^{x\cdot y}\ket{y}$.

## Tra cứu nhanh

| Khái niệm | Công thức |
|---|---|
| Tích các trạng thái | $\ket{a}\otimes\ket{b}$, các phần tử $a_ib_j$; $\ \ket{a}\ket{b} = \ket{ab}$ |
| Thứ tự cơ sở hai qubit | $\ket{00}, \ket{01}, \ket{10}, \ket{11}$ = các phần tử 0, 1, 2, 3 |
| Tích trong | $\langle ab\vert cd\rangle = \langle a\vert c\rangle\langle b\vert d\rangle$ |
| Số chiều | $\dim(\mathcal{H}_A\otimes\mathcal{H}_B) = d_Ad_B$; $n$ qubit: $2^n$ |
| Phép thử trạng thái tích | $c_{00}c_{11} = c_{01}c_{10}$; độ đồng quy $2\vert c_{00}c_{11} - c_{01}c_{10}\vert$ |
| Tích các ma trận | $A \otimes B = \begin{pmatrix}a_{00}B & a_{01}B\\ a_{10}B & a_{11}B\end{pmatrix}$ |
| Tác động | $(A\otimes B)(\ket{a}\otimes\ket{b}) = A\ket{a}\otimes B\ket{b}$ |
| Tích hỗn hợp | $(A\otimes B)(C\otimes D) = AC\otimes BD$ |
| CNOT | $\ket{0}\bra{0}\otimes I + \ket{1}\bra{1}\otimes X$; $\ \ket{a}\ket{b}\mapsto\ket{a}\ket{a\oplus b}$ |
| Trạng thái Bell | $\text{CNOT}(H\otimes I)\ket{00} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$ |
| Biến đổi Hadamard | $H^{\otimes n}\ket{x} = 2^{-n/2}\sum_y(-1)^{x\cdot y}\ket{y}$ |
| Đo một phần | $P(A = a) = \sum_b\vert c_{ab}\vert^2$ |
| Bộ nhớ | $2^n \times 16$ byte cho một vectơ trạng thái đầy đủ |

## Bài tập

::: exercise 1 · Khởi động
Viết $\ket{1} \otimes \ket{+}$ và $\ket{+} \otimes \ket{1}$ thành các cột bốn biên độ. Chúng có giống nhau không?

::: solution
$\ket{1}\otimes\ket{+} = \frac{1}{\sqrt2}(0, 0, 1, 1)$, tức $\frac{1}{\sqrt2}(\ket{10} + \ket{11})$. $\ket{+}\otimes\ket{1} = \frac{1}{\sqrt2}(0, 1, 0, 1)$, tức $\frac{1}{\sqrt2}(\ket{01} + \ket{11})$. Chúng khác nhau: ở trạng thái đầu, qubit 1 chắc chắn là 1; ở trạng thái thứ hai, qubit 2 chắc chắn là 1.
:::
:::

::: exercise 2 · Khởi động
$\frac12\left(\ket{00} + \ket{01} + \ket{10} + \ket{11}\right)$ có phải trạng thái tích không? Nếu có, tìm các thừa số.

::: solution
$c_{00}c_{11} = \frac14 = c_{01}c_{10}$, nên có. Mọi hàng của lưới đều là $\frac12(1, 1)$, gợi ý $\ket{+}\otimes\ket{+}$, và quả thật $\frac{1}{\sqrt2}(1,1)\otimes\frac{1}{\sqrt2}(1,1) = \frac12(1,1,1,1)$.
:::
:::

::: exercise 3 · Cốt lõi
$\frac12\left(\ket{00} + \ket{01} + \ket{10} - \ket{11}\right)$ có phải trạng thái tích không? Chứng minh rằng nó bằng $\text{CZ}\ket{+}\ket{+}$, trong đó CZ nhân biên độ của $\ket{11}$ với $-1$.

::: solution
$c_{00}c_{11} = -\frac14$ và $c_{01}c_{10} = \frac14$, nên nó bị rối, với độ đồng quy $2 \cdot \frac12 = 1$. Bắt đầu từ $\ket{+}\ket{+} = \frac12(\ket{00} + \ket{01} + \ket{10} + \ket{11})$, CZ chỉ đổi dấu của $\ket{11}$, cho ra trạng thái trên. Chỉ một dấu trên một trong bốn biên độ là đủ để tạo rối.
:::
:::

::: exercise 4 · Cốt lõi
Viết ma trận $X \otimes Z$ và tác động nó lên $\ket{01}$, cả bằng ma trận lẫn bằng quy tắc $(A\otimes B)(\ket{a}\ket{b}) = A\ket{a}\,B\ket{b}$.

::: solution
$X\otimes Z = \begin{pmatrix}0\cdot Z & 1\cdot Z\\ 1\cdot Z & 0 \cdot Z\end{pmatrix} = \begin{pmatrix}0&0&1&0\\0&0&0&-1\\1&0&0&0\\0&-1&0&0\end{pmatrix}$. $\ket{01}$ là cột $(0,1,0,0)$; ma trận đưa nó tới cột 1 của ma trận, $(0, 0, 0, -1)$, tức $-\ket{11}$. Theo quy tắc, $X\ket{0}\otimes Z\ket{1} = \ket{1}\otimes(-\ket{1}) = -\ket{11}$.
:::
:::

::: exercise 5 · Cốt lõi
Chứng minh rằng $\text{CNOT}\,(H\otimes I)\ket{10} = \frac{1}{\sqrt2}\left(\ket{00} - \ket{11}\right)$. Sau đó tìm đầu vào dạng $\ket{ab}$ nào cho $\frac{1}{\sqrt2}\left(\ket{01} + \ket{10}\right)$.

::: solution
$(H\otimes I)\ket{10} = \frac{1}{\sqrt2}(\ket{0} - \ket{1})\ket{0} = \frac{1}{\sqrt2}(\ket{00} - \ket{10})$, và CNOT đưa $\ket{10}$ tới $\ket{11}$, cho $\frac{1}{\sqrt2}(\ket{00} - \ket{11})$. Với trạng thái kia, bắt đầu từ $\ket{01}$: $(H\otimes I)\ket{01} = \frac{1}{\sqrt2}(\ket{01} + \ket{11})$, và CNOT cho $\frac{1}{\sqrt2}(\ket{01} + \ket{10})$. Bốn đầu vào $\ket{00}, \ket{01}, \ket{10}, \ket{11}$ cho bốn trạng thái Bell.
:::
:::

::: exercise 6 · Cốt lõi
Dùng biến đổi Hadamard để viết $H^{\otimes 3}\ket{101}$, liệt kê dấu của từng chuỗi trong tám chuỗi. Kiểm tra đáp án bằng cách viết nó thành tích của ba trạng thái một qubit.

::: solution
Với $x = 101$, $x\cdot y = y_1 \oplus y_3$. Dấu là $+$ với 000, 010, 101, 111 và $-$ với 001, 011, 100, 110:
$\frac{1}{\sqrt8}\left(\ket{000} - \ket{001} + \ket{010} - \ket{011} - \ket{100} + \ket{101} - \ket{110} + \ket{111}\right)$. Dưới dạng tích, nó là $H\ket{1}\otimes H\ket{0}\otimes H\ket{1} = \ket{-}\ket{+}\ket{-}$, và khai triển ra cho cùng các dấu.
:::
:::

::: exercise 7 · Thử thách
Đo qubit thứ nhất của $\frac12\left(\ket{00} + \ket{01} + \ket{10} - \ket{11}\right)$. Cho biết xác suất của mỗi kết quả và trạng thái còn lại trên qubit thứ hai. Khi đó một phép đo qubit thứ hai theo cơ sở $X$ sẽ cho thấy gì?

::: solution
Kết quả 0 giữ $\frac12(\ket{00} + \ket{01})$, có bình phương độ dài $\frac12$, để lại $\ket{0}\ket{+}$. Kết quả 1 giữ $\frac12(\ket{10} - \ket{11})$, cũng với xác suất $\frac12$, để lại $\ket{1}\ket{-}$. Một phép đo theo cơ sở $X$ trên qubit thứ hai khi đó cho $+$ mỗi khi qubit thứ nhất cho 0 và $-$ mỗi khi nó cho 1: các kết quả tương quan hoàn hảo giữa các cơ sở, điều một trạng thái tích không làm được.
:::
:::

::: exercise 8 · Thử thách
Một máy trạm có 1 TiB ($2^{40}$ byte) bộ nhớ. Nó chứa được bao nhiêu qubit dưới dạng vectơ trạng thái đầy đủ ở độ chính xác kép? Ở độ chính xác đơn (8 byte mỗi biên độ)? Bao nhiêu qubit vừa với 1 PiB?

::: solution
$2^n \times 16 \le 2^{40}$ cho $n \le 36$. Với 8 byte, $n \le 37$: giảm độ chính xác một nửa đổi được một qubit. Một PiB là $2^{50}$ byte, nên $n \le 46$ ở độ chính xác kép. Tăng bộ nhớ một nghìn lần đổi được mười qubit.
:::
:::
