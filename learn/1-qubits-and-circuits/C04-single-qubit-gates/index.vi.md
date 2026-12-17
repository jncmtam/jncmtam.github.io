---
title: Cổng một qubit
dek: "Lật một cuốn sách trong tay bao nhiêu lần tuỳ thích, cuối cùng nó vẫn nằm ở vị trí mà chỉ một phép quay quanh một trục duy nhất đã có thể đưa nó tới. Leonhard Euler chứng minh điều này năm 1775. Với một qubit, nó có nghĩa là một chuỗi cổng một qubit, dài bao nhiêu đi nữa, cũng chỉ làm việc của một cổng. Bài này viết các cổng chuẩn thành ma trận, chứng minh rằng mỗi cổng đều quay mặt cầu Bloch, và chỉ ra cách tìm phép quay duy nhất mà cả chuỗi cộng lại thành."
keywords: ["cổng một qubit", "cổng Pauli", "ma trận Pauli", "cổng X", "cổng Y", "cổng Z", "Hadamard", "cổng S", "cổng T", "cổng pha", "cổng quay", "Rx", "Ry", "Rz", "góc Euler", "phân tích ZYZ", "phản giao hoán", "Clifford", "Z ảo"]
before: "Bài 1.2 cho mặt cầu Bloch và cổng như phép quay, Bài 1.3 cho các trung bình ⟨X⟩, ⟨Y⟩, ⟨Z⟩, và Bài 0.3 cho phép nhân ma trận 2×2 và ý nghĩa của unita."
objectives:
  - Viết ma trận của X, Y, Z, H, S, T và các cổng quay, và nói được mỗi cổng làm gì với sáu trạng thái có tên
  - Dùng tích của các ma trận Pauli, như $XY = iZ$ và $XZ = -ZX$, để rút gọn chuỗi cổng
  - Chứng minh rằng mọi cổng một qubit đều là một phép quay mặt cầu Bloch nhân với một pha toàn cục
  - Tìm phép quay duy nhất mà một chuỗi cổng một qubit cộng lại thành, và giải thích vì sao thứ tự các cổng quan trọng
reading:
  - ref: nielsen-chuang
    where: "Mục 1.3.1, Single qubit gates; Mục 4.2, Single qubit operations"
    why: "Các cổng chuẩn, các toán tử quay, và Định lý 4.1: mọi cổng một qubit đều là tích của các phép quay quanh z và y, sai khác một pha toàn cục."
  - ref: watrous-basics
    where: "Bài 1, Single systems, phần về phép biến đổi unita"
    why: "Các cổng Pauli, Hadamard và cổng pha dưới dạng ma trận unita, mỗi khẳng định được kiểm tra bằng phép nhân trực tiếp."
  - ref: feynman-iii-6
    where: "Chương 6, Spin One-Half, các mục về phép quay"
    why: "Feynman suy ra biên độ khi quay một spin quanh từng trục và dựng mọi phép quay khác từ đó, tức mặt vật lý của các ma trận trong bài."
  - ref: mckay-2017
    where: "Mục I và II"
    why: "Cách thực hiện phép quay quanh z bằng phần mềm, không tốn thời gian, trên các bộ xử lý siêu dẫn."
  - ref: dewolf-notes
    where: "Chương 2, The circuit model"
    why: "Danh sách ngắn gọn các cổng một qubit thường dùng và cách chúng đi vào mạch."
quiz:
  - q: "$HZH$ bằng gì?"
    options: ["$Z$", "$X$", "$Y$", "$I$"]
    answer: 1
    why: "H hoán đổi trục $x$ và trục $z$ của mặt cầu. Kẹp giữa hai cổng H, một nửa vòng quay quanh $z$ trở thành nửa vòng quay quanh $x$, tức X."
  - q: "Cổng nào quay mặt cầu Bloch 90° quanh trục $z$?"
    options: ["T", "Z", "S", "H"]
    answer: 2
    why: "S nhân biên độ của $\\ket{1}$ với $i$, một pha 90°. T bằng một nửa số đó, 45°, còn Z gấp đôi, 180°."
  - q: "Một chuỗi 100 cổng một qubit tác động lên một qubit. Khẳng định nào đúng?"
    options: ["Nó cần ít nhất 100 bước trên mọi phần cứng", "Tính trung bình, nó bằng phép đồng nhất", "Chỉ rút gọn được nếu mọi cổng đều giao hoán", "Nó bằng một phép quay quanh một trục, sai khác một pha toàn cục"]
    answer: 3
    why: "Tích của 100 ma trận là một ma trận unita 2×2, và mọi ma trận unita 2×2 đều là một phép quay mặt cầu nhân với một pha toàn cục."
  - q: "$XZ$ và $ZX$ so với nhau thế nào?"
    options: ["Chúng bằng nhau", "$XZ = -ZX$: trên một qubit đứng riêng, chúng làm cùng một việc", "$XZ = -ZX$: chúng quay mặt cầu quanh hai trục khác nhau", "$XZ$ không phải là một cổng hợp lệ"]
    answer: 1
    why: "Các ma trận Pauli phản giao hoán, nên $XZ = -ZX$. Thừa số $-1$ là một pha toàn cục: cả hai tích đều là nửa vòng quay quanh $y$."
  - q: "Tác động $R_x(90°)$ lên $\\ket{0}$. Mũi tên chỉ về đâu?"
    options: ["Theo $+y$", "Cách cực bắc 45°", "Theo $+x$", "Theo $-y$"]
    answer: 3
    why: "$R_x(90°)$ quay mũi tên đủ 90° quanh $x$, đưa cực bắc tới $-y$. Trạng thái là $\\cos 45°\\ket{0} - i\\sin 45°\\ket{1} = \\ket{-i}$. Chỉ các biên độ mới quay một nửa góc."
---

Cầm một cuốn sách trên bàn lên. Nghiêng nó về phía trước, xoay một phần tư vòng, lăn nó lên gáy, lật ngửa nó: bao nhiêu thao tác cũng được, quanh bất kỳ trục nào cũng được. Dù chuỗi thao tác dài đến đâu, vẫn có một trục duy nhất đi qua cuốn sách và một góc duy nhất có thể đưa nó thẳng từ vị trí ban đầu tới vị trí hiện tại. Leonhard Euler chứng minh điều này năm 1775, khi ông đã gần như mù, chỉ bằng hình học của mặt cầu. Đó là lý do tư thế của một tàu vũ trụ có thể lưu bằng một trục và một góc, chính là thứ mà các quaternion trong phần mềm bay của nó mã hoá.
{: .lead-in }

Bài 1.2 khẳng định rằng mọi cổng tác động lên một qubit đều quay mặt cầu Bloch. Đặt khẳng định đó cạnh định lý Euler, ta được một kết luận mạnh. Một trăm cổng một qubit liên tiếp, H, T, S, X rối rắm thế nào tuỳ ý, làm đúng việc của một cổng. Các trình biên dịch dựa vào điều này hằng ngày: trước khi một mạch tới phần cứng, mỗi chuỗi cổng một qubit được gộp thành một cổng.

Bài này giữ lời hứa từ Bài 1.2. Nó viết các cổng chuẩn thành ma trận, chứng minh rằng mỗi cổng đều là một phép quay, và đưa ra cách tìm phép quay duy nhất mà cả một chuỗi cộng lại thành.

## Các cổng Pauli là ba nửa vòng quay

Ba cổng mang tên Wolfgang Pauli là các nửa vòng quay quanh ba trục. Ma trận của chúng, tác động lên cột biên độ $\left(\begin{smallmatrix}\alpha\\\beta\end{smallmatrix}\right)$, là

$$ X = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \qquad Y = \begin{pmatrix} 0 & -i \\ i & 0 \end{pmatrix}, \qquad Z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}. $$

$X$ hoán đổi hai biên độ: nó là phép NOT lượng tử, hay **lật bit** (bit flip), đưa $\ket{0}$ thành $\ket{1}$ và ngược lại. $Z$ giữ nguyên $\ket{0}$ và nhân $\ket{1}$ với $-1$: nó là **lật pha** (phase flip), hoán đổi $\ket{+}$ và $\ket{-}$ và không bao giờ làm đổi $P(0)$. $Y$ làm cả hai việc, kèm một thừa số $i$: $Y = iXZ$.

Ba ma trận nhân với nhau theo một quy luật gọn gàng, bạn có thể kiểm tra bằng cách nhân ma trận:

::: result Tích của các ma trận Pauli
$$ X^2 = Y^2 = Z^2 = I, \qquad XY = iZ, \quad YZ = iX, \quad ZX = iY, $$

và đảo thứ tự của hai ma trận Pauli khác nhau bất kỳ thì đổi dấu: $YX = -iZ$, nên $XY = -YX$. Các ma trận Pauli khác nhau **phản giao hoán** (anticommute).
:::

Hình vẽ cũng nói như vậy. Một nửa vòng quay làm hai lần thì không còn là phép quay nào, nên mỗi bình phương đều bằng $I$. Hai nửa vòng quay quanh hai trục vuông góc tạo thành nửa vòng quay quanh trục thứ ba, điều bạn có thể kiểm tra bằng cuốn sách: quay nó 180° quanh một trục nằm ngang, rồi 180° quanh một trục nằm ngang khác vuông góc với trục thứ nhất, và nó sẽ nằm như thể đã được xoay 180° trên mặt bàn. Thừa số $i$ và các dấu là pha toàn cục, thứ mà mặt cầu không thể hiện. Chúng trở nên quan trọng về sau, khi các cổng được điều khiển bởi những qubit khác.

## H, S và T

Ba cổng nữa hoàn chỉnh bộ cổng chuẩn.

<div class="table-wrap" markdown="1">

| Cổng | Ma trận | Phép quay mặt cầu | Hệ thức |
|---|---|---|---|
| $H$, Hadamard | $\frac{1}{\sqrt2}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$ | 180° quanh trục nằm giữa $x$ và $z$ | $H = \frac{X + Z}{\sqrt2}$, $H^2 = I$ |
| $S$, cổng pha | $\begin{pmatrix} 1 & 0 \\ 0 & i \end{pmatrix}$ | 90° quanh $z$ | $S^2 = Z$ |
| $T$ | $\begin{pmatrix} 1 & 0 \\ 0 & e^{i\pi/4} \end{pmatrix}$ | 45° quanh $z$ | $T^2 = S$, $T^8 = I$ |

</div>

$S^\dagger$ và $T^\dagger$, tức các chuyển vị liên hợp, quay cùng góc nhưng theo chiều ngược lại: $S^\dagger = \left(\begin{smallmatrix}1&0\\0&-i\end{smallmatrix}\right)$, cổng mà Bài 1.3 dùng để đo theo $y$.

H có chỗ đứng của mình nhờ khả năng hoán đổi các trục. Nó là nửa vòng quay quanh một trục nghiêng 45° giữa $x$ và $z$, nên nó đưa $x$ thành $z$ và $z$ thành $x$, và đảo ngược $y$. Một phép quay quanh $z$, kẹp giữa hai cổng H, trở thành cùng phép quay đó quanh $x$:

$$ HZH = X, \qquad HXH = Z, \qquad HYH = -Y. $$

Đây là cách một mạch đo theo $x$ với bộ đọc chỉ biết $z$, và nó lại là giao thoa kế của Bài 1.1: bộ tách chùm, tấm kính ở 180°, bộ tách chùm.

Các cổng $H$ và $S$ có một tính chất đặc biệt. Giữa hai cổng này, sáu điểm có tên của Bài 1.2, $\ket{0}, \ket{1}, \ket{\pm}, \ket{\pm i}$, chỉ đổi chỗ cho nhau, giống như các phép quay đưa một hình lập phương về chính nó. Các cổng dựng chỉ từ $H$ và $S$, cùng với cổng hai qubit CNOT của Bài 1.5, gọi là **cổng Clifford** (Clifford gates). $T$ phá vỡ quy luật đó: nó đưa $\ket{+}$ tới một điểm nằm giữa $\ket{+}$ và $\ket{+i}$, ra ngoài sáu điểm. Bài 1.10 cho thấy vì sao một phần tám vòng quay đó lại là thứ làm cho máy tính lượng tử trở nên phổ dụng.

## Cổng quay quay một góc bất kỳ

Các cổng ở trên quay những góc cố định. **Cổng quay** (rotation gate) quay một góc $\alpha$ bất kỳ quanh một trục $\vec n = (n_x, n_y, n_z)$ bất kỳ:

::: definition Cổng quay
$$ R_{\vec n}(\alpha) = \cos\frac{\alpha}{2}\,I - i\sin\frac{\alpha}{2}\,\left(n_x X + n_y Y + n_z Z\right). $$

Quanh ba trục, ta được

$$ R_x(\alpha) = \begin{pmatrix} \cos\frac{\alpha}{2} & -i\sin\frac{\alpha}{2} \\ -i\sin\frac{\alpha}{2} & \cos\frac{\alpha}{2} \end{pmatrix}, \quad R_y(\alpha) = \begin{pmatrix} \cos\frac{\alpha}{2} & -\sin\frac{\alpha}{2} \\ \sin\frac{\alpha}{2} & \cos\frac{\alpha}{2} \end{pmatrix}, \quad R_z(\alpha) = \begin{pmatrix} e^{-i\alpha/2} & 0 \\ 0 & e^{i\alpha/2} \end{pmatrix}. $$
:::

$R_z$ là cổng của thí nghiệm neutron trong Bài 1.2. Mọi biên độ mang một nửa góc, nên $R_{\vec n}(360°) = -I$ quanh mọi trục, chính là dấu trừ mà các neutron đã làm lộ ra. Các cổng cố định là cổng quay nhân với một pha toàn cục:

$$ X = i\,R_x(180°), \qquad H = i\,R_{\vec h}(180°) \text{ với } \vec h = \tfrac{1}{\sqrt2}(1, 0, 1), \qquad S = e^{i\pi/4}R_z(90°), \qquad T = e^{i\pi/8}R_z(45°). $$

$R_y$ là cổng duy nhất có các phần tử thực. Nó chuyển biên độ giữa $\ket{0}$ và $\ket{1}$ mà không thêm pha nào, nên $R_y(\theta)\ket{0} = \cos\frac{\theta}{2}\ket{0} + \sin\frac{\theta}{2}\ket{1}$, tức trạng thái cách cực bắc một góc $\theta$ ở phía $x$ của mặt cầu. Nhiều thuật toán nạp số vào qubit theo cách này.

## Vì sao mỗi ma trận này đều là một phép quay

Bài 1.2 đã kiểm tra rằng $R_z(\alpha)$ quay mọi mũi tên một góc $\alpha$ quanh $z$. Đây là lý do $R_{\vec n}(\alpha)$ làm điều tương tự quanh một trục $\vec n$ bất kỳ. Đặt $N = n_x X + n_y Y + n_z Z$.

**Bình phương của $N$ bằng ma trận đơn vị.** Khai triển $N^2$. Các bình phương cho $(n_x^2 + n_y^2 + n_z^2)I = I$, còn các số hạng chéo đi theo từng cặp như $n_x n_y(XY + YX)$, và chúng triệt tiêu vì các ma trận Pauli phản giao hoán. Vậy $N^2 = I$, và các trị riêng của nó chỉ có thể là $+1$ và $-1$.

**Các vectơ riêng của nó là hai đầu của trục.** Theo Bài 1.3, các trung bình $\langle X\rangle$, $\langle Y\rangle$, $\langle Z\rangle$ là các thành phần của mũi tên, nên với mọi trạng thái, $\langle\psi|N|\psi\rangle = \vec n\cdot\vec r$. Giá trị này chỉ đạt $+1$ khi mũi tên $\vec r$ chỉ theo $\vec n$. Do đó vectơ riêng ứng với $+1$ là trạng thái $\ket{n_+}$ tại điểm $\vec n$, còn vectơ riêng ứng với $-1$ là trạng thái $\ket{n_-}$ tại điểm đối diện.

**Vậy cổng quay chính là $R_z$ đội lốt.** Trên $\ket{n_+}$, $R_{\vec n}(\alpha)$ nhân với $\cos\frac{\alpha}{2} - i\sin\frac{\alpha}{2} = e^{-i\alpha/2}$, và trên $\ket{n_-}$ nhân với $e^{i\alpha/2}$. Viết trong cơ sở $\ket{n_+}, \ket{n_-}$, ma trận của nó đúng bằng ma trận của $R_z(\alpha)$ trong cơ sở $\ket{0}, \ket{1}$. Hình học không phân biệt được cặp điểm đối nhau nào được ta gọi là hai cực, nên phép quay một góc $\alpha$ quanh $z$ trở thành phép quay một góc $\alpha$ quanh $\vec n$.

Như vậy mọi cổng quay đều là một phép quay. Chiều ngược lại là khẳng định của Bài 1.2, rằng mọi cổng đều là một phép quay:

::: result Mọi cổng một qubit đều là một phép quay
Với mọi ma trận unita 2×2 $U$, tồn tại một trục đơn vị $\vec n$, một góc $\alpha$ và một pha $\gamma$ sao cho

$$ U = e^{i\gamma}R_{\vec n}(\alpha). $$

Trên mặt cầu Bloch, $U$ quay mọi mũi tên một góc $\alpha$ quanh $\vec n$.
:::

Chứng minh chỉ là so khớp các phần tử. Rút ra một pha sao cho định thức bằng 1. Một ma trận unita 2×2 có định thức 1 luôn có dạng $\left(\begin{smallmatrix} a & -\bar b \\ b & \bar a \end{smallmatrix}\right)$ với $\abs{a}^2 + \abs{b}^2 = 1$: cột đầu là một vectơ đơn vị, cột thứ hai là một vectơ đơn vị vuông góc với cột đầu, nên chỉ còn lại một pha để chọn, và định thức cố định pha đó. Khai triển định nghĩa, $R_{\vec n}(\alpha)$ có đúng dạng này với

$$ a = \cos\frac{\alpha}{2} - i n_z\sin\frac{\alpha}{2}, \qquad b = \sin\frac{\alpha}{2}\left(n_y - i n_x\right). $$

Cho trước $a$ và $b$ bất kỳ, chọn $\alpha$ sao cho $\cos\frac{\alpha}{2}$ là phần thực của $a$. Ba số còn lại, phần ảo của $a$ và hai phần của $b$, khi đó xác định $n_x, n_y, n_z$, và điều kiện $\abs{a}^2 + \abs{b}^2 = 1$ khiến $\vec n$ là một vectơ đơn vị.

## Một trăm cổng tạo thành một phép quay

Tích của hai ma trận unita là unita, nên một chuỗi cổng nhân lại thành một ma trận unita 2×2 duy nhất, và theo kết quả ở trên, đó là một phép quay duy nhất. Định lý của Euler về cuốn sách, được chứng minh lại cho qubit.

Chứng minh cũng cho ta cách tìm phép quay đó:

1. Nhân các ma trận, cổng cuối cùng đứng bên trái: chuỗi "$A$ trước, rồi $B$" là ma trận $BA$.
2. Chia cho một pha $e^{i\gamma}$ để định thức bằng 1, và chia thêm cho $-1$ nếu cần để phần tử góc trên bên trái $a$ có phần thực không âm.
3. Đọc ra $\cos\frac{\alpha}{2} = \operatorname{Re} a$, và $\vec n\sin\frac{\alpha}{2} = \left(-\operatorname{Im} b,\ \operatorname{Re} b,\ -\operatorname{Im} a\right)$, trong đó $b$ là phần tử góc dưới bên trái.

::: example H, rồi S
Chuỗi "$H$ trước, rồi $S$" là ma trận

$$ SH = \frac{1}{\sqrt2}\begin{pmatrix} 1 & 1 \\ i & -i \end{pmatrix}, \qquad \det(SH) = \frac{-i - i}{2} = -i = e^{-i\,90°}. $$

Chia cho $e^{-i\,45°}$ để định thức bằng 1, ta còn $a = \frac{e^{i\,45°}}{\sqrt2} = \frac{1 + i}{2}$ và $b = \frac{i\,e^{i\,45°}}{\sqrt2} = \frac{-1 + i}{2}$. Khi đó $\cos\frac{\alpha}{2} = \frac12$, nên $\alpha = 120°$, và $\vec n\sin 60° = \left(-\frac12, -\frac12, -\frac12\right)$, nên $\vec n = -\frac{1}{\sqrt3}(1, 1, 1)$.

Hình vẽ xác nhận điều này. $H$ hoán đổi $x$ và $z$ và đảo ngược $y$; $S$ đưa $x$ thành $y$ và $y$ thành $-x$. Gộp lại, chúng đưa $x$ thành $z$, $z$ thành $y$, và $y$ thành $x$: ba trục đuổi nhau quanh đường chéo, mỗi lần một phần ba vòng. Ba bản sao của $SH$ không tạo ra phép quay nào cả.
:::

<figure class="wg-fig">
<div class="wg" data-widget="gates" data-preset="H S"><p class="wg-alt">Chuỗi cổng tương tác trên mặt cầu Bloch. Các nút thêm cổng X, Y, Z, H, S, S dagger, T, T dagger, hoặc một phép quay quanh x, y hay z với góc chọn bằng thanh trượt, vào một chuỗi được tác động từ trái sang phải. Mặt cầu cho thấy đường đi của một trạng thái ban đầu qua chuỗi, từng cổng một, và phép quay duy nhất làm cùng việc đó, với trục của nó vẽ bằng nét đứt. Các khung hiển thị ma trận 2 x 2 của cả chuỗi và phép quay tương đương: góc, trục và pha toàn cục nếu có. Chuỗi H rồi S được nạp sẵn khi bắt đầu; nó bằng một phép quay 120 độ quanh trục đối của đường chéo.</p></div>
<figcaption><b>Tự thử.</b> Chuỗi H rồi S đã được nạp: bấm cả hai nút <i>Chạy</i> và so sánh các đường đi. Xoá, rồi dựng X rồi Z, và để ý pha toàn cục; xoá lần nữa và dựng Z rồi X. Cuối cùng bấm <i>+20 ngẫu nhiên</i> vài lần: khung luôn chỉ ra một phép quay.</figcaption>
</figure>

Phần cứng dùng một biến thể của cách làm này. Mọi phép quay đều viết được bằng ba góc, gồm một phép quay quanh $z$, rồi một phép quay quanh $y$, rồi một phép quay khác quanh $z$, tức các **góc Euler** (Euler angles) của cơ học:

$$ U = e^{i\gamma}R_z(\beta)\,R_y(\theta)\,R_z(\delta). $$

Trình biên dịch gộp mỗi chuỗi cổng một qubit thành một ma trận, tìm ba góc của nó, và gửi cho phần cứng một lệnh duy nhất. Chẳng hạn, Qiskit của IBM viết một cổng một qubit tổng quát là $U(\theta, \phi, \lambda)$, ba góc theo đúng tinh thần này.

## Thứ tự là quan trọng

Các số có thể nhân theo bất kỳ thứ tự nào. Các phép quay thì không. Quay cuốn sách 90° quanh một trục nằm ngang chỉ ra xa bạn, rồi 90° quanh một trục thẳng đứng; đặt lại và làm hai phép quay đó theo thứ tự ngược lại. Cuốn sách nằm ở hai vị trí khác nhau. Bài tập 7 tìm ra cả hai.

Các cổng thừa hưởng điều này. $SH$ và $HS$ là hai phép quay khác nhau, còn $XZ$ và $ZX$ khác nhau một dấu. Hai cổng giao hoán khi chúng quay quanh cùng một trục: $S$, $T$, $Z$ và mọi $R_z(\alpha)$ giao hoán với nhau, vì thế các chuỗi gồm những cổng đó có thể cộng dồn theo góc. Khi viết lại một mạch, hãy kiểm tra mỗi lần đổi chỗ hai cổng.

::: pitfall "R_x(90°) quay mũi tên 45°"
Mũi tên quay đủ góc: $R_x(90°)$ đưa cực bắc đi một phần tư vòng quanh mặt cầu, tới $-y$. Chính các biên độ mới mang một nửa góc, $\cos 45°$ và $\sin 45°$.
:::

::: pitfall "Có thể tuỳ ý đổi thứ tự các cổng một qubit"
Chỉ những cổng quay quanh cùng một trục mới giao hoán. $HS$ và $SH$ là hai phép quay khác nhau; $XZ = -ZX$ khác nhau một pha, đứng riêng thì không thấy được, nhưng hiện ra ngay khi các cổng được điều khiển bởi một qubit khác.
:::

::: pitfall "T chỉ là một S nhỏ hơn, nên không thêm được gì mới"
Đứng riêng, $T$ là một phần tám vòng quay quanh $z$. Đặt cạnh $H$, nó làm được điều $S$ không làm được: nó đưa mũi tên ra khỏi sáu điểm có tên, và khi kết hợp với $H$ thì đạt được mọi phép quay với độ chính xác tuỳ ý. Bài 1.10 giải thích vì sao điều đó khiến nó trở thành cổng đắt nhất trên các máy có sửa lỗi.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Trên các bộ xử lý siêu dẫn, một phép quay quanh một trục trên xích đạo là một xung vi sóng: thời lượng và cường độ của xung quyết định góc, còn pha của xung quyết định trục. Phép quay quanh $z$ thì không cần xung nào. Vì mọi xung về sau đều được định thời theo một pha tham chiếu, dịch pha tham chiếu đó đi $\alpha$ có tác dụng y như quay qubit một góc $\alpha$ quanh $z$. David McKay và các đồng nghiệp ở IBM mô tả các "cổng Z ảo" (virtual Z gates) này năm 2017; chúng không tốn thời gian và hầu như không thêm lỗi, nên các trình biên dịch viết lại mạch để dồn càng nhiều việc càng tốt vào các phép quay quanh $z$.

Dạng góc Euler ở trên là thứ làm cho điều này khả thi. Mọi cổng một qubit trở thành một phép quay ảo quanh $z$, một xung vật lý cố định, một phép quay ảo khác, và cứ thế, nên phần cứng chỉ cần hiệu chuẩn thật tốt một vài xung. Các máy ion bẫy làm tương tự với xung laser, mà pha của xung cũng quyết định trục quay.
:::

## Tóm tắt

- Các cổng Pauli $X$, $Y$, $Z$ là các nửa vòng quay quanh ba trục: lật bit, lật cả hai, lật pha. Bình phương của chúng bằng $I$, chúng nhân với nhau theo $XY = iZ$, $YZ = iX$, $ZX = iY$, và phản giao hoán.
- $H = \frac{X + Z}{\sqrt2}$ hoán đổi trục $x$ và trục $z$, nên $HZH = X$. $S$ và $T$ quay 90° và 45° quanh $z$, với $T^2 = S$ và $S^2 = Z$.
- $R_{\vec n}(\alpha) = \cos\frac{\alpha}{2}I - i\sin\frac{\alpha}{2}(n_xX + n_yY + n_zZ)$ quay mọi mũi tên một góc $\alpha$ quanh $\vec n$, vì các vectơ riêng của nó là các trạng thái ở hai đầu của $\vec n$.
- Mọi cổng một qubit đều có dạng $e^{i\gamma}R_{\vec n}(\alpha)$ với một trục, một góc và một pha toàn cục nào đó. Một chuỗi cổng nhân lại thành một cổng, nên nó là một phép quay.
- Phép quay duy nhất đó có thể đọc ra từ ma trận, hoặc viết bằng các góc Euler, $R_z R_y R_z$. Trình biên dịch gộp các chuỗi cổng một qubit theo cách này, và phần cứng thực hiện phép quay quanh $z$ bằng phần mềm.
- Các cổng chỉ giao hoán khi chúng quay quanh cùng một trục.

## Bài tập

::: exercise 1 · Khởi động
Nhân các ma trận để tìm $XZ$ và $ZX$. Chứng minh rằng $XZ = -ZX$ và $Y = iXZ$.

::: solution
$XZ = \left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right)\left(\begin{smallmatrix}1&0\\0&-1\end{smallmatrix}\right) = \left(\begin{smallmatrix}0&-1\\1&0\end{smallmatrix}\right)$ và $ZX = \left(\begin{smallmatrix}1&0\\0&-1\end{smallmatrix}\right)\left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right) = \left(\begin{smallmatrix}0&1\\-1&0\end{smallmatrix}\right)$, nên $XZ = -ZX$. Khi đó $iXZ = \left(\begin{smallmatrix}0&-i\\i&0\end{smallmatrix}\right) = Y$.
:::
:::

::: exercise 2 · Khởi động
Kiểm tra $HZH = X$ bằng cách nhân ma trận. Sau đó dùng hình ảnh H hoán đổi trục $x$ và trục $z$ để dự đoán $HYH$.

::: solution
$ZH = \frac{1}{\sqrt2}\left(\begin{smallmatrix}1&1\\-1&1\end{smallmatrix}\right)$, và $H(ZH) = \frac12\left(\begin{smallmatrix}1-1 & 1+1\\ 1+1 & 1-1\end{smallmatrix}\right) = \left(\begin{smallmatrix}0&1\\1&0\end{smallmatrix}\right) = X$. H là nửa vòng quay quanh một trục vuông góc với $y$, nên nó đảo ngược trục $y$. Một nửa vòng quay quanh $y$ nhìn qua H trở thành nửa vòng quay quanh $-y$, tức $-Y$: $HYH = -Y$.
:::
:::

::: exercise 3 · Cốt lõi
Chứng minh rằng $T^2 = S$, $T^4 = Z$ và $T^8 = I$. Có chuỗi nào chỉ gồm các cổng $T$ tạo ra được $H$ không? Vì sao?

::: solution
$T^k = \left(\begin{smallmatrix}1&0\\0&e^{ik\pi/4}\end{smallmatrix}\right)$, bằng $S$ khi $k = 2$, bằng $Z$ khi $k = 4$ và bằng $I$ khi $k = 8$. Mọi luỹ thừa của $T$ đều là phép quay quanh $z$, và phép quay quanh $z$ không bao giờ di chuyển hai cực. H đưa cực bắc tới $\ket{+}$ trên xích đạo, nên không chuỗi cổng $T$ nào tạo ra được nó.
:::
:::

::: exercise 4 · Cốt lõi
Chứng minh rằng $H = i\,R_y(90°)R_z(180°)$, tức là: trước hết nửa vòng quay quanh $z$, rồi một phần tư vòng quay quanh $y$, nhân với một pha. Kiểm tra trên mặt cầu bằng cách theo dõi trục $x$ và trục $z$.

::: solution
$R_z(180°) = \left(\begin{smallmatrix}-i&0\\0&i\end{smallmatrix}\right)$ và $R_y(90°) = \frac{1}{\sqrt2}\left(\begin{smallmatrix}1&-1\\1&1\end{smallmatrix}\right)$. Tích của chúng là $\frac{1}{\sqrt2}\left(\begin{smallmatrix}-i&-i\\-i&i\end{smallmatrix}\right) = -iH$, nên $i\,R_y(90°)R_z(180°) = H$. Trên mặt cầu: nửa vòng quay quanh $z$ đưa $x$ thành $-x$ và giữ nguyên $z$; một phần tư vòng quay quanh $y$ đưa $-x$ thành $z$ và $z$ thành $x$. Gộp lại, $x$ thành $z$ và $z$ thành $x$, đúng như việc H làm.
:::
:::

::: exercise 5 · Cốt lõi
Theo dõi ba trục qua chuỗi "$S$ trước, rồi $H$" (ma trận $HS$) để tìm phép quay duy nhất của nó. So sánh với ví dụ "$H$ trước, rồi $S$". Kiểm tra cả hai trong hình tương tác.

::: solution
$S$ đưa $x \to y$, $y \to -x$, $z \to z$. Sau đó $H$ đưa $x \to z$, $y \to -y$, $z \to x$. Gộp lại: $x \to y \to -y$, $y \to -x \to -z$, $z \to z \to x$. Vậy $x \to -y$, $y \to -z$, $z \to x$. Vectơ $(1, -1, 1)$ được giữ nguyên: $x - y + z \to -y + z + x$. Các trục $x$, $-y$, $z$ tạo những góc bằng nhau với nó và được đưa vòng quanh theo chu trình, nên cổng là một phần ba vòng quay, 120°, quanh trục $\pm\frac{1}{\sqrt3}(1, -1, 1)$; hình tương tác cho biết dấu nào. "$H$ trước, rồi $S$" là 120° quanh $-\frac{1}{\sqrt3}(1, 1, 1)$: cùng góc, khác trục.
:::
:::

::: exercise 6 · Thử thách
Với một vectơ đơn vị $\vec n$, đặt $N = n_xX + n_yY + n_zZ$. Chứng minh rằng $N^2 = I$. Dùng điều đó để chứng minh $R_{\vec n}(\alpha)R_{\vec n}(\beta) = R_{\vec n}(\alpha + \beta)$: hai phép quay quanh cùng một trục thì cộng góc.

::: solution
$N^2 = \sum_{j} n_j^2\sigma_j^2 + \sum_{j < k} n_jn_k\left(\sigma_j\sigma_k + \sigma_k\sigma_j\right) = (n_x^2 + n_y^2 + n_z^2)I + 0 = I$, trong đó $\sigma_j$ chạy qua $X, Y, Z$. Viết $c_\alpha = \cos\frac{\alpha}{2}$ và $s_\alpha = \sin\frac{\alpha}{2}$. Khi đó

$$ (c_\alpha I - is_\alpha N)(c_\beta I - is_\beta N) = (c_\alpha c_\beta - s_\alpha s_\beta)I - i(s_\alpha c_\beta + c_\alpha s_\beta)N, $$

nhờ $N^2 = I$. Công thức cộng góc biến biểu thức này thành $\cos\frac{\alpha+\beta}{2}I - i\sin\frac{\alpha+\beta}{2}N = R_{\vec n}(\alpha + \beta)$.
:::
:::

::: exercise 7 · Thử thách
Quay mặt cầu 90° quanh $x$, rồi 90° quanh $y$. Tìm vị trí cuối của các trục $x$, $y$, $z$, và từ đó suy ra trục và góc duy nhất. Sau đó làm hai phép quay theo thứ tự ngược lại. Kiểm tra cả hai với $R_x(90°)$ và $R_y(90°)$ trong hình tương tác.

::: solution
Phép quay 90° quanh $x$ đưa $y \to z$ và $z \to -y$; 90° quanh $y$ đưa $z \to x$ và $x \to -z$. Theo thứ tự $x$ rồi $y$: $x \to x \to -z$, $y \to z \to x$, $z \to -y \to -y$. Vectơ $(1, 1, -1)$ được giữ nguyên, và ba trục $x$, $y$, $-z$ được đưa vòng quanh nó theo chu trình, nên kết quả là phép quay 120° quanh $\frac{1}{\sqrt3}(1, 1, -1)$. Theo thứ tự $y$ rồi $x$: $x \to -z \to y$, $y \to y \to z$, $z \to x \to x$. Giờ $x \to y \to z \to x$: phép quay 120° quanh $\frac{1}{\sqrt3}(1, 1, 1)$. Cùng hai phép quay, khác thứ tự, khác kết quả.
:::
:::
