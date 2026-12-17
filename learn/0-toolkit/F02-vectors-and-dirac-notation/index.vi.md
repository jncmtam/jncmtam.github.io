---
title: Vectơ và ký hiệu Dirac
dek: "Đặt hai kính lọc phân cực vuông góc với nhau thì ánh sáng tắt hẳn. Chèn một kính thứ ba nghiêng vào giữa, một phần ánh sáng quay trở lại. Lời giải thích là phép chiếu một mũi tên lên một mũi tên khác, và các bra và ket của Paul Dirac là ký hiệu được tạo ra đúng cho việc đó. Bài này là tài liệu tra cứu về trạng thái như vectơ: các thành phần, tích trong, cơ sở, phép chiếu và quy tắc Born ở dạng tổng quát."
keywords: ["vectơ", "ket", "bra", "ký hiệu Dirac", "tích trong", "chuẩn", "chuẩn hoá", "trực giao", "quy tắc Born", "Malus", "kính lọc phân cực", "bộ phân cực", "đổi cơ sở", "cơ sở X", "cơ sở Y", "tích ngoài", "phép chiếu", "hệ thức đầy đủ", "Cauchy–Schwarz", "pha toàn cục", "BB84", "NumPy"]
before: "Bài 0.1 cho số phức, số phức liên hợp và $|z|^2 = zz^*$. Không cần gì thêm."
objectives:
  - Viết một trạng thái thành một cột biên độ, và biến một ket thành bra tương ứng bằng cách lấy liên hợp và chuyển vị
  - Tính tích trong và chuẩn, và dùng chúng để chuẩn hoá một trạng thái và kiểm tra hai trạng thái có vuông góc không
  - Khai triển một trạng thái theo một cơ sở trực chuẩn bất kỳ và tìm xác suất của mỗi kết quả bằng $P = |\langle e|\psi\rangle|^2$
  - Dùng tích ngoài, phép chiếu và hệ thức đầy đủ $\sum_i |e_i\rangle\langle e_i| = I$
  - Đọc và viết ký hiệu Dirac dùng trong các bài báo và trong mã nguồn
reading:
  - ref: dirac-1939
    where: "Bài báo"
    why: "Ba trang giới thiệu bra và ket, cùng lý do Dirac tách dấu ngoặc làm hai."
  - ref: nielsen-chuang
    where: "Mục 2.1.1 tới 2.1.4, Vector spaces, bases, inner products"
    why: "Đại số tuyến tính dùng trong tính toán lượng tử, trình bày gọn gàng với cùng hệ ký hiệu của khoá học này."
  - ref: axler-ladr
    where: "Các chương 1 tới 3 và 6, Vector spaces, linear maps, inner product spaces"
    why: "Một giáo trình miễn phí, cẩn thận, cho người đọc muốn có chứng minh. Chương 6 trình bày cơ sở trực chuẩn và phép chiếu."
  - ref: 3b1b-linear
    where: "Các chương 1 tới 3 và 9, Vectors, span, linear transformations, dot products"
    why: "Các chương hoạt hình ngắn xây dựng trực giác hình học cho vectơ và phép chiếu. Hình ảnh chuyển sang vectơ phức chỉ với một thay đổi, phép liên hợp."
  - ref: dewolf-notes
    where: "Phụ lục A, Some useful linear algebra"
    why: "Mười trang gọn gàng về vectơ, tích trong, ma trận unita, tích tensor và ký hiệu Dirac, viết cho tính toán lượng tử."
  - ref: watrous-basics
    where: "Bài 1, Single systems"
    why: "Trạng thái như vectơ và phép đo theo cơ sở chuẩn, với ký hiệu cẩn thận và nhiều ví dụ nhỏ có lời giải."
quiz:
  - q: "Bra $\\bra{\\psi}$ của $\\ket{\\psi} = \\frac{1}{\\sqrt2}\\begin{pmatrix}1\\\\ i\\end{pmatrix}$ là gì?"
    options: ["$\\frac{1}{\\sqrt2}\\begin{pmatrix}1 & i\\end{pmatrix}$", "$\\frac{1}{\\sqrt2}\\begin{pmatrix}1\\\\ -i\\end{pmatrix}$", "$\\frac{1}{\\sqrt2}\\begin{pmatrix}1 & -i\\end{pmatrix}$", "$\\frac{1}{\\sqrt2}\\begin{pmatrix}-i & 1\\end{pmatrix}$"]
    answer: 2
    why: "Một bra là chuyển vị liên hợp của ket tương ứng: cột trở thành hàng và mọi phần tử được lấy liên hợp. Không có phép liên hợp, $\\langle\\psi|\\psi\\rangle$ sẽ ra $\\frac{1 + i^2}{2} = 0$ thay vì 1."
  - q: "Một qubit ở $\\ket{+}$. Bạn đo nó theo cơ sở chuẩn $\\{\\ket{0}, \\ket{1}\\}$. Xác suất được 0 là bao nhiêu?"
    options: ["$\\frac12$", "$\\frac{1}{\\sqrt2}$", "0", "1"]
    answer: 0
    why: "$P(0) = |\\langle 0|+\\rangle|^2 = \\left(\\frac{1}{\\sqrt2}\\right)^2 = \\frac12$. Bản thân độ chồng lấn là $\\frac{1}{\\sqrt2}$; xác suất là bình phương độ lớn của nó."
  - q: "Hai trạng thái có $\\langle\\phi|\\psi\\rangle = 0$. Về mặt vật lý điều đó nghĩa là gì?"
    options: ["Chúng là cùng một trạng thái với pha khác nhau", "Một trong hai là vectơ không", "Chúng cho cùng xác suất trong mọi phép đo", "Một phép đo phù hợp phân biệt được chúng mọi lần"]
    answer: 3
    why: "Các trạng thái vuông góc có thể cùng nằm trong một cơ sở trực chuẩn. Đo theo cơ sở đó, một hệ ở $\\ket{\\psi}$ cho kết quả $\\ket{\\phi}$ với xác suất $|\\langle\\phi|\\psi\\rangle|^2 = 0$, nên hai trạng thái không bao giờ bị nhầm lẫn."
  - q: "Với một cơ sở trực chuẩn $\\{\\ket{e_i}\\}$, $\\sum_i \\ket{e_i}\\bra{e_i}$ bằng gì?"
    options: ["Số 1", "Phụ thuộc vào cơ sở", "Ma trận không", "Ma trận đơn vị"]
    answer: 3
    why: "Mỗi số hạng chiếu lên một hướng cơ sở, và cùng nhau chúng dựng lại mọi vectơ: $\\sum_i \\ket{e_i}\\langle e_i|\\psi\\rangle = \\ket{\\psi}$. Vậy tổng là ma trận đơn vị với mọi cơ sở trực chuẩn, và đó là điều cho phép chèn nó vào bất kỳ đâu để đổi cơ sở."
  - q: "$\\ket{0}$ có phải là vectơ không?"
    options: ["Có, đó là ý nghĩa của số 0", "Chỉ với một qubit", "Không, nó là một vectơ đơn vị; vectơ không được viết là 0", "Chỉ sau khi đo"]
    answer: 2
    why: "Nhãn bên trong một ket là một cái tên. $\\ket{0}$ là cột $\\begin{pmatrix}1\\\\0\\end{pmatrix}$, có độ dài 1. Vectơ không, mọi thành phần bằng 0, được viết không có ket và không bao giờ là một trạng thái."
---

Lấy hai tấm phim phân cực, loại dùng trong kính râm và kính lọc máy ảnh, và giơ lên trước một ngọn đèn. Xoay một tấm cho tới khi cả cặp tối lại: hai kính lọc giờ vuông góc với nhau, một tấm cho phân cực ngang đi qua và tấm kia cho phân cực dọc. Giờ chèn một tấm thứ ba vào giữa, nghiêng 45°. Ánh sáng quay trở lại qua cả ba tấm. Thêm một kính lọc, thứ chỉ có thể hấp thụ ánh sáng, lại cho nhiều ánh sáng đi qua hơn.
{: .lead-in }

Ánh sáng quay lại bằng khoảng một phần tám lượng chiếu vào kính lọc đầu tiên. Giảm độ sáng ngọn đèn cho tới khi nó phát từng photon một, và cùng tỉ lệ đó vẫn sống sót, từng photon một, và mỗi photon hoặc đi qua một kính lọc hoặc bị nó hấp thụ. Khi Paul Dirac viết *The Principles of Quantum Mechanics* năm 1930, ông dùng một photon gặp tinh thể phân cực để giới thiệu sự chồng chập của các trạng thái. Chín năm sau, ông công bố một ghi chú ba trang với một ký hiệu mới cho loại phép tính này, các bra và ket được dùng trong mọi bài báo tính toán lượng tử kể từ đó.

Bài này giải thích kính lọc thứ ba bằng một phép toán duy nhất, phép chiếu một mũi tên lên một mũi tên khác, và xây dựng hệ ký hiệu quanh nó. Mọi thứ ở đây áp dụng trực tiếp cho qubit: phân cực của photon là một trong các loại qubit liệt kê trong [Bài 1.1](/learn/the-qubit/).

## Một phân cực là một mũi tên

Mô tả phân cực của một photon bằng một góc $\theta$, đo từ phương ngang, và vẽ nó thành một mũi tên dài 1 ở góc đó. Với $\ket{H}$ cho phân cực ngang và $\ket{V}$ cho phân cực dọc,

$$ \ket{\theta} = \cos\theta\,\ket{H} + \sin\theta\,\ket{V}. $$

Một kính lọc ở góc $\alpha$ cho photon đi qua với xác suất $\cos^2(\theta - \alpha)$, và một photon đi qua sẽ ra khỏi kính lọc với phân cực theo $\alpha$. Với ánh sáng thông thường, đây là định luật Malus, do Étienne-Louis Malus tìm ra đầu những năm 1800. Số $\cos(\theta - \alpha)$ là khoảng mà mũi tên $\ket{\theta}$ vươn tới dọc theo hướng $\alpha$: độ dài cái bóng, hay **hình chiếu** (projection), của nó trên hướng đó. Xác suất là bình phương độ dài của cái bóng.

Giờ tới ba kính lọc. Trong ánh sáng chiếu vào kính lọc ngang đầu tiên, một nửa đi qua, và toàn bộ giờ đã phân cực ngang. Kính lọc 45° cho đi qua một phần $\cos^2 45° = \frac12$ và để lại ánh sáng ở 45°. Kính lọc dọc thấy ánh sáng lệch 45° so với hướng của nó và cho đi qua thêm $\frac12$. Tổng cộng, $\frac12 \cdot \frac12 \cdot \frac12 = \frac18$. Không có kính lọc giữa, bước cuối là $\cos^2 90° = 0$. Kính lọc giữa có ích vì nó định hướng lại các photon: nó vứt đi một phần mỗi mũi tên và để phần còn lại chỉ theo một hướng có bóng trên phương dọc.

<figure class="wg-fig">
<div class="wg" data-widget="polarizers"><p class="wg-alt">Thí nghiệm ba kính lọc tương tác. Ánh sáng không phân cực gặp một kính lọc ngang, một kính lọc giữa tuỳ chọn với góc điều chỉnh được, và một kính lọc dọc. Phía trên mỗi kính lọc, một mũi tên cho thấy phân cực đi tới và hình chiếu của nó lên hướng của kính lọc. Các ô hiển thị tỉ lệ ánh sáng sau mỗi kính lọc, và một nút gửi 1000 photon từng cái một và đếm bao nhiêu cái đi qua. Khi bỏ kính lọc giữa, không gì đi qua; khi nó ở 45 độ, một phần tám đi qua.</p></div>
<figcaption><b>Tự thử.</b> Bỏ kính lọc giữa ra: cái gì tới được cuối? Đặt nó lại ở 45° và gửi 1000 photon. Sau đó tìm góc của kính lọc giữa cho nhiều ánh sáng đi qua nhất, và hai góc mà tại đó kính lọc giữa lại chặn hết.</figcaption>
</figure>

## Trạng thái là các cột số phức

Một **vectơ** (vector) ở đây nghĩa là một cột số. Trạng thái của một qubit có hai phần tử, các biên độ của [Bài 1.1](/learn/the-qubit/):

$$ \ket{\psi} = \alpha\ket{0} + \beta\ket{1} = \begin{pmatrix}\alpha\\ \beta\end{pmatrix}, \qquad \ket{0} = \begin{pmatrix}1\\0\end{pmatrix}, \quad \ket{1} = \begin{pmatrix}0\\1\end{pmatrix}. $$

Với phân cực, $\ket{H}$ đóng vai $\ket{0}$ và $\ket{V}$ đóng vai $\ket{1}$. Một hệ có $d$ kết quả phân biệt được có trạng thái gồm $d$ phần tử phức; tập mọi cột như vậy được viết là $\mathbb{C}^d$. Hai qubit có bốn kết quả, 00, 01, 10 và 11, nên trạng thái của chúng nằm trong $\mathbb{C}^4$, và $n$ qubit cần $\mathbb{C}^{2^n}$. Bài 0.4 cho thấy những cột dài hơn đó được dựng thế nào.

Có thể cộng các vectơ theo từng phần tử và nhân chúng với một số, và kết quả vẫn là một vectơ. Một tổng như $\alpha\ket{0} + \beta\ket{1}$ gọi là một **tổ hợp tuyến tính** (linear combination), và trong cơ học lượng tử là một **chồng chập** (superposition). Một tập vectơ là một **cơ sở** (basis) nếu mọi vectơ đều viết được thành tổ hợp tuyến tính của chúng theo đúng một cách. Các vectơ $\ket{0}$ và $\ket{1}$ tạo thành **cơ sở chuẩn** hay **cơ sở tính toán** (computational basis) của một qubit.

::: pitfall Nhãn chỉ là một cái tên
$\ket{0}$ là một vectơ đơn vị, cột có số 1 ở trên. Nó không phải vectơ không, thứ có mọi phần tử bằng 0, được viết đơn giản là 0, và không bao giờ là một trạng thái vật lý. Ket có thể mang nhãn bất kỳ: $\ket{H}$, $\ket{+}$, $\ket{\uparrow}$, $\ket{\text{chết}}$. Nhãn chỉ cho biết vectơ nào đang được nói tới.
:::

## Ket, bra và tích trong

Để so sánh hai mũi tên, ta cần một con số đo xem chúng chồng lấn nhau bao nhiêu. Với các mũi tên thực trên mặt phẳng, đó là tích vô hướng, $\vec u \cdot \vec v = u_1v_1 + u_2v_2$, bằng tích các độ dài nhân với cosin của góc giữa chúng. Các phần tử phức cần một thay đổi.

::: definition Bra
**Bra** $\bra{\psi}$ là **chuyển vị liên hợp** (conjugate transpose) của ket $\ket{\psi}$: cột được chuyển thành hàng, với mọi phần tử được lấy liên hợp.

$$ \ket{\psi} = \begin{pmatrix}\alpha\\ \beta\end{pmatrix} \quad\Longrightarrow\quad \bra{\psi} = \begin{pmatrix}\alpha^* & \beta^*\end{pmatrix}. $$
:::

::: definition Tích trong
**Tích trong** (inner product) của $\ket{\phi}$ và $\ket{\psi}$ là hàng $\bra{\phi}$ nhân với cột $\ket{\psi}$:

$$ \langle\phi|\psi\rangle = \sum_i \phi_i^*\,\psi_i \;=\; \phi_1^*\psi_1 + \phi_2^*\psi_2 + \dots $$

Dirac gọi cặp này là **bracket** (dấu ngoặc): một bra và một ket, $\langle\phi|$ và $|\psi\rangle$, ghép lại thành $\langle\phi|\psi\rangle$. Kết quả là một số phức duy nhất.
:::

Phép liên hợp có mặt để độ chồng lấn của một vectơ với chính nó là bình phương độ dài của nó, một số thực không bao giờ âm:

$$ \langle\psi|\psi\rangle = |\alpha|^2 + |\beta|^2 \ge 0. $$

**Chuẩn** (norm), hay độ dài, là $\|\psi\| = \sqrt{\langle\psi|\psi\rangle}$. Một trạng thái là **đã chuẩn hoá** (normalised) khi chuẩn của nó bằng 1, với một qubit chính là điều quen thuộc $|\alpha|^2 + |\beta|^2 = 1$: các xác suất cộng lại bằng 1. Mọi vectơ khác không đều chuẩn hoá được bằng cách chia cho chuẩn của nó.

Tích trong có ba quy tắc, đều suy ra từ định nghĩa:

- **Đổi chỗ thì lấy liên hợp**: $\langle\psi|\phi\rangle = \langle\phi|\psi\rangle^*$.
- **Tuyến tính theo ket**: $\bra{\phi}\left(a\ket{u} + b\ket{v}\right) = a\langle\phi|u\rangle + b\langle\phi|v\rangle$.
- **Tuyến tính liên hợp theo bra**: bra của $a\ket{u}$ là $a^*\bra{u}$, nên các số được rút ra khỏi vế trái sẽ bị lấy liên hợp.

::: aside Một quy ước cần chú ý
Vật lý, và khoá học này, cho tích trong tuyến tính liên hợp ở vị trí thứ nhất. Nhiều sách toán lại lấy liên hợp ở vị trí thứ hai và viết $\langle u, v\rangle = \sum u_i v_i^*$. Hai quy ước cho các đáp án là liên hợp phức của nhau, và cùng các xác suất. Khi một công thức trong sách toán dường như đặt phép liên hợp sai phía, lý do thường là ở đây.
:::

Hai vectơ là **trực giao** (orthogonal), hay vuông góc, khi $\langle\phi|\psi\rangle = 0$. Một vài tích trong đáng biết, dùng sáu trạng thái của [Bài 1.2](/learn/the-bloch-sphere/), $\ket{\pm} = \frac{1}{\sqrt2}\left(\ket{0} \pm \ket{1}\right)$ và $\ket{\pm i} = \frac{1}{\sqrt2}\left(\ket{0} \pm i\ket{1}\right)$:

| | $\ket{0}$ | $\ket{1}$ | $\ket{+}$ | $\ket{-}$ | $\ket{+i}$ |
|---|---|---|---|---|---|
| $\bra{0}$ | 1 | 0 | $\frac{1}{\sqrt2}$ | $\frac{1}{\sqrt2}$ | $\frac{1}{\sqrt2}$ |
| $\bra{+}$ | $\frac{1}{\sqrt2}$ | $\frac{1}{\sqrt2}$ | 1 | 0 | $\frac{1 + i}{2}$ |
| $\bra{+i}$ | $\frac{1}{\sqrt2}$ | $\frac{-i}{\sqrt2}$ | $\frac{1 - i}{2}$ | $\frac{1 + i}{2}$ | 1 |

Để ý rằng $\langle +i|1\rangle = \frac{-i}{\sqrt2}$ trong khi $\langle 1|{+i}\rangle = \frac{i}{\sqrt2}$: đổi thứ tự thì đáp án bị lấy liên hợp.

::: result Bất đẳng thức Cauchy–Schwarz
Với hai vectơ bất kỳ, $|\langle\phi|\psi\rangle|^2 \le \langle\phi|\phi\rangle\,\langle\psi|\psi\rangle$, dấu bằng chỉ xảy ra khi vectơ này là bội của vectơ kia. Với hai trạng thái đã chuẩn hoá, $0 \le |\langle\phi|\psi\rangle|^2 \le 1$.
:::

Dòng cuối đó là điều cho phép bình phương độ chồng lấn của hai trạng thái đóng vai một xác suất.

## Quy tắc Born là một bình phương độ chồng lấn

[Bài 1.1](/learn/the-qubit/) phát biểu quy tắc Born cho một phép đo: $\alpha\ket{0} + \beta\ket{1}$ cho 0 với xác suất $|\alpha|^2$. Để ý rằng $\alpha = \langle 0|\psi\rangle$: biên độ của một kết quả là độ chồng lấn của trạng thái với vectơ của kết quả đó. Viết theo cách này, quy tắc mở rộng được cho mọi phép đo.

::: result Quy tắc Born, dạng tổng quát
Một phép đo theo cơ sở trực chuẩn $\{\ket{e_1}, \dots, \ket{e_d}\}$ trên một hệ ở trạng thái $\ket{\psi}$ cho kết quả $i$ với xác suất

$$ P(i) = |\langle e_i|\psi\rangle|^2, $$

và để hệ ở trạng thái $\ket{e_i}$.
:::

Kính lọc phân cực là một phép đo theo cơ sở $\{\ket{\alpha}, \ket{\alpha + 90°}\}$ hấp thụ photon ở kết quả thứ hai. Quy tắc của nó, $\cos^2(\theta - \alpha)$, chính là $|\langle\alpha|\theta\rangle|^2$, vì $\langle\alpha|\theta\rangle = \cos\alpha\cos\theta + \sin\alpha\sin\theta = \cos(\theta - \alpha)$.

## Cơ sở trực chuẩn và cách chuyển đổi giữa chúng

::: definition Cơ sở trực chuẩn
Một cơ sở $\{\ket{e_1}, \dots, \ket{e_d}\}$ là **trực chuẩn** (orthonormal) nếu mọi vectơ trong đó có độ dài 1 và mọi cặp đều vuông góc:

$$ \langle e_i|e_j\rangle = \delta_{ij} = \begin{cases} 1 & i = j \\ 0 & i \ne j. \end{cases} $$
:::

Trong một cơ sở trực chuẩn, tìm các thành phần của một vectơ chỉ tốn một tích trong cho mỗi thành phần. Viết $\ket{\psi} = \sum_j c_j\ket{e_j}$ và lấy tích trong với $\ket{e_i}$: mọi số hạng với $j \ne i$ biến mất và số hạng với $j = i$ cho $c_i$.

$$ c_i = \langle e_i|\psi\rangle, \qquad \ket{\psi} = \sum_i \langle e_i|\psi\rangle\,\ket{e_i}, \qquad \sum_i |c_i|^2 = \langle\psi|\psi\rangle. $$

Công thức cuối nói rằng xác suất các kết quả trong bất kỳ cơ sở trực chuẩn nào cũng cộng lại bằng bình phương độ dài của trạng thái: bằng 1, với một trạng thái đã chuẩn hoá. Ba cơ sở của một qubit xuất hiện liên tục:

| Cơ sở | Các vectơ | Trục Bloch | Khai triển của $\ket{0}$ và $\ket{1}$ |
|---|---|---|---|
| $Z$ (chuẩn) | $\ket{0}$, $\ket{1}$ | $z$ | |
| $X$ | $\ket{\pm} = \frac{1}{\sqrt2}\left(\ket{0} \pm \ket{1}\right)$ | $x$ | $\ket{0} = \frac{\ket{+} + \ket{-}}{\sqrt2}$, $\ \ket{1} = \frac{\ket{+} - \ket{-}}{\sqrt2}$ |
| $Y$ | $\ket{\pm i} = \frac{1}{\sqrt2}\left(\ket{0} \pm i\ket{1}\right)$ | $y$ | $\ket{0} = \frac{\ket{+i} + \ket{-i}}{\sqrt2}$, $\ \ket{1} = \frac{-i\left(\ket{+i} - \ket{-i}\right)}{\sqrt2}$ |

::: example Một trạng thái trong hai cơ sở
Lấy $\ket{\psi} = \frac35\ket{0} + \frac45\ket{1}$. Trong cơ sở chuẩn, $P(0) = \frac{9}{25}$ và $P(1) = \frac{16}{25}$. Trong cơ sở $X$, các thành phần là

$$ \langle\pm|\psi\rangle = \frac{1}{\sqrt2}\left(\frac35 \pm \frac45\right), \qquad P(+) = \frac{(7/5)^2}{2} = \frac{49}{50}, \qquad P(-) = \frac{(1/5)^2}{2} = \frac{1}{50}. $$

Cùng một trạng thái gần như là một lần tung đồng xu trong cơ sở này và gần như chắc chắn trong cơ sở kia. Đo theo cơ sở nào là một lựa chọn, và nó quyết định bạn biết được điều gì.
:::

Phần cứng lượng tử đo một cách tự nhiên theo một cơ sở, cơ sở chuẩn. Để đo theo cơ sở khác, mạch trước tiên tác động cổng biến cơ sở mong muốn thành cơ sở chuẩn, rồi mới đo. Với cơ sở $X$, cổng đó là Hadamard, tức bộ tách chùm của Bài 1.1. Bài 1.3 dựng phép đo theo mọi cơ sở theo cách này.

Mỗi trạng thái qubit có đúng một bạn đồng hành vuông góc, sai khác pha. Với $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$,

$$ \ket{\psi^\perp} = -\beta^*\ket{0} + \alpha^*\ket{1}, \qquad \langle\psi|\psi^\perp\rangle = -\alpha^*\beta^* + \beta^*\alpha^* = 0. $$

Trên mặt cầu Bloch, bạn đồng hành là điểm đối diện. Cặp $\{\ket{\psi}, \ket{\psi^\perp}\}$ là một cơ sở trực chuẩn, nên mọi trạng thái qubit đều thuộc về một phép đo nhận diện nó một cách chắc chắn.

## Tích ngoài và phép chiếu

Một bra nhân một ket, hàng nhân cột, là một số. Một ket nhân một bra, cột nhân hàng, là một ma trận.

::: definition Tích ngoài
$$ \ket{a}\bra{b} = \begin{pmatrix}a_1\\ a_2\end{pmatrix}\begin{pmatrix}b_1^* & b_2^*\end{pmatrix} = \begin{pmatrix}a_1b_1^* & a_1b_2^*\\ a_2b_1^* & a_2b_2^*\end{pmatrix}. $$

Nó tác động lên một vectơ theo $\left(\ket{a}\bra{b}\right)\ket{\psi} = \ket{a}\,\langle b|\psi\rangle$: đo độ chồng lấn với $\ket{b}$, và tạo ra bội tương ứng của $\ket{a}$.
:::

Ví dụ: $\ket{0}\bra{0} = \begin{pmatrix}1&0\\0&0\end{pmatrix}$, $\ket{0}\bra{1} = \begin{pmatrix}0&1\\0&0\end{pmatrix}$, và $\ket{+}\bra{+} = \frac12\begin{pmatrix}1&1\\1&1\end{pmatrix}$. Bài 0.3 viết mọi cổng thành tổng các số hạng như vậy.

Khi $\ket{a} = \ket{b} = \ket{e}$ là một vectơ đơn vị, tích ngoài $P_e = \ket{e}\bra{e}$ là một **phép chiếu** (projector). Nó giữ phần của vectơ dọc theo $\ket{e}$ và bỏ phần còn lại: $P_e\ket{\psi} = \langle e|\psi\rangle\ket{e}$, chính là cái bóng của mục trước. Chiếu hai lần không thay đổi gì thêm, nên $P_e^2 = P_e$. Một kính lọc phân cực là một phép chiếu theo sau bởi việc chuẩn hoá lại:

$$ \ket{\psi} \;\longrightarrow\; \frac{P_e\ket{\psi}}{\|P_e\ket{\psi}\|}, \qquad \text{với xác suất } \|P_e\ket{\psi}\|^2 = \langle\psi|P_e|\psi\rangle = |\langle e|\psi\rangle|^2. $$

::: result Hệ thức đầy đủ
Với mọi cơ sở trực chuẩn $\{\ket{e_i}\}$,

$$ \sum_i \ket{e_i}\bra{e_i} = I, $$

tức ma trận đơn vị. Tác động hai vế lên $\ket{\psi}$ ta được khai triển $\ket{\psi} = \sum_i \ket{e_i}\langle e_i|\psi\rangle$.
:::

Hệ thức đầy đủ (completeness relation) là mẹo hữu ích nhất trong ký hiệu Dirac: có thể chèn một ma trận đơn vị vào bất kỳ đâu. Chèn nó vào trong một tích trong thì

$$ \langle\phi|\psi\rangle = \sum_i \langle\phi|e_i\rangle\langle e_i|\psi\rangle. $$

Hãy đọc nó với các quy tắc về biên độ từ Bài 1.1. Biên độ để đi từ $\ket{\psi}$ tới $\ket{\phi}$ là tổng trên các trạng thái trung gian $\ket{e_i}$, mỗi số hạng là tích của biên độ để tới $\ket{e_i}$ và biên độ để đi tiếp tới $\ket{\phi}$. Nhân dọc theo một con đường, cộng qua các con đường: hệ thức đầy đủ là quy tắc đó viết bằng ký hiệu.

## Một trạng thái là một hướng, sai khác pha

Nhân một trạng thái với $e^{i\gamma}$ không thay đổi độ lớn của bất kỳ tích trong nào: $|\langle\phi|e^{i\gamma}\psi\rangle|^2 = |\langle\phi|\psi\rangle|^2$ với mọi $\ket{\phi}$. Vậy, như trong Bài 1.1, $\ket{\psi}$ và $e^{i\gamma}\ket{\psi}$ là cùng một trạng thái vật lý. Một trạng thái vật lý là một vectơ đơn vị với pha tổng thể đã bị bỏ qua.

Đếm số thực: một vectơ trong $\mathbb{C}^d$ có $2d$ số thực. Điều kiện chuẩn hoá loại đi một và pha tự do loại đi một nữa, còn lại $2d - 2$. Với một qubit, $d = 2$ cho hai góc của mặt cầu Bloch. Với mười qubit, $d = 1024$ cho 2046, và con số này gấp đôi với mỗi qubit thêm vào.

## Ký hiệu Dirac tóm tắt, và trong mã nguồn

| Dirac | Ý nghĩa | NumPy |
|---|---|---|
| $\ket{\psi}$ | vectơ cột các biên độ | `psi = np.array([a, b])` |
| $\bra{\psi}$ | chuyển vị liên hợp, một hàng | `psi.conj()` |
| $\langle\phi\vert\psi\rangle$ | tích trong, một số phức | `np.vdot(phi, psi)` |
| $\Vert\psi\Vert$ | độ dài | `np.linalg.norm(psi)` |
| $\ket{a}\bra{b}$ | tích ngoài, một ma trận | `np.outer(a, b.conj())` |
| $\vert\langle e\vert\psi\rangle\vert^2$ | xác suất của kết quả $e$ | `abs(np.vdot(e, psi))**2` |
| $\langle\phi\vert A\vert\psi\rangle$ | phần tử ma trận | `np.vdot(phi, A @ psi)` |

`np.vdot` lấy liên hợp đối số đầu tiên, khớp với quy ước vật lý. Hàm `np.dot` thông thường thì không, và là nguồn gốc phổ biến của những đáp án sai với trạng thái phức.

::: pitfall Quên phép liên hợp
Tính $\langle +i|+i\rangle$ mà không lấy liên hợp, bạn được $\frac{1 \cdot 1 + i \cdot i}{2} = 0$, khiến một trạng thái vuông góc với chính nó. Có phép liên hợp thì nó bằng $\frac{1 + (-i)(i)}{2} = 1$. Mỗi khi một trạng thái dường như có độ dài bằng không hoặc âm, hãy kiểm tra lại bra.
:::

::: pitfall "Các trạng thái vuông góc cách nhau 90° trên mặt cầu"
Trên mặt cầu Bloch, $\ket{0}$ và $\ket{1}$ nằm ở hai cực đối nhau, cách nhau 180°, trong khi với tư cách vectơ chúng cách nhau 90°. Mọi góc trên mặt cầu đều gấp đôi góc giữa các ket. Hình ảnh phân cực cho thấy điều tương tự: ngang và dọc cách nhau 90° với tư cách hướng của ánh sáng, và đối nhau trên mặt cầu.
:::

::: pitfall Cộng các ket khác với cộng các xác suất
$\ket{0} + \ket{1}$ là một vectơ có độ dài $\sqrt2$, chưa phải trạng thái cho tới khi được chia cho $\sqrt2$. Và $\frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$ và $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ vuông góc với nhau, dù cả hai đều cho 0 và 1 với khả năng như nhau trong cơ sở chuẩn. Một chồng chập ghi lại các biên độ, kể cả dấu.
:::

::: lab Hai cơ sở và một kẻ do thám
Năm 1984, Charles Bennett và Gilles Brassard đề xuất một cách chia sẻ khoá bí mật bằng các photon đơn lẻ, giao thức nay gọi là BB84. Người gửi mã hoá mỗi bit theo một trong hai cơ sở phân cực, ngang và dọc hoặc hai đường chéo, chọn ngẫu nhiên. Hai cơ sở liên hệ với nhau như cơ sở $Z$ và $X$: mọi trạng thái của cơ sở này có bình phương độ chồng lấn đúng bằng $\frac12$ với cả hai trạng thái của cơ sở kia. Một kẻ nghe lén đo theo cơ sở sai sẽ nhận được đáp án ngẫu nhiên và, theo quy tắc Born ở trên, để photon ở một trạng thái của cơ sở sai, điều sau này hiện ra thành lỗi. Bài 7.1 trình bày chi tiết giao thức và tính an toàn của nó.

Mọi máy tính lượng tử đều áp dụng cùng ý tưởng cho các phép đo của chính nó. Máy siêu dẫn, máy ion bẫy và máy nguyên tử trung hoà đều đọc ra theo một cơ sở cố định, và đạt tới mọi cơ sở khác bằng một phép quay ngay trước khi đọc.
:::

## Tóm tắt

- Một trạng thái là một cột biên độ phức, một ket $\ket{\psi}$. Bra $\bra{\psi}$ của nó là chuyển vị liên hợp.
- Tích trong $\langle\phi|\psi\rangle = \sum_i \phi_i^*\psi_i$ đo độ chồng lấn. $\langle\psi|\psi\rangle$ là bình phương độ dài, bằng 1 với một trạng thái.
- Trực giao nghĩa là $\langle\phi|\psi\rangle = 0$; những trạng thái như vậy phân biệt được một cách chắc chắn.
- Trong một cơ sở trực chuẩn, các thành phần là $c_i = \langle e_i|\psi\rangle$, và quy tắc Born nói kết quả $i$ có xác suất $|\langle e_i|\psi\rangle|^2$.
- Tích ngoài $\ket{a}\bra{b}$ là một ma trận. $\ket{e}\bra{e}$ chiếu lên $\ket{e}$, và $\sum_i\ket{e_i}\bra{e_i} = I$ với mọi cơ sở trực chuẩn.
- Một trạng thái vật lý là một hướng: một vectơ đơn vị đã bỏ qua pha toàn cục, được mô tả bằng $2d - 2$ số thực.

## Tra cứu nhanh

| Khái niệm | Công thức |
|---|---|
| Ket và bra | $\ket{\psi} = \begin{pmatrix}\alpha\\ \beta\end{pmatrix}$, $\ \bra{\psi} = \begin{pmatrix}\alpha^* & \beta^*\end{pmatrix}$ |
| Tích trong | $\langle\phi\vert\psi\rangle = \sum_i\phi_i^*\psi_i$, $\ \langle\psi\vert\phi\rangle = \langle\phi\vert\psi\rangle^*$ |
| Chuẩn, đã chuẩn hoá | $\Vert\psi\Vert = \sqrt{\langle\psi\vert\psi\rangle}$, $\ \langle\psi\vert\psi\rangle = 1$ |
| Cơ sở trực chuẩn | $\langle e_i\vert e_j\rangle = \delta_{ij}$ |
| Thành phần | $c_i = \langle e_i\vert\psi\rangle$ |
| Quy tắc Born | $P(i) = \vert\langle e_i\vert\psi\rangle\vert^2$, trạng thái trở thành $\ket{e_i}$ |
| Tích ngoài | $(\ket{a}\bra{b})\ket{\psi} = \ket{a}\langle b\vert\psi\rangle$ |
| Phép chiếu | $P = \ket{e}\bra{e}$, $\ P^2 = P$ |
| Tính đầy đủ | $\sum_i\ket{e_i}\bra{e_i} = I$ |
| Cauchy–Schwarz | $\vert\langle\phi\vert\psi\rangle\vert^2 \le \langle\phi\vert\phi\rangle\langle\psi\vert\psi\rangle$ |
| Bạn đồng hành vuông góc | $\alpha\ket{0} + \beta\ket{1} \perp -\beta^*\ket{0} + \alpha^*\ket{1}$ |
| Phân cực | $\ket{\theta} = \cos\theta\ket{H} + \sin\theta\ket{V}$, $\ P = \cos^2(\theta - \alpha)$ |

## Bài tập

::: exercise 1 · Khởi động
Tính $\langle +|-\rangle$, $\langle +|0\rangle$ và $\langle -i|+\rangle$.

::: solution
$\langle +|-\rangle = \frac12(1 \cdot 1 + 1 \cdot (-1)) = 0$. $\langle +|0\rangle = \frac{1}{\sqrt2}$. Với cái cuối, $\bra{-i} = \frac{1}{\sqrt2}\begin{pmatrix}1 & i\end{pmatrix}$, vì liên hợp của $-i$ là $i$, nên $\langle -i|+\rangle = \frac12(1 + i)$, có bình phương độ lớn $\frac12$.
:::
:::

::: exercise 2 · Khởi động
Chuẩn hoá $(1 + i)\ket{0} + \ket{1}$ và tìm xác suất đo được 1.

::: solution
Bình phương độ dài là $|1 + i|^2 + 1 = 2 + 1 = 3$. Trạng thái đã chuẩn hoá là $\frac{1}{\sqrt3}\left((1 + i)\ket{0} + \ket{1}\right)$, và $P(1) = \frac13$.
:::
:::

::: exercise 3 · Cốt lõi
Kính lọc giữa của thí nghiệm ba kính lọc được đặt ở 30° thay vì 45°. Tỉ lệ ánh sáng tới kính lọc đầu tiên đi qua được cả ba là bao nhiêu? Góc nào cho nhiều ánh sáng đi qua nhất, và bao nhiêu?

::: solution
Tỉ lệ là $\frac12 \cos^2 30° \cos^2 60° = \frac12 \cdot \frac34 \cdot \frac14 = \frac{3}{32} \approx 0.094$. Tổng quát, nó là $\frac12\cos^2\theta\sin^2\theta = \frac18\sin^2 2\theta$, lớn nhất tại $\theta = 45°$ với giá trị $\frac18$. Nó bằng không tại $0°$ và $90°$, khi kính lọc giữa thẳng hàng với một trong hai kính kia.
:::
:::

::: exercise 4 · Cốt lõi
Chứng minh rằng $\ket{\psi^\perp} = -\beta^*\ket{0} + \alpha^*\ket{1}$ đã chuẩn hoá mỗi khi $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$ đã chuẩn hoá. Tìm bạn đồng hành của $\ket{\psi} = \frac35\ket{0} + \frac{4i}{5}\ket{1}$ và kiểm tra rằng hai trạng thái vuông góc với nhau.

::: solution
$\langle\psi^\perp|\psi^\perp\rangle = |\beta|^2 + |\alpha|^2 = 1$. Với ví dụ, $\alpha = \frac35$ và $\beta = \frac{4i}{5}$, nên $\ket{\psi^\perp} = \frac{4i}{5}\ket{0} + \frac35\ket{1}$. Khi đó $\langle\psi^\perp|\psi\rangle = \left(\frac{4i}{5}\right)^*\frac35 + \frac35\cdot\frac{4i}{5} = -\frac{12i}{25} + \frac{12i}{25} = 0$.
:::
:::

::: exercise 5 · Cốt lõi
Viết phép chiếu $P = \ket{+}\bra{+}$ thành ma trận, kiểm tra $P^2 = P$, và dùng nó để tìm xác suất $\ket{0}$ đi qua một "kính lọc $\ket{+}$" và trạng thái nó có sau khi đi qua.

::: solution
$P = \frac12\begin{pmatrix}1&1\\1&1\end{pmatrix}$, và $P^2 = \frac14\begin{pmatrix}2&2\\2&2\end{pmatrix} = P$. $P\ket{0} = \frac12\begin{pmatrix}1\\1\end{pmatrix} = \frac{1}{\sqrt2}\ket{+}$. Bình phương độ dài của nó, $\frac12$, là xác suất đi qua, và sau khi chuẩn hoá, trạng thái là $\ket{+}$.
:::
:::

::: exercise 6 · Cốt lõi
Dùng hệ thức đầy đủ cho cơ sở $X$ để tính $\langle 0|1\rangle$ dưới dạng tổng trên các trạng thái trung gian $\ket{+}$ và $\ket{-}$. Diễn giải mỗi số hạng như biên độ của một con đường.

::: solution
$\langle 0|1\rangle = \langle 0|+\rangle\langle +|1\rangle + \langle 0|-\rangle\langle -|1\rangle = \frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2} + \frac{1}{\sqrt2}\cdot\left(-\frac{1}{\sqrt2}\right) = \frac12 - \frac12 = 0$. Có hai con đường từ $\ket{1}$ tới $\ket{0}$, qua $\ket{+}$ và qua $\ket{-}$, với biên độ $+\frac12$ và $-\frac12$. Chúng triệt tiêu nhau, như hai con đường tới D1 triệt tiêu trong Bài 1.1.
:::
:::

::: exercise 7 · Thử thách
Ánh sáng phân cực ngang đi qua $N$ kính lọc ở các góc $\frac{90°}{N}, \frac{2 \cdot 90°}{N}, \dots, 90°$. Chứng minh rằng tỉ lệ đi ra, phân cực dọc, là $\cos^{2N}\frac{90°}{N}$. Tính nó với $N = 1, 2, 10$ và 100. Điều gì xảy ra khi $N$ tăng?

::: solution
Mỗi kính lọc lệch $\frac{90°}{N}$ so với phân cực đi tới nó, nên mỗi kính cho đi qua $\cos^2\frac{90°}{N}$ và định hướng lại ánh sáng thêm một bước như vậy. Tích của $N$ thừa số như thế là $\cos^{2N}\frac{90°}{N}$. Với $N = 1$ nó bằng 0, với $N = 2$ bằng $\frac14$, với $N = 10$ khoảng 0.78 và với $N = 100$ khoảng 0.976. Khi $N$ tăng, tỉ lệ tiến tới 1: nhiều phép chiếu nhỏ quay phân cực đi 90° gần như không mất mát, trong khi một phép chiếu lớn chặn hết mọi thứ. Việc dùng phép đo lặp lại để lái một trạng thái có liên hệ với hiệu ứng Zeno lượng tử.
:::
:::

::: exercise 8 · Thử thách
Với $\ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}$, chứng minh rằng phép đo theo cơ sở $Y$ cho $\ket{+i}$ với xác suất $\frac{1 + \sin\theta\sin\varphi}{2}$. Phép đo này làm lộ ra toạ độ nào của vectơ Bloch?

::: solution
$\bra{+i} = \frac{1}{\sqrt2}\begin{pmatrix}1 & -i\end{pmatrix}$, nên $\langle +i|\psi\rangle = \frac{1}{\sqrt2}\left(c - ie^{i\varphi}s\right)$ với $c = \cos\frac{\theta}{2}$ và $s = \sin\frac{\theta}{2}$. Theo công thức giao thoa của Bài 0.1, bình phương độ lớn của nó là $\frac12\left(c^2 + s^2 + 2cs\,\mathrm{Re}\left(-ie^{i\varphi}\right)\right) = \frac12\left(1 + 2cs\sin\varphi\right) = \frac{1 + \sin\theta\sin\varphi}{2}$. Vì $P(+i) - P(-i) = \sin\theta\sin\varphi$, phép đo này đọc ra toạ độ $y$ của vectơ Bloch, như cơ sở $Z$ đọc ra $z$.
:::
:::
