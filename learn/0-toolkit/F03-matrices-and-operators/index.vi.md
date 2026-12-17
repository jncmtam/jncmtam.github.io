---
title: "Ma trận, toán tử unita và toán tử Hermite"
dek: "Xoay một cuốn sách hai lần một phần tư vòng, rồi làm lại theo thứ tự ngược, và nó sẽ quay về một hướng khác. Các cổng lượng tử cũng như vậy vì chúng là ma trận, và Heisenberg đã gặp cùng điều bất ngờ đó năm 1925. Bài này là tài liệu tra cứu về các ma trận của tính toán lượng tử: chúng tác động và kết hợp ra sao, các ma trận unita thực hiện phép tính, các ma trận Hermite mô tả thứ bạn đo, và các trị riêng nối hai loại đó với nhau."
keywords: ["ma trận", "phép nhân ma trận", "giao hoán tử", "phản giao hoán", "liên hợp Hermite", "chuyển vị liên hợp", "unita", "Hermite", "đại lượng quan sát", "trị riêng", "vectơ riêng", "chéo hoá", "định lý phổ", "hàm mũ ma trận", "cổng quay", "ma trận Pauli", "vết", "định thức", "phép chiếu", "căn bậc hai của NOT", "Heisenberg", "Z ảo"]
before: "Bài 0.2: ket, bra, tích trong và tích ngoài. Bài 0.1 cho số phức."
objectives:
  - Đọc một ma trận như danh sách nơi nó đưa mỗi vectơ cơ sở tới, và tác động nó lên một trạng thái
  - Nhân các ma trận theo đúng thứ tự của một mạch, và tìm nghịch đảo của một mạch
  - Kiểm tra một ma trận có unita hay Hermite không, và giải thích vì sao cổng phải unita còn đại lượng quan sát phải Hermite
  - Tìm trị riêng và vectơ riêng của một ma trận $2 \times 2$, viết ma trận trong cơ sở riêng của nó, và tính các hàm như $e^{-i\theta X/2}$
  - Dùng các ma trận Pauli, giao hoán tử, vết và giá trị kỳ vọng $\langle\psi|A|\psi\rangle$
reading:
  - ref: nielsen-chuang
    where: "Mục 2.1.2 tới 2.1.9, Linear operators tới commutators; Mục 4.2, Single qubit operations"
    why: "Mọi định nghĩa trong bài này ở dạng gọn, tiếp theo là các toán tử quay và cách phân tích cổng một qubit."
  - ref: axler-ladr
    where: "Chương 5, Eigenvalues; Chương 7, Operators on inner product spaces"
    why: "Chứng minh định lý phổ và các sự thật về toán tử tự liên hợp (Hermite) và toán tử unita dùng ở đây."
  - ref: 3b1b-linear
    where: "Các chương 3, 4 và 14, Linear transformations, Matrix multiplication as composition, Eigenvectors and eigenvalues"
    why: "Hoạt hình về việc một ma trận làm gì với mặt phẳng, hình ảnh đứng sau công cụ biến đổi trong bài này."
  - ref: mit-1806
    where: "Các bài giảng 21 tới 25, Eigenvalues, diagonalisation, symmetric matrices"
    why: "Khoá học MIT có ghi hình của Gilbert Strang, bài nhập môn đại số tuyến tính được xem nhiều nhất. Ma trận phức và ma trận Hermite xuất hiện ở bài giảng 26."
  - ref: feynman-iii-8
    where: "Chương 8, The Hamiltonian Matrix"
    why: "Cách năng lượng của một hệ vật lý trở thành một ma trận Hermite sinh ra sự tiến hoá theo thời gian của nó, tính cụ thể với các ví dụ hai trạng thái."
  - ref: born-jordan-1925
    where: "Bài báo"
    why: "Bài báo viết lại các mảng số của Heisenberg thành ma trận và phát biểu hệ thức giao hoán cho vị trí và động lượng."
quiz:
  - q: "Một mạch tác động H, rồi S, lên một qubit. Ma trận nào tác động lên trạng thái?"
    options: ["$HS$", "$SH$", "$H + S$", "$(HS)^\\dagger$"]
    answer: 1
    why: "Cổng đầu tiên tác động trước, nên nó đứng cạnh ket: $S(H\\ket{\\psi}) = SH\\ket{\\psi}$. Mạch đọc từ trái sang phải còn tích ma trận đọc từ phải sang trái."
  - q: "Cổng nào dưới đây unita nhưng không Hermite?"
    options: ["$X$", "$H$", "$S$", "$Z$"]
    answer: 2
    why: "$S = \\mathrm{diag}(1, i)$ có $S^\\dagger = \\mathrm{diag}(1, -i) \\ne S$, nên nó không Hermite, trong khi $S^\\dagger S = I$. Các ma trận Pauli và H vừa Hermite vừa unita, vì mỗi cái là nghịch đảo của chính nó."
  - q: "Giá trị kỳ vọng $\\langle +|Z|+\\rangle$ bằng bao nhiêu?"
    options: ["1", "$\\frac12$", "0", "$-1$"]
    answer: 2
    why: "$Z\\ket{+} = \\ket{-}$ và $\\langle +|-\\rangle = 0$. Đo Z trên $\\ket{+}$ cho +1 và −1 với tần suất như nhau, nên trung bình bằng 0, chính là độ cao của $\\ket{+}$ trên mặt cầu Bloch."
  - q: "Trị riêng của một ma trận unita nằm ở đâu?"
    options: ["Trên đường tròn đơn vị", "Trên trục thực", "Chỉ ở 0 và 1", "Bất kỳ đâu trên mặt phẳng phức"]
    answer: 0
    why: "Nếu $U\\ket{v} = \\lambda\\ket{v}$ thì $\\|U\\ket{v}\\| = |\\lambda|\\,\\|v\\|$, và một ma trận unita bảo toàn độ dài, nên $|\\lambda| = 1$. Ước lượng pha, Bài 2.4, đọc ra góc của một trị riêng như vậy."
  - q: "$XZ$ và $ZX$ liên hệ với nhau thế nào?"
    options: ["Chúng bằng nhau", "$XZ = (ZX)^{-1}$ chỉ sai khác một thừa số $i$", "$XZ = -ZX$", "$XZ = ZX + I$"]
    answer: 2
    why: "$XZ = \\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}$ và $ZX = \\begin{pmatrix}0&1\\\\-1&0\\end{pmatrix}$: chúng phản giao hoán. Trên một qubit, khác biệt là một dấu toàn cục, nhưng trong sửa lỗi, dấu đó là cách lỗi được phát hiện."
---

Cầm một cuốn sách đang gấp nằm ngang trước mặt, bìa ở trên. Xoay nó một phần tư vòng quanh trục thẳng đứng, rồi một phần tư vòng quanh trục chỉ thẳng về phía trước mặt bạn, và để ý gáy sách nằm ở đâu. Bắt đầu lại và làm hai lần xoay đó theo thứ tự ngược lại. Gáy sách nằm ở chỗ khác. Các phép xoay trong không gian ba chiều không giao hoán: thứ tự là quan trọng.
{: .lead-in }

Mùa hè năm 1925, Werner Heisenberg, khi đó 23 tuổi, viết một bài báo trong đó vị trí và động lượng của electron không còn là những con số đơn lẻ. Chúng là các mảng số với một quy tắc nhân, và theo quy tắc đó, vị trí nhân động lượng khác với động lượng nhân vị trí. Max Born nhận ra các mảng đó là ma trận. Trước khi năm đó kết thúc, Born và Pascual Jordan đã viết lại lý thuyết ở dạng ma trận, với quy tắc $qp - pq = i\hbar$ cho vị trí $q$ và động lượng $p$.

Các cổng lượng tử cũng là ma trận, và [Bài 1.2](/learn/the-bloch-sphere/) đã cho thấy mọi cổng một qubit đều xoay mặt cầu Bloch. Cuốn sách là một mô hình hợp lý: các cổng $H$ và $S$ là hai phép xoay quanh hai trục khác nhau, và $H$ rồi $S$ để qubit ở chỗ khác với $S$ rồi $H$. Bài này tập hợp những gì bạn cần biết về ma trận để đọc và lập luận về bất kỳ mạch lượng tử nào.

## Ma trận là danh sách nơi mỗi vectơ cơ sở đi tới

Một cổng đưa một trạng thái tới một trạng thái, và cơ học lượng tử nói nó làm điều đó một cách **tuyến tính** (linear): nếu một cổng đưa $\ket{u}$ tới $\ket{u'}$ và $\ket{v}$ tới $\ket{v'}$, nó đưa $a\ket{u} + b\ket{v}$ tới $a\ket{u'} + b\ket{v'}$. Cổng tác động lên từng phần của chồng chập một cách riêng rẽ, và các kết quả được cộng lại với cùng các biên độ. Đây là nguyên lý chồng chập, và đó là lý do một cổng được mô tả đầy đủ bởi việc nó làm gì với các vectơ cơ sở.

::: definition Ma trận của một ánh xạ tuyến tính
Ma trận $A$ của một ánh xạ tuyến tính có cột thứ $j$ là ảnh của vectơ cơ sở $\ket{j}$. Tác động $A$ lên một vectơ nghĩa là lấy tổ hợp các cột với trọng số là các thành phần của vectơ:

$$ A\begin{pmatrix}\alpha\\ \beta\end{pmatrix} = \alpha\,(\text{cột } 0) + \beta\,(\text{cột } 1), \qquad \begin{pmatrix}a & b\\ c & d\end{pmatrix}\begin{pmatrix}\alpha\\ \beta\end{pmatrix} = \begin{pmatrix}a\alpha + b\beta\\ c\alpha + d\beta\end{pmatrix}. $$
:::

Hãy đọc cổng NOT theo cách này. $X$ đưa $\ket{0}$ tới $\ket{1}$ và $\ket{1}$ tới $\ket{0}$, nên các cột của nó là $\ket{1}$ và $\ket{0}$:

$$ X = \begin{pmatrix}0 & 1\\ 1 & 0\end{pmatrix}, \qquad X\left(\alpha\ket{0} + \beta\ket{1}\right) = \beta\ket{0} + \alpha\ket{1}. $$

Cổng Hadamard đưa $\ket{0}$ tới $\ket{+}$ và $\ket{1}$ tới $\ket{-}$, nên các cột của nó là hai trạng thái đó:

$$ H = \frac{1}{\sqrt2}\begin{pmatrix}1 & 1\\ 1 & -1\end{pmatrix}. $$

Trong ký hiệu Dirac, phần tử ở hàng $i$ và cột $j$ là **phần tử ma trận** (matrix element) $A_{ij} = \langle i|A|j\rangle$, biên độ để $A$ đưa $\ket{j}$ thành $\ket{i}$. Cả ma trận là một tổng các tích ngoài từ [Bài 0.2](/learn/vectors-and-dirac-notation/):

$$ A = \sum_{i,j} A_{ij}\ket{i}\bra{j}, \qquad X = \ket{0}\bra{1} + \ket{1}\bra{0}, \qquad Z = \ket{0}\bra{0} - \ket{1}\bra{1}, \qquad H = \ket{+}\bra{0} + \ket{-}\bra{1}. $$

Dạng cuối nói bằng lời mỗi cổng làm gì: $H$ đưa $\ket{0}$ tới $\ket{+}$ và $\ket{1}$ tới $\ket{-}$.

<figure class="wg-fig">
<div class="wg" data-widget="transform-2d"><p class="wg-alt">Hình ảnh tương tác của một ma trận thực 2 nhân 2 tác động lên mặt phẳng. Đường tròn đơn vị và hai mũi tên cơ sở được vẽ trước và sau khi ma trận tác động, và các đường thẳng đánh dấu những hướng mà ma trận chỉ kéo giãn, tức các vectơ riêng của nó, cùng các trị riêng. Các nút cài sẵn chọn X, Z, H, một phép quay, một phép kéo giãn dọc đường chéo và một phép trượt; các thanh trượt chỉnh bốn phần tử. Các ô hiển thị cho biết ma trận có unita không (đường tròn vẫn là đường tròn) và có Hermite không (đối xứng), cùng vết và định thức của nó.</p></div>
<figcaption><b>Tự thử.</b> Chọn X, rồi Z, rồi H: đường tròn vẫn là đường tròn và mỗi ma trận có hai đường vectơ riêng, với trị riêng +1 và −1. Chọn phép quay và kéo góc của nó: đường tròn đứng yên nhưng mọi vectơ riêng thực đều biến mất. Sau đó chọn phép kéo giãn và phép trượt. Những lựa chọn nào giữ đường tròn là đường tròn, và những lựa chọn nào giữ các đường vectơ riêng vuông góc với nhau?</figcaption>
</figure>

Công cụ cho thấy các ma trận thực tác động lên vectơ thực, thứ bạn có thể vẽ ra. Ma trận phức tác động theo cùng cách lên vectơ phức; chỉ là chúng không vẽ được trên một mặt phẳng.

## Tích ma trận áp dụng các cổng, từ phải sang trái

Áp dụng $B$ rồi $A$ cho $A(B\ket{\psi})$. Ma trận duy nhất làm cả hai việc là tích $AB$, với các phần tử

$$ (AB)_{ik} = \sum_j A_{ij}B_{jk}: \qquad \begin{pmatrix}a & b\\ c & d\end{pmatrix}\begin{pmatrix}e & f\\ g & h\end{pmatrix} = \begin{pmatrix}ae + bg & af + bh\\ ce + dg & cf + dh\end{pmatrix}. $$

Mỗi phần tử là một tổng trên trạng thái cơ sở trung gian $j$ của "biên độ để đi từ $k$ tới $j$, nhân với biên độ để đi từ $j$ tới $i$". Phép nhân ma trận lại chính là quy tắc về biên độ từ [Bài 1.1](/learn/the-qubit/): nhân dọc theo mỗi con đường và cộng qua các con đường.

::: result Thứ tự của một mạch
Một mạch áp dụng $U_1$, rồi $U_2$, rồi $U_3$ thực hiện ma trận $U_3U_2U_1$. Mạch được vẽ từ trái sang phải; tích được viết từ phải sang trái, với cổng đầu tiên đứng cạnh ket.
:::

Chẳng hạn, mạch $H$, rồi $Z$, rồi $H$ là ma trận $HZH$, và nhân ra cho thấy $HZH = X$. Tương tự $HXH = Z$. Cổng Hadamard hoán đổi vai trò của $X$ và $Z$, và đó là lý do nó biến một phép đo theo cơ sở này thành một phép đo theo cơ sở kia.

Thứ tự quan trọng vì tích ma trận nói chung không giao hoán. **Giao hoán tử** (commutator) $[A, B] = AB - BA$ đo mức độ không giao hoán; khi nó bằng không, hai ma trận **giao hoán** với nhau. **Phản giao hoán tử** (anticommutator) là $\{A, B\} = AB + BA$. Hai ví dụ:

- $HS\ket{0} = H\ket{0} = \ket{+}$, trong khi $SH\ket{0} = S\ket{+} = \ket{+i}$. Đây là hai trạng thái khác nhau, cách nhau một phần tư vòng quanh xích đạo của mặt cầu Bloch: lại là cuốn sách.
- $XZ = \begin{pmatrix}0&-1\\1&0\end{pmatrix}$ và $ZX = \begin{pmatrix}0&1\\-1&0\end{pmatrix}$, nên $XZ = -ZX$. Hai ma trận **phản giao hoán** (anticommute). Trên một qubit đơn lẻ, khác biệt là một dấu toàn cục, thứ không phép đo nào thấy được. Khi cùng các cổng đó được điều khiển bởi một qubit khác, hoặc tác động lên dữ liệu đã mã hoá, dấu đó trở thành một pha tương đối và quyết định kết quả. Các mã sửa lỗi phát hiện lỗi thông qua chính dấu này, ở Bài 4.4.

## Ma trận đơn vị, nghịch đảo và liên hợp Hermite

**Ma trận đơn vị** (identity) $I$ giữ nguyên mọi vectơ. **Nghịch đảo** (inverse) $A^{-1}$, khi tồn tại, hoàn tác $A$: $A^{-1}A = AA^{-1} = I$.

::: definition Liên hợp Hermite
**Liên hợp Hermite** (adjoint, còn gọi là "dagger") của $A$ là chuyển vị liên hợp của nó:

$$ A^\dagger = \left(A^*\right)^T, \qquad \left(A^\dagger\right)_{ij} = A_{ji}^*, \qquad \begin{pmatrix}a & b\\ c & d\end{pmatrix}^\dagger = \begin{pmatrix}a^* & c^*\\ b^* & d^*\end{pmatrix}. $$
:::

Một bra là liên hợp Hermite của ket tương ứng, $\bra{\psi} = \ket{\psi}^\dagger$, và cùng các quy tắc áp dụng cho cả hai:

$$ (AB)^\dagger = B^\dagger A^\dagger, \qquad \left(A\ket{\psi}\right)^\dagger = \bra{\psi}A^\dagger, \qquad \langle\phi|A|\psi\rangle^* = \langle\psi|A^\dagger|\phi\rangle, \qquad \left(\ket{a}\bra{b}\right)^\dagger = \ket{b}\bra{a}. $$

Quy tắc đầu tiên đảo ngược thứ tự, giống như cởi tất và giày: thứ mang vào sau cùng được cởi ra trước.

## Ma trận unita giữ nguyên độ dài, và mọi cổng đều là một ma trận unita

Một trạng thái phải vẫn chuẩn hoá sau một cổng, dù trạng thái đi vào là gì: xác suất các kết quả vẫn phải cộng lại bằng 1. Vì vậy một cổng phải bảo toàn độ dài của mọi vectơ. Một ma trận bảo toàn mọi độ dài thì cũng bảo toàn mọi tích trong, vì tích trong có thể dựng lại từ độ dài của các tổng, và điều kiện đó có một dạng gọn.

::: definition Ma trận unita
Một ma trận vuông $U$ là **unita** (unitary) nếu

$$ U^\dagger U = I, $$

nghĩa là $U^{-1} = U^\dagger$. Các phát biểu sau nói cùng một điều bằng lời khác:

- $U$ bảo toàn tích trong: $\langle U\phi|U\psi\rangle = \langle\phi|U^\dagger U|\psi\rangle = \langle\phi|\psi\rangle$;
- $U$ bảo toàn độ dài của mọi vectơ;
- các cột của $U$ tạo thành một cơ sở trực chuẩn, và các hàng cũng vậy.
:::

Mọi cổng lượng tử đều unita, và mọi ma trận unita đều có thể là một cổng. Ba hệ quả xuyên suốt khoá học.

- **Mọi cổng đều hoàn tác được.** Áp dụng $U^\dagger$. Một mạch $U_3U_2U_1$ được hoàn tác bởi $U_1^\dagger U_2^\dagger U_3^\dagger$: chạy ngược lại với mỗi cổng thay bằng liên hợp Hermite của nó. Tính khả nghịch là chủ đề của Bài 0.6.
- **Tích các ma trận unita là unita**, nên cả một mạch là một ma trận unita lớn.
- **Các trạng thái vuông góc vẫn vuông góc.** Những trạng thái mà một phép đo phân biệt được trước cổng vẫn phân biệt được sau cổng. Một cổng không thể gộp hai trạng thái phân biệt được thành một, và đó là gốc rễ của định lý không sao chép, Bài 1.7.

Để kiểm tra một ma trận, hãy xét các cột của nó. Với $H$, các cột $\frac{1}{\sqrt2}(1, 1)$ và $\frac{1}{\sqrt2}(1, -1)$ mỗi cột có độ dài 1 và tích trong của chúng là $\frac12(1 - 1) = 0$, nên $H$ là unita. Với $S = \begin{pmatrix}1&0\\0&i\end{pmatrix}$, $S^\dagger = \begin{pmatrix}1&0\\0&-i\end{pmatrix}$ và $S^\dagger S = I$. Nhân một ma trận unita với một pha toàn cục $e^{i\gamma}$ cho một ma trận unita khác tác động y hệt lên mọi trạng thái vật lý, nên các cổng thường được nêu "sai khác một pha toàn cục".

::: example Một ma trận không phải cổng
Phép trượt $A = \begin{pmatrix}1&1\\0&1\end{pmatrix}$ đưa $\ket{1}$ tới $\ket{0} + \ket{1}$, có độ dài $\sqrt2$. Nếu nó là một cổng, một qubit được chuẩn bị ở $\ket{1}$ sau đó sẽ cho các kết quả với tổng xác suất bằng 2. Các cột $(1, 0)$ và $(1, 1)$ của nó không vuông góc, và đó là phép thử nhanh. Trong công cụ, phép trượt biến đường tròn thành một elip nghiêng.
:::

## Vectơ riêng: những hướng mà ma trận chỉ kéo giãn

Phần lớn các vectơ bị một ma trận làm quay. Một số ít chỉ bị kéo giãn, hoặc lật, hoặc nhân với một pha.

::: definition Vectơ riêng và trị riêng
Một vectơ khác không $\ket{v}$ là một **vectơ riêng** (eigenvector) của $A$ với **trị riêng** (eigenvalue) $\lambda$ nếu

$$ A\ket{v} = \lambda\ket{v}. $$
:::

Với một qubit, vectơ riêng của một cổng là một trạng thái mà cổng giữ nguyên về mặt vật lý, chỉ nhân nó với số $\lambda$. Trên mặt cầu Bloch, các vectơ riêng của một phép xoay là hai điểm nằm trên trục của nó. Một số vectơ riêng cần biết:

| Ma trận | Trị riêng $+1$ | Trị riêng $-1$ |
|---|---|---|
| $Z$ | $\ket{0}$ | $\ket{1}$ |
| $X$ | $\ket{+}$ | $\ket{-}$ |
| $Y$ | $\ket{+i}$ | $\ket{-i}$ |
| $H$ | $\cos\frac{\pi}{8}\ket{0} + \sin\frac{\pi}{8}\ket{1}$ | $-\sin\frac{\pi}{8}\ket{0} + \cos\frac{\pi}{8}\ket{1}$ |

Để tìm trị riêng, hãy hỏi khi nào $(A - \lambda I)\ket{v} = 0$ có nghiệm khác không: khi $A - \lambda I$ ép một hướng nào đó về không, điều xảy ra đúng khi định thức của nó bằng không. Với ma trận $2 \times 2$, đây là một phương trình bậc hai.

::: result Trị riêng của ma trận 2 × 2
$$ \det(A - \lambda I) = \lambda^2 - (\operatorname{tr}A)\,\lambda + \det A = 0, $$

trong đó $\operatorname{tr}A = a + d$ và $\det A = ad - bc$ với $A = \begin{pmatrix}a&b\\c&d\end{pmatrix}$. Hai nghiệm cộng lại bằng vết và nhân lại bằng định thức. Với mỗi nghiệm, giải $(A - \lambda I)\ket{v} = 0$ để tìm $\ket{v}$.
:::

::: example Một ví dụ có lời giải
$A = \begin{pmatrix}2&1\\1&2\end{pmatrix}$ có vết 4 và định thức 3, nên $\lambda^2 - 4\lambda + 3 = 0$ và $\lambda = 3$ hoặc 1. Với $\lambda = 3$, $(A - 3I)\ket{v} = 0$ cho $-v_1 + v_2 = 0$, nên $\ket{v} \propto \ket{+}$. Với $\lambda = 1$ nó cho $v_1 + v_2 = 0$, nên $\ket{v} \propto \ket{-}$. Trong công cụ, đây là lựa chọn "kéo giãn": nó nhân ba hướng đường chéo và giữ nguyên hướng kia.
:::

Với một ma trận unita, mọi trị riêng đều có độ lớn 1, vì $\|U\ket{v}\| = |\lambda|\,\|v\|$ phải bằng $\|v\|$. Vậy trị riêng của ma trận unita là các pha, $\lambda = e^{i\phi}$. Tìm pha đó là nhiệm vụ của ước lượng pha, Bài 2.4, và thuật toán Shor, Bài 2.5, là ước lượng pha áp dụng cho ma trận unita "nhân với $a$ modulo $N$".

## Ma trận Hermite mô tả thứ bạn đo

::: definition Ma trận Hermite
Một ma trận vuông $A$ là **Hermite** (Hermitian, hay tự liên hợp) nếu $A^\dagger = A$: các phần tử trên đường chéo là số thực, và mỗi phần tử dưới đường chéo là liên hợp của phần tử đối xứng với nó ở phía trên.
:::

Ma trận Hermite có hai tính chất khiến chúng là cách mô tả đúng cho các đại lượng đo được.

- **Trị riêng của chúng là số thực.** Nếu $A\ket{v} = \lambda\ket{v}$, thì $\langle v|A|v\rangle = \lambda\langle v|v\rangle$. Nhưng $\langle v|A|v\rangle^* = \langle v|A^\dagger|v\rangle = \langle v|A|v\rangle$, nên nó là số thực, và $\lambda$ cũng vậy.
- **Các vectơ riêng với trị riêng khác nhau thì vuông góc.** Vậy một ma trận Hermite đi kèm một cơ sở trực chuẩn gồm các vectơ riêng, và đó là một phép đo.

::: definition Đại lượng quan sát
Một **đại lượng quan sát** (observable) là một ma trận Hermite $A = \sum_i \lambda_i\ket{e_i}\bra{e_i}$. Đo nó nghĩa là đo theo cơ sở riêng của nó; kết quả $i$, xảy ra với xác suất $|\langle e_i|\psi\rangle|^2$, được báo cáo là giá trị $\lambda_i$. Giá trị trung bình qua nhiều lần chạy là **giá trị kỳ vọng** (expectation value)

$$ \langle A\rangle = \langle\psi|A|\psi\rangle = \sum_i \lambda_i\,|\langle e_i|\psi\rangle|^2. $$
:::

Các ma trận Pauli là các đại lượng quan sát của một qubit. Đo $Z$ là phép đo chuẩn với kết quả được báo cáo là $+1$ cho 0 và $-1$ cho 1, và

$$ \langle Z\rangle = P(0) - P(1) = z, \qquad \langle X\rangle = x, \qquad \langle Y\rangle = y, $$

ba toạ độ của vectơ Bloch trong [Bài 1.2](/learn/the-bloch-sphere/). Với $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$, $\langle X\rangle = 2\,\mathrm{Re}(\alpha^*\beta)$ và $\langle Y\rangle = 2\,\mathrm{Im}(\alpha^*\beta)$. Năng lượng của một hệ là một đại lượng quan sát gọi là **Hamiltonian** của nó, và Bài 0.5 cho thấy giá trị kỳ vọng được ước lượng từ một số hữu hạn lần chạy ra sao.

Một số ma trận vừa unita vừa Hermite: $X$, $Y$, $Z$ và $H$. Bình phương mỗi ma trận này bằng ma trận đơn vị, nên nó là nghịch đảo của chính nó, và trị riêng của nó chỉ có thể là $+1$ và $-1$. Những ma trận khác chỉ có một tính chất. $S$ và $T$ unita và không Hermite. Một Hamiltonian điển hình thì Hermite và không unita.

## Định lý phổ: mọi đại lượng quan sát đều chéo ở đâu đó

::: result Định lý phổ
Nếu $A$ là Hermite, hoặc unita, hoặc tổng quát hơn là **chuẩn tắc** (normal, $AA^\dagger = A^\dagger A$), nó có một cơ sở trực chuẩn gồm các vectơ riêng $\ket{e_i}$, và

$$ A = \sum_i \lambda_i\,\ket{e_i}\bra{e_i}. $$

Tương đương, $A = VDV^\dagger$, trong đó $D$ là ma trận chéo chứa các trị riêng và các cột của ma trận unita $V$ là các vectơ riêng.
:::

Trong cơ sở riêng của nó, một ma trận như vậy chỉ nhân mỗi thành phần với một số. Điều đó khiến việc áp dụng một hàm bất kỳ lên nó trở nên dễ dàng:

$$ f(A) = \sum_i f(\lambda_i)\,\ket{e_i}\bra{e_i}. $$

::: example Căn bậc hai của NOT
$X = \ket{+}\bra{+} - \ket{-}\bra{-}$. Lấy căn bậc hai của các trị riêng, chọn $\sqrt{-1} = i$:

$$ \sqrt{X} = \ket{+}\bra{+} + i\,\ket{-}\bra{-} = \frac12\begin{pmatrix}1 + i & 1 - i\\ 1 - i & 1 + i\end{pmatrix}. $$

Áp dụng nó hai lần cho $X$. Không cổng cổ điển nào trên một bit làm được điều này: không có phép toán nào trên một bit mà làm hai lần thì lật bit đó. Các mạch ngẫu nhiên trong thí nghiệm năm 2019 của Google dùng $\sqrt{X}$, cùng hai cổng tương tự, làm các bước một qubit.
:::

## Hàm mũ biến ma trận Hermite thành cổng

Hàm quan trọng nhất là hàm mũ. Nếu $H$ là Hermite với các trị riêng thực $E_i$, thì

$$ U = e^{-iHt} = \sum_i e^{-iE_it}\,\ket{e_i}\bra{e_i} $$

là unita, vì mỗi $e^{-iE_it}$ là một pha. Đây là cách vật lý tạo ra cổng. Một hệ có năng lượng được mô tả bởi Hamiltonian $H$ tiến hoá trong thời gian $t$ theo ma trận unita $e^{-iHt}$, trong hệ đơn vị với $\hbar = 1$: mỗi mức năng lượng quay biên độ của nó với tốc độ do năng lượng của nó quyết định, như trong mục về chiếc đồng hồ của [Bài 0.1](/learn/complex-numbers-and-phase/). Mọi cổng trên phần cứng thật đều là một xung bật một Hamiltonian lên trong một khoảng thời gian được chọn.

Với một ma trận có bình phương bằng ma trận đơn vị, như một ma trận Pauli, hàm mũ có dạng đóng. Với các trị riêng $\pm 1$, hai không gian riêng nhận thêm $e^{-i\theta/2}$ và $e^{i\theta/2}$, và cộng hai phép chiếu lại với nhau cho

::: result Các cổng quay
Nếu $P^2 = I$ (chẳng hạn $P = X$, $Y$, $Z$ hoặc bất kỳ $n_xX + n_yY + n_zZ$ nào với $n_x^2 + n_y^2 + n_z^2 = 1$), thì

$$ e^{-i\theta P/2} = \cos\frac{\theta}{2}\,I - i\sin\frac{\theta}{2}\,P. $$

Đây là các phép quay của Bài 1.2: $R_x(\theta)$, $R_y(\theta)$ và $R_z(\theta) = \begin{pmatrix}e^{-i\theta/2} & 0\\ 0 & e^{i\theta/2}\end{pmatrix}$. Tại $\theta = 2\pi$ mỗi phép quay bằng $-I$, chính là dấu mà các neutron đã cho thấy.
:::

Tại $\theta = \pi$, công thức cho $R_x(\pi) = -iX$: cổng NOT, sai khác một pha toàn cục. Đó là "xung $\pi$" trong các bài báo về phần cứng.

::: pitfall Số mũ của ma trận không đơn giản cộng lại
Với số, $e^{a + b} = e^ae^b$. Với ma trận, điều này chỉ đúng khi $A$ và $B$ giao hoán. Nói chung $e^{A + B} \ne e^Ae^B$, và đó là lý do việc mô phỏng một Hamiltonian gồm các phần không giao hoán cần nhiều bước nhỏ xen kẽ, tức phương pháp Trotter của Bài 2.8.
:::

## Các ma trận Pauli

$$ I = \begin{pmatrix}1&0\\0&1\end{pmatrix}, \quad X = \begin{pmatrix}0&1\\1&0\end{pmatrix}, \quad Y = \begin{pmatrix}0&-i\\i&0\end{pmatrix}, \quad Z = \begin{pmatrix}1&0\\0&-1\end{pmatrix}. $$

Chúng đáng để thuộc lòng, vì phần lớn tính toán lượng tử được viết bằng chúng: mô hình nhiễu, mã sửa lỗi, Hamiltonian cho hoá học và các phép đo của mọi thuật toán biến phân.

- Mỗi ma trận đều Hermite, unita, có vết bằng không, có trị riêng $\pm 1$, và bình phương bằng $I$.
- Chúng nhân theo vòng: $XY = iZ$, $YZ = iX$, $ZX = iY$, và đảo thứ tự thì đổi dấu: $YX = -iZ$.
- Hai ma trận khác nhau bất kỳ đều phản giao hoán: $XY = -YX$, nên $[X, Y] = 2iZ$ và các phiên bản hoán vị vòng của nó.
- Cùng với $I$, chúng tạo thành một cơ sở: mọi ma trận $2 \times 2$ đều là $A = a_0I + a_xX + a_yY + a_zZ$ với $a_k = \frac12\operatorname{tr}(\sigma_kA)$, và $A$ là Hermite đúng khi cả bốn hệ số đều là số thực.

Điểm cuối cho một công thức một dòng cho mọi đại lượng quan sát một qubit: $a_0I + \vec a\cdot\vec\sigma$ có trị riêng $a_0 \pm |\vec a|$. Bài 3.1 dùng cùng cách phân tích để viết mọi trạng thái một qubit thành $\frac12\left(I + xX + yY + zZ\right)$.

## Vết và định thức

**Vết** (trace) của một ma trận vuông là tổng các phần tử trên đường chéo của nó, $\operatorname{tr}A = \sum_i A_{ii}$. Nó bằng tổng các trị riêng, và không thay đổi khi hoán vị vòng:

$$ \operatorname{tr}(AB) = \operatorname{tr}(BA), \qquad \operatorname{tr}\left(\ket{a}\bra{b}\right) = \langle b|a\rangle, \qquad \langle\psi|A|\psi\rangle = \operatorname{tr}\left(A\,\ket{\psi}\bra{\psi}\right). $$

Đồng nhất thức cuối trông như một chuyện lạ. Nó là cánh cửa dẫn tới ma trận mật độ, Bài 3.1, nơi tích ngoài $\ket{\psi}\bra{\psi}$ thay thế ket làm cách mô tả một trạng thái.

**Định thức** (determinant) là tích các trị riêng, hệ số mà ma trận co giãn diện tích (trong công cụ, diện tích elip chia cho diện tích đường tròn). Nó có tính nhân, $\det(AB) = \det A\det B$, và bằng không đúng khi ma trận ép một hướng nào đó về không và do đó không có nghịch đảo. Một ma trận unita có $|\det U| = 1$. Chia một ma trận unita $2 \times 2$ cho một căn bậc hai của định thức của nó cho một ma trận có định thức đúng bằng 1; tập các ma trận đó gọi là $SU(2)$, và chỉ khác tập đầy đủ các cổng một qubit ở các pha toàn cục.

## Phép chiếu và phép đo không thể hoàn tác

Một **phép chiếu** (projector) là một ma trận Hermite với $P^2 = P$, như $\ket{0}\bra{0}$ hoặc $\ket{+}\bra{+}$. Trị riêng của nó là 0 và 1. Một phép đo theo một cơ sở là một tập các phép chiếu $P_i = \ket{e_i}\bra{e_i}$ cộng lại bằng $I$; kết quả $i$ có xác suất $\langle\psi|P_i|\psi\rangle$ và để lại trạng thái $P_i\ket{\psi}$, đã chuẩn hoá lại.

Một phép chiếu khác $I$ không phải unita: nó vứt bỏ phần trạng thái vuông góc với nó, và không gì khôi phục được phần đó. Đây là khác biệt hình thức giữa một cổng và một phép đo. Cổng là unita và khả nghịch; phép đo không có cả hai tính chất đó. Bài 3.8 mở rộng phép đo ra ngoài các phép chiếu.

## Cổng dưới dạng ma trận: bảng tra cứu

| Cổng | Ma trận | Unita | Hermite | Trị riêng | Trên mặt cầu Bloch |
|---|---|---|---|---|---|
| $X$ | $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ | có | có | $\pm 1$ | nửa vòng quanh $x$ |
| $Y$ | $\begin{pmatrix}0&-i\\i&0\end{pmatrix}$ | có | có | $\pm 1$ | nửa vòng quanh $y$ |
| $Z$ | $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$ | có | có | $\pm 1$ | nửa vòng quanh $z$ |
| $H$ | $\frac{1}{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ | có | có | $\pm 1$ | nửa vòng quanh $\frac{x + z}{\sqrt2}$ |
| $S$ | $\begin{pmatrix}1&0\\0&i\end{pmatrix}$ | có | không | $1, i$ | một phần tư vòng quanh $z$ |
| $T$ | $\begin{pmatrix}1&0\\0&e^{i\pi/4}\end{pmatrix}$ | có | không | $1, e^{i\pi/4}$ | một phần tám vòng quanh $z$ |
| $R_z(\theta)$ | $\begin{pmatrix}e^{-i\theta/2}&0\\0&e^{i\theta/2}\end{pmatrix}$ | có | không | $e^{\mp i\theta/2}$ | quay một góc $\theta$ quanh $z$ |
| $\sqrt{X}$ | $\frac12\begin{pmatrix}1+i&1-i\\1-i&1+i\end{pmatrix}$ | có | không | $1, i$ | một phần tư vòng quanh $x$ |
| $\ket{0}\bra{0}$ | $\begin{pmatrix}1&0\\0&0\end{pmatrix}$ | không | có | $1, 0$ | một phép chiếu, không phải cổng |

::: pitfall Đọc mạch theo chiều sai
Mạch "$A$, rồi $B$" là ma trận $BA$. Viết $AB$ chỉ cho đáp án đúng khi hai ma trận giao hoán. Khi một phép tính bằng tay không khớp với trình mô phỏng, hãy kiểm tra thứ tự trước tiên.
:::

::: pitfall "Hermite nghĩa là các phần tử là thứ bạn đo được"
Các kết quả có thể có khi đo một đại lượng quan sát là các trị riêng của nó, còn các phần tử của ma trận là thứ khác. $X$ có các số không trên đường chéo, nhưng đo nó cho $+1$ hoặc $-1$, không bao giờ cho 0.
:::

::: pitfall "Unita nghĩa là một phép quay thực"
Ma trận unita nói chung là phức. $S$ không có phiên bản thực nào làm cùng việc, và trong số các ma trận thực, những ma trận unita (phép quay và phép phản xạ) chỉ là một phần nhỏ. Trên mặt cầu Bloch, mọi ma trận unita một qubit đều là một phép quay, nhưng ma trận thực hiện nó là phức.
:::

::: lab Cổng là Hamiltonian được bật lên trong một lúc
Trên một chip siêu dẫn, một cổng là một xung vi sóng dài vài chục nano giây. Khi xung bật, Hamiltonian của qubit có thêm một số hạng tỉ lệ với $X$ hoặc $Y$, và qubit tiến hoá theo $e^{-iHt}$: nó quay quanh một trục trên xích đạo của mặt cầu Bloch một góc do cường độ xung nhân với thời lượng của nó quyết định. Một xung được chỉnh để quay một góc $\pi$ chính là cổng NOT. Ion bẫy và nguyên tử trung hoà làm điều tương tự bằng các xung laser.

Các phép quay quanh $z$ còn rẻ hơn nữa. Vì một phép quay $Z$ chỉ dịch pha tương đối, hệ thống điều khiển có thể thực hiện nó bằng cách dịch pha của mọi xung sau đó, không cần xung nào. David McKay và các cộng sự ở IBM mô tả cổng "Z ảo" này năm 2017, và đó là lý do $S$ và $T$ thường không tốn gì trên những máy như vậy khi chưa có sửa lỗi. Khi đã có sửa lỗi, cách tính chi phí đảo ngược, và $T$ trở thành cổng đắt nhất, Bài 4.11.
:::

## Tóm tắt

- Cổng là tuyến tính, nên một cổng chính là ma trận của nó: cột $j$ là ảnh của $\ket{j}$, và $A_{ij} = \langle i|A|j\rangle$.
- Một mạch áp dụng $U_1$ rồi $U_2$ là ma trận $U_2U_1$. Ma trận nói chung không giao hoán; $[A, B] = AB - BA$.
- Liên hợp Hermite $A^\dagger$ là chuyển vị liên hợp, và $(AB)^\dagger = B^\dagger A^\dagger$.
- Cổng là unita, $U^\dagger U = I$: chúng bảo toàn tích trong và luôn hoàn tác được bằng $U^\dagger$.
- Đại lượng quan sát là Hermite, $A^\dagger = A$: trị riêng thực, vectơ riêng vuông góc, giá trị kỳ vọng $\langle\psi|A|\psi\rangle$.
- Ma trận chuẩn tắc là chéo trong một cơ sở riêng trực chuẩn, $A = \sum_i\lambda_i\ket{e_i}\bra{e_i}$, và $f(A) = \sum_i f(\lambda_i)\ket{e_i}\bra{e_i}$.
- $e^{-iHt}$ là unita khi $H$ là Hermite. Với $P^2 = I$, $e^{-i\theta P/2} = \cos\frac{\theta}{2}I - i\sin\frac{\theta}{2}P$.

## Tra cứu nhanh

| Khái niệm | Công thức |
|---|---|
| Phần tử ma trận | $A_{ij} = \langle i\vert A\vert j\rangle$, $\ A = \sum_{ij}A_{ij}\ket{i}\bra{j}$ |
| Tích | $(AB)_{ik} = \sum_j A_{ij}B_{jk}$; mạch $U_1, U_2, U_3$ là $U_3U_2U_1$ |
| Liên hợp Hermite | $(A^\dagger)_{ij} = A_{ji}^*$, $\ (AB)^\dagger = B^\dagger A^\dagger$ |
| Unita | $U^\dagger U = I$; các cột trực chuẩn; $\vert\lambda\vert = 1$ |
| Hermite | $A^\dagger = A$; trị riêng thực; vectơ riêng trực chuẩn |
| Trị riêng ($2\times2$) | $\lambda^2 - (\operatorname{tr}A)\lambda + \det A = 0$ |
| Dạng phổ | $A = \sum_i\lambda_i\ket{e_i}\bra{e_i}$, $\ f(A) = \sum_i f(\lambda_i)\ket{e_i}\bra{e_i}$ |
| Kỳ vọng | $\langle A\rangle = \langle\psi\vert A\vert\psi\rangle = \operatorname{tr}(A\ket{\psi}\bra{\psi})$ |
| Tiến hoá | $U = e^{-iHt}$ ($\hbar = 1$) |
| Phép quay | $e^{-i\theta P/2} = \cos\frac{\theta}{2}I - i\sin\frac{\theta}{2}P$ nếu $P^2 = I$ |
| Pauli | $XY = iZ$, $YZ = iX$, $ZX = iY$; các Pauli khác nhau phản giao hoán |
| Khai triển Pauli | $A = \frac12\sum_{k}\operatorname{tr}(\sigma_kA)\,\sigma_k$, $\ \sigma_k \in \{I, X, Y, Z\}$ |
| Vết, định thức | $\operatorname{tr}A = \sum\lambda_i$, $\ \det A = \prod\lambda_i$, $\ \operatorname{tr}(AB) = \operatorname{tr}(BA)$ |
| Giao hoán tử | $[A, B] = AB - BA$, $\ \{A, B\} = AB + BA$ |

## Bài tập

::: exercise 1 · Khởi động
Nhân ra $HZH$ và $HXH$. Mỗi tích bằng gì?

::: solution
$ZH = \frac{1}{\sqrt2}\begin{pmatrix}1&1\\-1&1\end{pmatrix}$, và $H(ZH) = \frac12\begin{pmatrix}0&2\\2&0\end{pmatrix} = X$. Tương tự $HXH = Z$. Liên hợp bởi $H$ hoán đổi $X$ và $Z$, dạng đại số của câu "H hoán đổi trục $x$ và trục $z$ của mặt cầu Bloch".
:::
:::

::: exercise 2 · Khởi động
Chứng minh $S$ là unita và $S^2 = Z$. $S^\dagger$ là gì, và nó làm gì trên mặt cầu Bloch?

::: solution
$S^\dagger = \begin{pmatrix}1&0\\0&-i\end{pmatrix}$ và $S^\dagger S = \begin{pmatrix}1&0\\0&-i\cdot i\end{pmatrix} = I$. $S^2 = \begin{pmatrix}1&0\\0&i^2\end{pmatrix} = Z$. $S^\dagger$ quay mặt cầu một phần tư vòng quanh $z$ theo chiều ngược lại, hoàn tác $S$.
:::
:::

::: exercise 3 · Cốt lõi
Tính $HS\ket{0}$ và $SH\ket{0}$, và cho biết mỗi trạng thái nằm ở đâu trên mặt cầu Bloch. Sau đó tính $XZ\ket{+}$ và $ZX\ket{+}$, và giải thích vì sao hai kết quả này mô tả cùng một trạng thái vật lý.

::: solution
$HS\ket{0} = H\ket{0} = \ket{+}$, trên trục $+x$. $SH\ket{0} = S\ket{+} = \frac{1}{\sqrt2}(\ket{0} + i\ket{1}) = \ket{+i}$, trên trục $+y$. Với cặp thứ hai, $Z\ket{+} = \ket{-}$ và $X\ket{-} = -\ket{-}$, nên $XZ\ket{+} = -\ket{-}$; còn $X\ket{+} = \ket{+}$ và $Z\ket{+} = \ket{-}$, nên $ZX\ket{+} = \ket{-}$. Hai kết quả khác nhau một thừa số toàn cục $-1$, thứ không phép đo nào thấy được.
:::
:::

::: exercise 4 · Cốt lõi
Tìm trị riêng và vectơ riêng của $X$, và viết $X$ ở dạng phổ. Dùng nó để tính $e^{-i\theta X/2}$ và kiểm tra rằng bạn được công thức phép quay.

::: solution
$\operatorname{tr}X = 0$ và $\det X = -1$, nên $\lambda^2 - 1 = 0$ và $\lambda = \pm 1$, với vectơ riêng $\ket{\pm}$. Vậy $X = \ket{+}\bra{+} - \ket{-}\bra{-}$. Khi đó $e^{-i\theta X/2} = e^{-i\theta/2}\ket{+}\bra{+} + e^{i\theta/2}\ket{-}\bra{-}$. Dùng $\ket{+}\bra{+} = \frac{I + X}{2}$ và $\ket{-}\bra{-} = \frac{I - X}{2}$, biểu thức này là $\cos\frac{\theta}{2}I - i\sin\frac{\theta}{2}X$.
:::
:::

::: exercise 5 · Cốt lõi
Với $\ket{\psi} = \frac35\ket{0} + \frac45\ket{1}$, tính $\langle Z\rangle$ và $\langle X\rangle$. So sánh $\langle X\rangle$ với các xác suất trong cơ sở $X$ là $\frac{49}{50}$ và $\frac{1}{50}$ tìm được ở Bài 0.2.

::: solution
$\langle Z\rangle = \frac{9}{25} - \frac{16}{25} = -\frac{7}{25}$. $\langle X\rangle = 2\,\mathrm{Re}(\alpha^*\beta) = 2 \cdot \frac35 \cdot \frac45 = \frac{24}{25}$. Từ các xác suất, $\langle X\rangle = (+1)\frac{49}{50} + (-1)\frac{1}{50} = \frac{48}{50} = \frac{24}{25}$, giống nhau.
:::
:::

::: exercise 6 · Cốt lõi
Chứng minh rằng nghịch đảo của mạch "$H$, rồi $T$, rồi $S$" là "$S^\dagger$, rồi $T^\dagger$, rồi $H$", và viết các ma trận $T^\dagger$ và $S^\dagger$.

::: solution
Mạch là ma trận $STH$. Nghịch đảo của nó là $(STH)^\dagger = H^\dagger T^\dagger S^\dagger = HT^\dagger S^\dagger$, mà dưới dạng mạch là áp dụng $S^\dagger$ trước, rồi $T^\dagger$, rồi $H$ (dùng $H^\dagger = H$). $T^\dagger = \begin{pmatrix}1&0\\0&e^{-i\pi/4}\end{pmatrix}$ và $S^\dagger = \begin{pmatrix}1&0\\0&-i\end{pmatrix}$.
:::
:::

::: exercise 7 · Thử thách
Viết $M = \begin{pmatrix}3 & 1 - i\\ 1 + i & -1\end{pmatrix}$ thành tổ hợp của $I$, $X$, $Y$ và $Z$. Nó có Hermite không? Tìm trị riêng của nó mà không giải phương trình bậc hai.

::: solution
$a_0 = \frac12\operatorname{tr}M = 1$ và $a_z = \frac12\operatorname{tr}(ZM) = \frac12(3 + 1) = 2$. Các phần tử ngoài đường chéo là $a_x \mp ia_y$, nên $a_x - ia_y = 1 - i$ cho $a_x = 1$ và $a_y = 1$. Vậy $M = I + X + Y + 2Z$. Mọi hệ số đều thực, nên $M$ là Hermite. Trị riêng của nó là $a_0 \pm |\vec a| = 1 \pm \sqrt{1 + 1 + 4} = 1 \pm \sqrt6$. Kiểm tra: chúng cộng lại bằng 2, là vết, và nhân lại bằng $1 - 6 = -5$, là định thức $-3 - |1 - i|^2 = -5$.
:::
:::

::: exercise 8 · Thử thách
Chứng minh rằng một ma trận có các cột trực chuẩn bảo toàn độ dài của mọi vectơ. Sau đó chứng minh rằng nếu các cột của một ma trận $2 \times 2$ đã chuẩn hoá nhưng không vuông góc, thì có một đầu vào đã chuẩn hoá đi ra với độ dài khác 1.

::: solution
Nếu các cột $\ket{c_j}$ trực chuẩn, $U\ket{\psi} = \sum_j\psi_j\ket{c_j}$ và $\|U\psi\|^2 = \sum_{j,k}\psi_j^*\psi_k\langle c_j|c_k\rangle = \sum_j|\psi_j|^2 = \|\psi\|^2$. Nếu thay vào đó $\langle c_0|c_1\rangle = s \ne 0$, lấy $\ket{\psi} = \frac{1}{\sqrt2}\left(\ket{0} + e^{i\gamma}\ket{1}\right)$: khi đó $\|U\psi\|^2 = \frac12\left(1 + 1 + 2\,\mathrm{Re}\left(e^{i\gamma}s\right)\right) = 1 + \mathrm{Re}\left(e^{i\gamma}s\right)$, và chọn $\gamma$ sao cho $e^{i\gamma}s$ là số thực dương làm nó lớn hơn 1. Một ma trận không unita luôn tạo ra hoặc làm mất xác suất với một đầu vào nào đó.
:::
:::
