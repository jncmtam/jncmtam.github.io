---
title: Nhiều qubit và cổng CNOT
dek: "Năm 1995, một nhóm tại NIST ở Boulder lưu hai qubit trong một ion beryli duy nhất và khiến một qubit chỉ lật khi qubit kia bằng 1. Cổng NOT có điều khiển đó là cổng mà mọi máy tính lượng tử dùng để các qubit tác động lên nhau. Bài này viết trạng thái của nhiều qubit, dạy bạn đọc sơ đồ mạch từng cột một, và cho thấy một cổng CNOT có thể thay đổi chính qubit điều khiển của nó."
keywords: ["cổng hai qubit", "CNOT", "NOT có điều khiển", "cổng có điều khiển", "CZ", "SWAP", "sơ đồ mạch", "đọc mạch", "cơ sở tính toán", "thứ tự qubit", "phản hồi pha", "Cirac-Zoller", "ion bẫy", "cổng gốc"]
before: "Bài 1.4 cho các cổng một qubit, và Bài 0.4 cho tích tensor và thứ tự các qubit trong một ket."
objectives:
  - Viết trạng thái của hai hoặc ba qubit theo cơ sở chuẩn và theo dõi nó qua một sơ đồ mạch, từng cột một
  - Tác động CNOT, CZ và SWAP lên một trạng thái bất kỳ, và dựng SWAP và CZ từ CNOT cùng các cổng một qubit
  - Giải thích vì sao một CNOT có thể thay đổi qubit điều khiển của nó, và vì sao pha toàn cục của một cổng trở nên thấy được khi cổng đó có điều khiển
  - Mô tả cách các máy thật tạo cổng hai qubit, và vì sao trình biên dịch viết lại CNOT thành cổng gốc của từng máy
reading:
  - ref: nielsen-chuang
    where: "Mục 1.3.2, Multiple qubit gates; Mục 4.3, Controlled operations"
    why: "CNOT và các cổng controlled-U, cùng các đồng nhất thức mạch mà bài này dùng và nhiều đồng nhất thức khác."
  - ref: monroe-1995
    where: "Bài báo"
    why: "Thí nghiệm ở NIST: một CNOT giữa trạng thái bên trong và chuyển động của một ion beryli, kèm bảng chân trị đo được."
  - ref: cirac-zoller-1995
    where: "Bài báo"
    why: "Đề xuất cho thấy các ion trong bẫy có thể dùng chung chuyển động và nhờ đó tác động lên nhau, chính kế hoạch mà nhóm NIST đã theo."
  - ref: watrous-basics
    where: "Bài 3, Quantum circuits"
    why: "Sơ đồ mạch, cổng có điều khiển và các quy ước về thứ tự, trình bày cẩn thận."
  - ref: dewolf-notes
    where: "Chương 2, The circuit model"
    why: "Trình bày ngắn gọn và chính xác về mạch, cổng có điều khiển, và vì sao các cổng một qubit cùng CNOT là đủ."
quiz:
  - q: "CNOT, với qubit đầu là điều khiển, làm gì với $\\ket{10}$?"
    options: ["$\\ket{10}$", "$\\ket{11}$", "$\\ket{01}$", "$\\ket{00}$"]
    answer: 1
    why: "Qubit điều khiển bằng 1, nên qubit đích bị lật từ 0 thành 1."
  - q: "Một sơ đồ có H rồi X trên cùng một dây. Cặp cổng này tương ứng với ma trận nào?"
    options: ["$HX$", "$H \\otimes X$", "$H + X$", "$XH$"]
    answer: 3
    why: "Sơ đồ chạy từ trái sang phải theo thời gian, còn cổng tác động trước đứng bên phải trong tích ma trận: H trước, rồi X, là $XH$."
  - q: "$\\text{CNOT}\\,\\ket{+}\\ket{-}$, với qubit đầu là điều khiển, bằng gì?"
    options: ["$\\ket{-}\\ket{-}$", "$\\ket{+}\\ket{-}$", "$\\ket{+}\\ket{+}$", "Một trạng thái rối"]
    answer: 0
    why: "X giữ nguyên $\\ket{-}$, chỉ nhân thêm dấu $-1$. Dấu đó gắn vào phần $\\ket{1}$ của qubit điều khiển, biến $\\ket{+}$ thành $\\ket{-}$. Qubit đích không bị động tới, còn qubit điều khiển đã thay đổi."
  - q: "Cổng nào đối xứng, tức là gọi qubit nào là điều khiển cũng không có gì khác?"
    options: ["CNOT", "CZ", "Controlled-H", "Không cổng nào"]
    answer: 1
    why: "CZ nhân biên độ của $\\ket{11}$ với $-1$ và giữ nguyên các biên độ khác. Quy tắc đó không nhắc tới qubit nào là điều khiển."
  - q: "Một cổng một qubit là $e^{i\\gamma}V$. Phiên bản có điều khiển của nó khác controlled-$V$ thế nào?"
    options: ["Không khác gì, vì pha toàn cục không thấy được", "Khác một cổng pha trên qubit đích", "Khác một cổng pha trên qubit điều khiển", "Nó không còn là unita"]
    answer: 2
    why: "Controlled-$(e^{i\\gamma}V)$ nhân phần trạng thái có qubit điều khiển bằng 1 với $e^{i\\gamma}$. Đó là cổng pha $\\text{diag}(1, e^{i\\gamma})$ trên qubit điều khiển, một pha tương đối mà phép đo có thể thấy."
---

Năm 1995, trong một phòng thí nghiệm của Viện Tiêu chuẩn và Công nghệ Quốc gia Mỹ (NIST) ở Boulder, Colorado, Christopher Monroe, David Wineland và các đồng nghiệp giữ một ion beryli duy nhất trong một cái bẫy và lưu hai qubit trong đó. Qubit thứ nhất là trạng thái bên trong của ion, tức hai mức năng lượng của nó. Qubit thứ hai là chuyển động của nó: ion, được làm lạnh tới mức gần như đứng yên, dao động qua lại trong bẫy với một lượng tử dao động hay không có lượng tử nào. Một chuỗi xung laser được định thời cẩn thận lật một trong hai qubit nếu, và chỉ nếu, qubit kia bằng 1. Nhóm nghiên cứu chạy chuỗi này trên cả bốn trạng thái ban đầu và đọc ra bảng chân trị của một cổng NOT có điều khiển.
{: .lead-in }

Ý tưởng đến từ một đề xuất công bố đầu năm đó của Ignacio Cirac và Peter Zoller ở Innsbruck. Nhiều ion xếp thành hàng dùng chung chuyển động, nên chuyển động có thể mang một giá trị 1 từ ion này sang ion khác, và một chuỗi ion trở thành một thanh ghi gồm các qubit tác động được lên nhau. Thí nghiệm ở NIST đã làm được viên gạch đầu tiên của kế hoạch đó. Wineland chia giải Nobel Vật lý năm 2012 với Serge Haroche cho các phương pháp đo và điều khiển từng hệ lượng tử riêng lẻ.

Các cổng một qubit di chuyển mỗi qubit quanh mặt cầu của riêng nó. Tự chúng không bao giờ khiến hai qubit phụ thuộc vào nhau được. Cổng NOT có điều khiển thì làm được, và bài này cho thấy cách theo dõi nó, cùng mọi cổng khác, qua một mạch.

## Nhiều qubit dùng chung một danh sách biên độ

Bài 0.4 đã dựng trạng thái của nhiều qubit. Hai qubit có bốn trạng thái cơ sở, mỗi trạng thái ứng với một chuỗi hai bit, và một trạng thái tổng quát là một danh sách bốn biên độ:

$$ \ket{\psi} = c_{00}\ket{00} + c_{01}\ket{01} + c_{10}\ket{10} + c_{11}\ket{11}, \qquad \sum \abs{c_{ab}}^2 = 1. $$

Đo cả hai qubit cho chuỗi $ab$ với xác suất $\abs{c_{ab}}^2$. Ba qubit có tám biên độ, và $n$ qubit có $2^n$.

Khoá học này đánh số qubit từ trên xuống dưới trong sơ đồ mạch, nên trong $\ket{ab}$, nhãn đầu tiên $a$ thuộc về qubit 1, dây trên cùng, như trong giáo trình của Nielsen và Chuang. Qiskit in các chuỗi theo chiều ngược lại. Khi hai nguồn lệch nhau bởi một chuỗi bit đảo ngược, hãy kiểm tra quy ước trước.

Khi mỗi qubit có trạng thái riêng, danh sách là một tích tensor. Với hai qubit ở $\alpha\ket{0} + \beta\ket{1}$ và $\gamma\ket{0} + \delta\ket{1}$,

$$ (\alpha\ket{0} + \beta\ket{1}) \otimes (\gamma\ket{0} + \delta\ket{1}) = \alpha\gamma\ket{00} + \alpha\delta\ket{01} + \beta\gamma\ket{10} + \beta\delta\ket{11}. $$

Phần lớn các danh sách bốn biên độ không có dạng này. Đó là các trạng thái rối của Bài 1.6, và CNOT là cách đơn giản nhất để tạo ra chúng.

## Mạch được đọc từ trái sang phải

Một **sơ đồ mạch** (circuit diagram) vẽ mỗi qubit thành một dây nằm ngang, và thời gian chạy từ trái sang phải. Các hộp trên một dây là cổng một qubit trên qubit đó. Các cổng cùng một cột tác động cùng lúc lên các qubit khác nhau; các cổng nằm xa hơn về bên phải tác động muộn hơn.

Một cổng $U$ trên qubit 1 trong hai qubit tác động lên cả danh sách dưới dạng $U \otimes I$: nó coi mỗi cặp biên độ chỉ khác nhau ở bit đầu, $(c_{0b}, c_{1b})$, là một trạng thái một qubit, và tác động $U$ lên đó. Một cổng trên qubit 2 làm tương tự với các cặp $(c_{a0}, c_{a1})$. Đây là cách một trình mô phỏng tác động một cổng, và là cách bạn có thể làm bằng tay: tìm các cặp, rồi biến đổi mỗi cặp theo cách cổng đó biến đổi $(\alpha, \beta)$.

Cái bẫy duy nhất là thứ tự của các ma trận. Sơ đồ đọc từ trái sang phải, nhưng tích ma trận tác động từ phải sang trái: cổng tác động trước đứng bên phải. "H, rồi X" trên một dây là ma trận $XH$.

::: example Hai cổng một qubit
Bắt đầu từ $\ket{00}$, tác động H lên qubit 1 và X lên qubit 2. H tác động lên cặp $(c_{00}, c_{10}) = (1, 0)$ và biến nó thành $\left(\frac{1}{\sqrt2}, \frac{1}{\sqrt2}\right)$. X tác động lên các cặp $(c_{00}, c_{01})$ và $(c_{10}, c_{11})$ và hoán đổi hai phần tử của mỗi cặp. Kết quả là

$$ \frac{1}{\sqrt2}\left(\ket{01} + \ket{11}\right) = \ket{+}\ket{1}. $$

Mỗi qubit có trạng thái riêng, như các cổng một qubit trên những dây riêng biệt luôn để lại.
:::

## CNOT lật qubit đích khi qubit điều khiển bằng 1

Cổng **NOT có điều khiển** (controlled-NOT) tác động lên hai qubit, một qubit **điều khiển** (control) và một qubit **đích** (target). Trên các trạng thái cơ sở, nó lật qubit đích nếu qubit điều khiển bằng 1 và không làm gì trong trường hợp còn lại:

$$ \text{CNOT}\ket{a}\ket{b} = \ket{a}\ket{a \oplus b}, $$

trong đó $\oplus$ là phép cộng modulo 2, tức phép OR loại trừ của Bài 0.6. Trong sơ đồ, qubit điều khiển là một chấm và qubit đích là một dấu cộng trong vòng tròn, nối với nhau bằng một đường thẳng đứng.

<div class="table-wrap" markdown="1">

| Đầu vào | Đầu ra |
|---|---|
| $\ket{00}$ | $\ket{00}$ |
| $\ket{01}$ | $\ket{01}$ |
| $\ket{10}$ | $\ket{11}$ |
| $\ket{11}$ | $\ket{10}$ |

</div>

Bảng này là cổng cổ điển khả nghịch của Bài 0.6. Tác động hai lần thì mọi đầu vào trở về như cũ, nên CNOT là nghịch đảo của chính nó. Trên một chồng chập, nó tác động lên từng số hạng, vì mọi cổng đều tuyến tính: nó hoán đổi biên độ của $\ket{10}$ và $\ket{11}$ và giữ nguyên hai biên độ còn lại. Dưới dạng ma trận theo thứ tự $\ket{00}, \ket{01}, \ket{10}, \ket{11}$,

$$ \text{CNOT} = \begin{pmatrix} 1&0&0&0 \\ 0&1&0&0 \\ 0&0&0&1 \\ 0&0&1&0 \end{pmatrix}. $$

Hai trường hợp cho thấy cổng này làm được điều mà không cổng một qubit nào làm được. Khi qubit đích ở $\ket{0}$, nó chép bit của qubit điều khiển: $\ket{0}\ket{0} \mapsto \ket{0}\ket{0}$ và $\ket{1}\ket{0} \mapsto \ket{1}\ket{1}$. Khi qubit điều khiển ở trạng thái chồng chập, bản sao được tạo ra trong cả hai nhánh cùng lúc:

$$ \text{CNOT}\,\ket{+}\ket{0} = \frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right). $$

Trạng thái này không mô tả được theo từng qubit: mỗi qubit đứng riêng là một lần tung đồng xu, và hai qubit luôn khớp nhau. Đó là trạng thái Bell của Bài 1.6. Bài 1.7 cho thấy việc "sao chép" này chỉ đúng với $\ket{0}$ và $\ket{1}$ và không thể đúng với các trạng thái chưa biết.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="2" data-preset="X:1 CX:1>2" data-title="Hai qubit và một CNOT" data-presets="CNOT trên |10⟩=X:1 CX:1>2;CNOT trên |+⟩|0⟩=H:1 CX:1>2;Phản hồi pha=X:2 H:1 H:2 CX:1>2 H:1;SWAP từ các CNOT=X:1 CX:1>2 CX:2>1 CX:1>2"><p class="wg-alt">Trình dựng mạch tương tác cho hai qubit. Sơ đồ có hai dây, q1 ở trên và q2 ở dưới, mỗi dây bắt đầu ở |0⟩ hoặc |1⟩. Các nút thêm cổng H, X, Y, Z, S, S dagger và T lên một trong hai dây, hoặc một CNOT, CZ hay SWAP giữa chúng. Một thanh trượt đi qua từng cột của mạch. Với mỗi chuỗi trong bốn chuỗi 00, 01, 10 và 11, một cột cho thấy xác suất và một mặt số cho thấy pha của biên độ; trạng thái cũng được viết thành tổng các ket, kèm xác suất mỗi qubit đọc ra 1 và hai qubit có rối với nhau hay không. Một nút đo mạch hoàn chỉnh 100 lần và liệt kê số đếm.</p></div>
<figcaption><b>Tự thử.</b> Mạch được nạp sẵn là X trên q1, rồi một CNOT: kéo thanh trượt cột từ 0 tới 2. Nạp <i>CNOT trên |+⟩|0⟩</i> và bấm <i>Đo 100 lần</i>. Sau đó nạp <i>Phản hồi pha</i> và đi qua từng bước thật chậm: xem qubit nào thay đổi tại CNOT.</figcaption>
</figure>

## Qubit điều khiển cũng có thể thay đổi

Tên gọi "điều khiển" và "đích" mô tả việc CNOT làm với $\ket{0}$ và $\ket{1}$. Trong một cơ sở khác, vai trò có thể đảo ngược. Đặt qubit đích ở $\ket{-}$. X nhân $\ket{-}$ với $-1$ và không thay đổi gì khác, nên

$$ \text{CNOT}\,\ket{a}\ket{-} = (-1)^a\ket{a}\ket{-}. $$

Qubit đích không bị động tới, còn dấu thì rơi vào qubit điều khiển. Khi qubit điều khiển ở $\ket{+}$, dấu đó là một pha tương đối:

$$ \text{CNOT}\,\ket{+}\ket{-} = \frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)\ket{-} = \ket{-}\ket{-}. $$

Qubit điều khiển đã chuyển từ $\ket{+}$ thành $\ket{-}$, và một cổng H trên nó giờ sẽ đọc ra 1 thay vì 0. Hiệu ứng này gọi là **phản hồi pha** (phase kickback). Ở đây nó trông như một điều kỳ lạ, nhưng nó là cơ chế đứng sau gần như mọi thuật toán trong Phần 2, nơi một câu hỏi được đặt cho thanh ghi đích và câu trả lời được đẩy ngược thành một pha lên các qubit điều khiển.

Đi tới cùng, hai vai trò hoán đổi hoàn toàn. Bao một CNOT bằng các cổng H trên cả hai qubit, bạn được một CNOT theo chiều ngược lại:

$$ (H \otimes H)\,\text{CNOT}_{1\to2}\,(H \otimes H) = \text{CNOT}_{2\to1}. $$

Bài tập 7 chứng minh điều này. Vậy "điều khiển" và "đích" không phải thuộc tính của các qubit. Chúng mô tả cổng trong một cơ sở cụ thể.

## Cổng có điều khiển, và pha quay trở lại

Mọi cổng một qubit $U$ đều có phiên bản có điều khiển, tác động $U$ lên qubit đích khi qubit điều khiển bằng 1:

$$ \text{C-}U = \ket{0}\bra{0} \otimes I + \ket{1}\bra{1} \otimes U. $$

CNOT là C-X. Cổng phổ biến tiếp theo là C-Z, viết là **CZ**. Nó nhân biên độ của $\ket{11}$ với $-1$ và giữ nguyên ba biên độ còn lại, một quy tắc không nói qubit nào là điều khiển. CZ đối xứng, và sơ đồ vẽ nó thành hai chấm nối bằng một đường thẳng. Vì $HXH = Z$, đặt một cổng H ở mỗi bên qubit đích sẽ biến CNOT thành CZ:

$$ \text{CZ} = (I \otimes H)\,\text{CNOT}\,(I \otimes H). $$

Đây là nơi pha toàn cục của Bài 1.2 quay trở lại, như đã hứa. Một cổng và chính cổng đó nhân với $e^{i\gamma}$ không phân biệt được trên một qubit đứng riêng. Khi có điều khiển, chúng khác nhau:

$$ \text{C-}(e^{i\gamma}V) = \ket{0}\bra{0} \otimes I + e^{i\gamma}\ket{1}\bra{1} \otimes V = \left(\begin{pmatrix} 1 & 0 \\ 0 & e^{i\gamma}\end{pmatrix} \otimes I\right)\text{C-}V. $$

Pha toàn cục của cổng trên qubit đích đã trở thành một cổng pha trên qubit điều khiển, và một cổng pha trên qubit điều khiển đang ở trạng thái chồng chập sẽ làm thay đổi kết quả của các phép đo về sau. $X$ và $R_x(180°)$ quay mặt cầu giống hệt nhau, nhưng $X = i\,R_x(180°)$, nên $R_x(180°)$ có điều khiển bằng một CNOT tiếp theo là $S^\dagger$ trên qubit điều khiển. Bài tập 6 cho thấy hai cổng này tạo ra hai trạng thái khác nhau. Khi dựng một cổng có điều khiển từ các thành phần, pha của các thành phần là quan trọng.

## Đọc mạch, từng cột một

Hình tương tác ở trên cho thấy trạng thái sau mỗi cột. Làm điều tương tự bằng tay là kỹ năng cốt lõi của phần này trong khoá học, và nó chỉ cần các quy tắc đã nêu. Đây là ví dụ kinh điển.

::: example Ba CNOT tạo thành một SWAP
Tác động CNOT từ qubit 1 sang 2, rồi từ 2 sang 1, rồi từ 1 sang 2, lên một trạng thái cơ sở $\ket{a}\ket{b}$:

$$ \begin{aligned} \ket{a}\ket{b} &\;\to\; \ket{a}\ket{a \oplus b} \\ &\;\to\; \ket{a \oplus (a \oplus b)}\ket{a \oplus b} = \ket{b}\ket{a \oplus b} \\ &\;\to\; \ket{b}\ket{(a \oplus b) \oplus b} = \ket{b}\ket{a}. \end{aligned} $$

Hai bit đã đổi chỗ cho nhau. Lập trình viên biết đây là mẹo hoán đổi hai biến bằng ba phép OR loại trừ mà không cần bộ nhớ phụ. Vì mạch tuyến tính và hoán đổi mọi trạng thái cơ sở, nó hoán đổi mọi trạng thái: $\ket{\phi}\ket{\chi} \mapsto \ket{\chi}\ket{\phi}$. Cổng mà nó dựng nên gọi là **SWAP**, vẽ thành hai dấu nhân nối bằng một đường thẳng.
:::

SWAP quan trọng trên chip thật, nơi mỗi qubit thường chỉ tác động được lên các qubit kề nó. Để hai qubit ở xa tương tác với nhau, trình biên dịch di chuyển một trong hai dọc theo chip bằng các SWAP, mỗi SWAP tốn ba CNOT. Bài 8.2 cho thấy việc định tuyến này có thể tốn bao nhiêu trong một mạch.

Hai thói quen giúp quản lý được các mạch dài hơn. Chỉ theo dõi trạng thái tới mức cần thiết, thường là vài số hạng. Và tìm các mẫu triệt tiêu nhau, như hai CNOT liên tiếp, hoặc H, CNOT và H tạo thành CZ.

::: pitfall "CNOT không bao giờ thay đổi qubit điều khiển"
Trên $\ket{0}$ và $\ket{1}$ thì đúng là không. Khi qubit đích ở $\ket{-}$, qubit điều khiển nhận một dấu và $\ket{+}$ trở thành $\ket{-}$. Điều khiển và đích chỉ mô tả cổng trong một cơ sở.
:::

::: pitfall "Cổng bên trái nhất trong sơ đồ là ma trận bên trái nhất"
Nó là ma trận bên phải nhất. Sơ đồ chạy theo thứ tự thời gian; tích ma trận tác động từ phải sang trái.
:::

::: pitfall "Pha toàn cục không bao giờ quan trọng"
Chúng không quan trọng với một cổng được tác động vô điều kiện. Với một cổng có điều khiển, pha toàn cục của cổng trên qubit đích trở thành pha tương đối trên qubit điều khiển. Bài 2.4 và 2.5 dựng ước lượng pha và thuật toán Shor từ chính điều này.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Rất ít máy thực hiện CNOT trực tiếp. Mỗi máy có một tương tác hai qubit **gốc** (native), và trình biên dịch dựng CNOT từ tương tác đó cùng các cổng một qubit ở hai bên. Ion bẫy, hậu duệ của thí nghiệm ở NIST, dùng chuyển động chung của các ion để tạo một cổng ghép các trạng thái của chúng, thường là cổng do Klaus Mølmer và Anders Sørensen đề xuất. Các bộ xử lý siêu dẫn dùng CZ, tạo ra bằng cách điều chỉnh hai qubit vào cộng hưởng trong chốc lát, hoặc cổng cộng hưởng chéo (cross-resonance), tạo ra bằng cách kích thích một qubit ở tần số của qubit kề nó. Các máy nguyên tử trung hoà dùng CZ tạo ra bằng cách kích thích các nguyên tử lên các trạng thái Rydberg lớn, vốn phong toả lẫn nhau.

Trên mọi nền tảng, cổng hai qubit chậm hơn và kém chính xác hơn cổng một qubit, và trên nhiều chip, mỗi qubit chỉ tác động được lên các qubit kề nó. Đó là lý do các trình biên dịch nỗ lực cắt giảm số cổng hai qubit và số SWAP, và vì sao "độ trung thực cổng hai qubit" là con số đầu tiên được nêu ra cho mọi máy mới.
:::

## Tóm tắt

- $n$ qubit có $2^n$ biên độ, mỗi biên độ ứng với một chuỗi bit. Trong khoá học này, qubit 1 là dây trên cùng và là nhãn bên trái nhất.
- Mạch được đọc từ trái sang phải. Một cổng một qubit trên một dây tác động lên từng cặp biên độ chỉ khác nhau ở qubit đó. Trong tích ma trận, cổng đầu tiên đứng bên phải.
- CNOT đưa $\ket{a}\ket{b}$ thành $\ket{a}\ket{a \oplus b}$. Nó là nghịch đảo của chính nó, nó chép bit cơ sở sang $\ket{0}$, và trên $\ket{+}\ket{0}$ nó tạo ra một trạng thái rối.
- Khi qubit đích ở $\ket{-}$, CNOT đẩy một dấu ngược lên qubit điều khiển. Khi được bao bởi các cổng H, nó đổi chiều.
- C-$U$ tác động $U$ khi qubit điều khiển bằng 1. CZ đối xứng; ba CNOT tạo thành một SWAP. Pha toàn cục trên $U$ trở thành một cổng pha trên qubit điều khiển của C-$U$.
- Phần cứng có các cổng hai qubit gốc, và trình biên dịch chuyển CNOT thành các cổng đó.

## Bài tập

::: exercise 1 · Khởi động
Bắt đầu từ $\ket{00}$, tác động X lên qubit 1, rồi H lên qubit 2. Viết kết quả thành tổng các trạng thái cơ sở và thành một tích.

::: solution
X trên qubit 1 cho $\ket{10}$. H trên qubit 2 tác động lên cặp $(c_{10}, c_{11}) = (1, 0)$, biến nó thành $\left(\frac{1}{\sqrt2}, \frac{1}{\sqrt2}\right)$. Kết quả là $\frac{1}{\sqrt2}\left(\ket{10} + \ket{11}\right) = \ket{1}\ket{+}$.
:::
:::

::: exercise 2 · Khởi động
Tác động CNOT, với qubit 1 là điều khiển, lên $\frac12\left(\ket{00} + \ket{01} + \ket{10} - \ket{11}\right)$. Đầu vào có phải là trạng thái tích không? Còn đầu ra?

::: solution
CNOT hoán đổi biên độ của $\ket{10}$ và $\ket{11}$: đầu ra là $\frac12\left(\ket{00} + \ket{01} - \ket{10} + \ket{11}\right)$. Một trạng thái hai qubit $\sum c_{ab}\ket{ab}$ là trạng thái tích khi và chỉ khi $c_{00}c_{11} = c_{01}c_{10}$. Với đầu vào, $c_{00}c_{11} = -\frac14$ và $c_{01}c_{10} = \frac14$: không phải trạng thái tích, nên đầu vào là trạng thái rối. Với đầu ra, $\frac14$ so với $-\frac14$: cũng rối.
:::
:::

::: exercise 3 · Cốt lõi
Tính $\text{CNOT}\,\ket{-}\ket{-}$ và $\text{CNOT}\,\ket{-}\ket{+}$, với qubit 1 là điều khiển. Trong trường hợp nào trong bốn trường hợp $\ket{\pm}\ket{\pm}$ thì qubit điều khiển thay đổi?

::: solution
Khi qubit đích ở $\ket{+}$, X không làm gì cả, nên $\text{CNOT}\ket{-}\ket{+} = \ket{-}\ket{+}$. Khi qubit đích ở $\ket{-}$, X cho thừa số $-1$ trên phần $\ket{1}$ của qubit điều khiển, biến $\ket{-}$ thành $\ket{+}$: $\text{CNOT}\ket{-}\ket{-} = \ket{+}\ket{-}$. Qubit điều khiển thay đổi mỗi khi qubit đích là $\ket{-}$, và không bao giờ thay đổi khi nó là $\ket{+}$.
:::
:::

::: exercise 4 · Cốt lõi
Chứng minh rằng CZ là ma trận $\text{diag}(1, 1, 1, -1)$, và kiểm tra $(I \otimes H)\,\text{CNOT}\,(I \otimes H) = \text{CZ}$ bằng cách theo dõi bốn trạng thái cơ sở.

::: solution
CZ tác động Z lên qubit đích khi qubit điều khiển bằng 1, nên chỉ $\ket{11}$ thay đổi, thành $-\ket{11}$: ma trận là $\text{diag}(1, 1, 1, -1)$. Với mạch, xét $\ket{a}\ket{b}$. Cổng H đầu biến qubit đích thành $H\ket{b}$. Nếu $a = 0$, CNOT không làm gì và cổng H thứ hai hoàn tác cổng đầu: $\ket{0}\ket{b}$. Nếu $a = 1$, CNOT tác động X giữa hai cổng H, và $HXH = Z$: $\ket{1}Z\ket{b} = (-1)^b\ket{1}\ket{b}$. Chỉ $\ket{11}$ nhận thêm một dấu, đó chính là CZ.
:::
:::

::: exercise 5 · Cốt lõi
Ba CNOT tạo thành một SWAP. Dùng điều này để hoán đổi các trạng thái $\ket{+}$ và $\ket{0}$ trong hình tương tác: chuẩn bị $\ket{+}\ket{0}$, tác động ba CNOT, và đối chiếu các biên độ cuối cùng với $\ket{0}\ket{+}$.

::: solution
Chuẩn bị bằng H trên qubit 1: trạng thái là $\frac{1}{\sqrt2}(\ket{00} + \ket{10})$. Sau ba CNOT, hình tương tác cho thấy $\frac{1}{\sqrt2}(\ket{00} + \ket{01}) = \ket{0}\ket{+}$. Tính bằng tay: CNOT 1→2 cho $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$; CNOT 2→1 cho $\frac{1}{\sqrt2}(\ket{00} + \ket{01})$; CNOT 1→2 giữ nguyên, vì qubit điều khiển bằng 0 trong cả hai số hạng.
:::
:::

::: exercise 6 · Thử thách
Tác động CNOT và $R_x(180°)$ có điều khiển, mỗi cổng với qubit 1 là điều khiển, lên $\ket{+}\ket{0}$. Chứng minh rằng hai kết quả là hai trạng thái khác nhau, và $R_x(180°)$ có điều khiển bằng CNOT tiếp theo là $S^\dagger$ trên qubit 1.

::: solution
CNOT cho $\frac{1}{\sqrt2}\left(\ket{00} + \ket{11}\right)$. $R_x(180°) = -iX$, nên phiên bản có điều khiển cho $\frac{1}{\sqrt2}\left(\ket{00} - i\ket{11}\right)$. Hai kết quả khác nhau một pha tương đối giữa các số hạng, nên chúng là hai trạng thái khác nhau: một cổng H trên mỗi qubit rồi đo sẽ phân biệt được chúng. Tổng quát, controlled-$(e^{i\gamma}V)$ là controlled-$V$ tiếp theo là $\text{diag}(1, e^{i\gamma})$ trên qubit điều khiển. Ở đây $\gamma = -90°$, và $\text{diag}(1, e^{-i\,90°}) = \text{diag}(1, -i) = S^\dagger$.
:::
:::

::: exercise 7 · Thử thách
Chứng minh rằng $(H \otimes H)\,\text{CNOT}_{1\to2}\,(H \otimes H) = \text{CNOT}_{2\to1}$. Gợi ý: tìm xem $\text{CNOT}_{1\to2}$ làm gì với bốn trạng thái $\ket{\pm}\ket{\pm}$.

::: solution
Từ Bài tập 3 và phần lý thuyết: $\ket{\pm}\ket{+}$ không đổi, và khi qubit đích ở $\ket{-}$, qubit điều khiển chuyển qua lại giữa $\ket{+}$ và $\ket{-}$. Gắn nhãn $\ket{+}$ là "0" và $\ket{-}$ là "1": khi đó $\text{CNOT}_{1\to2}$ lật nhãn thứ nhất khi nhãn thứ hai bằng 1. Đó là $\text{CNOT}_{2\to1}$ viết trong cơ sở X. Các cổng $H \otimes H$ chuyển đổi giữa hai cơ sở, đưa $\ket{a}\ket{b}$ thành trạng thái cơ sở X có nhãn $a$, $b$ và ngược lại. Vậy cả cụm tác động lên $\ket{a}\ket{b}$ bằng cách lật $a$ khi $b$ bằng 1, tức $\text{CNOT}_{2\to1}$.
:::
:::
