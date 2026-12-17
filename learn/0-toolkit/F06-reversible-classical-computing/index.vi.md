---
title: Tính toán cổ điển khả nghịch
dek: "Năm 1961, Rolf Landauer lập luận rằng xoá một bit phải toả ra một lượng nhiệt tối thiểu, và năm 2012 một thí nghiệm ở Lyon đã đo được lượng nhiệt đó. Cổng lượng tử không xoá được gì, nên mọi bước cổ điển bên trong một thuật toán lượng tử phải được dựng lại để chạy ngược được. Bài này là tài liệu tra cứu để làm việc đó: bit và logic, các cổng khả nghịch từ NOT tới Toffoli, dọn dẹp các bit nháp, các oracle của Phần 2, và phần số học bên trong thuật toán Shor."
keywords: ["bảng chân trị", "XOR", "tính chẵn lẻ", "Landauer", "xoá", "khả nghịch", "hoán vị", "Toffoli", "Fredkin", "SWAP", "rác", "ancilla", "tính ngược", "Bennett", "oracle", "phản hồi pha", "bộ cộng nửa", "số học modulo", "luỹ thừa modulo", "cấp", "Euclid", "ước chung lớn nhất", "cổng T", "Shor", "RSA"]
before: "Biết số nhị phân sẽ có ích. Bài 0.3 cho ma trận unita và Bài 0.4 cho ket của nhiều qubit, dùng ở nửa sau."
objectives:
  - Mô tả hàm Boole bằng bảng chân trị và dựng chúng từ AND, OR, NOT và XOR
  - Giải thích vì sao AND làm mất thông tin, cận Landauer nói gì về việc xoá, và vì sao cổng lượng tử phải khả nghịch
  - Tính toán với các cổng khả nghịch NOT, CNOT, SWAP, Toffoli và Fredkin, và dựng mọi hàm một cách khả nghịch
  - Loại bỏ các bit nháp bằng phương pháp tính, chép, tính ngược của Bennett, và giải thích vì sao các bit còn sót lại phá hỏng giao thoa
  - Viết oracle bit $\ket{x}\ket{y} \mapsto \ket{x}\ket{y \oplus f(x)}$ và suy ra oracle pha bằng phản hồi pha
reading:
  - ref: nielsen-chuang
    where: "Mục 1.4.1, Classical computations on a quantum computer; Mục 3.2.5, Energy and computation; Mục 4.3, Controlled operations"
    why: "Mô phỏng khả nghịch các mạch cổ điển, nguyên lý Landauer và cách dựng của Bennett, cùng cách phân tích chuẩn của cổng Toffoli."
  - ref: mermin-qcs
    where: "Chương 1, Cbits and Qbits"
    why: "Một nhà vật lý trình bày kiên nhẫn về bit cổ điển như trường hợp đặc biệt của qubit, với các phép toán khả nghịch được coi là ma trận ngay từ đầu."
  - ref: landauer-1961
    where: "Bài báo"
    why: "Lập luận rằng một bước bất khả nghịch về logic phải toả nhiệt."
  - ref: bennett-1973
    where: "Bài báo"
    why: "Chứng minh rằng mọi phép tính đều có thể làm cho khả nghịch, bằng cách ghi lại, chép kết quả và hoàn tác bản ghi."
  - ref: berut-2012
    where: "Bài báo"
    why: "Thí nghiệm đo nhiệt lượng khi xoá một bit lưu trong một hạt keo đơn lẻ."
  - ref: gidney-ekera-2021
    where: "Các mục 1 và 2"
    why: "Một ước lượng tài nguyên đầy đủ cho việc phân tích thừa số các số 2048 bit, chủ yếu là số học modulo khả nghịch thuộc loại phác hoạ trong bài này."
quiz:
  - q: "Vì sao cổng AND là bất khả nghịch?"
    options: ["Ba đầu vào khác nhau cho cùng một đầu ra, nên không khôi phục được đầu vào", "Nó tốn nhiều năng lượng hơn các cổng khác", "Nó có hai đầu vào", "Không thể dựng nó từ transistor"]
    answer: 0
    why: "00, 01 và 10 đều cho 0. Thấy đầu ra 0, bạn không biết được đầu vào nào đã tạo ra nó. Một cổng là khả nghịch đúng khi bảng chân trị của nó là song ánh."
  - q: "Cổng Toffoli làm gì với $(a, b, c)$?"
    options: ["$(a, b, a \\oplus b)$", "$(b, a, c)$", "$(a, b, c \\oplus ab)$", "$(a, a \\oplus b, c)$"]
    answer: 2
    why: "Nó lật bit đích $c$ khi cả hai bit điều khiển là 1. Với $c = 0$ nó tính $a \\wedge b$; với $c = 1$ nó tính NAND. Các bit điều khiển đi qua không đổi, và điều đó giữ cho nó khả nghịch."
  - q: "Một thuật toán lượng tử tính $f(x)$ vào một thanh ghi và để lại các bit nháp $g(x)$. Điều gì hỏng?"
    options: ["Các bit nháp rối với $x$ và đóng vai một bản ghi phá huỷ giao thoa giữa các $x$ khác nhau", "Không gì cả, có thể bỏ qua các bit nháp", "Phép tính trở nên bất khả nghịch", "Đáp án bị sai"]
    answer: 0
    why: "Các bit còn sót lại phụ thuộc vào $x$ là một bản ghi đường đi, như trong Bài 1.1: biên độ của các $x$ khác nhau không còn triệt tiêu được nữa. Phép tính ngược của Bennett đặt chúng về 0."
  - q: "$U_f\\ket{x}\\ket{-}$ bằng gì, với oracle $U_f\\ket{x}\\ket{y} = \\ket{x}\\ket{y \\oplus f(x)}$?"
    options: ["$\\ket{x}\\ket{-}$", "$\\ket{x}\\ket{f(x)}$", "$(-1)^{f(x)}\\ket{x}\\ket{-}$", "$\\ket{f(x)}\\ket{-}$"]
    answer: 2
    why: "$\\ket{-}$ là vectơ riêng của NOT với trị riêng $-1$. Khi $f(x) = 1$, bit đích bị lật, điều này nhân trạng thái với $-1$; dấu đó rơi vào $\\ket{x}$. Phản hồi pha này là động cơ của Deutsch–Jozsa và Grover."
  - q: "Phép nhân với 3 modulo 15 có phải là một phép toán khả nghịch trên $\\{0, 1, \\dots, 14\\}$ không?"
    options: ["Có, phép nhân luôn khả nghịch", "Không, vì 3 và 15 có chung thừa số 3", "Có, vì 3 là số nguyên tố", "Chỉ với đầu vào lẻ"]
    answer: 1
    why: "$0 \\times 3$ và $5 \\times 3 = 15$ đều cho 0 modulo 15, nên hai đầu vào va chạm. Phép nhân với $a$ modulo $N$ là một hoán vị đúng khi $\\gcd(a, N) = 1$, và đó là lý do thuật toán Shor kiểm tra ước chung lớn nhất đó trước tiên."
---

Năm 1961, Rolf Landauer, một nhà vật lý ở IBM, đặt câu hỏi các định luật nhiệt động lực học nói gì về tính toán. Câu trả lời của ông liên quan tới việc quên. Mọi bước xoá thông tin, như đặt lại một bit về 0 mà không biết nó đang chứa gì, phải toả ra môi trường xung quanh ít nhất $kT\ln 2$ nhiệt lượng, trong đó $T$ là nhiệt độ và $k$ là hằng số Boltzmann. Ở nhiệt độ phòng, con số đó vào khoảng $3 \times 10^{-21}$ joule, thấp hơn rất nhiều so với mức chip thật toả ra cho mỗi phép toán, nhưng không bằng không. Mười hai năm sau, đồng nghiệp của ông ở IBM là Charles Bennett chứng minh rằng về nguyên tắc có thể tránh được cái giá đó: mọi phép tính đều có thể thực hiện mà không xoá gì, nếu mỗi bước đều chạy ngược được.
{: .lead-in }

Trong nhiều thập kỷ, cận này chỉ là chuyện lý thuyết. Năm 2012, một nhóm ở École normale supérieure de Lyon, cùng các đồng nghiệp ở Đức, lưu một bit trong vị trí của một hạt thuỷ tinh duy nhất được ánh sáng laser giữ ở một trong hai giếng thế, xoá nó thật chậm, và đo nhiệt lượng. Giá trị trung bình hạ xuống tới giá trị của Landauer.

Một máy tính lượng tử sống hoàn toàn ở phía Bennett của ranh giới. Các cổng của nó là unita, như [Bài 0.3](/learn/matrices-and-operators/) đã cho thấy, và mọi ma trận unita đều hoàn tác được. Vì vậy mọi phép tính cổ điển mà một thuật toán lượng tử cần, từ kiểm tra một đáp án ứng viên tới số học modulo của thuật toán Shor, phải được viết thành một mạch khả nghịch trước đã. Bài này cho thấy cách làm, bắt đầu từ bit và cổng logic.

## Bit, cổng logic và bảng chân trị

Một **bit** là 0 hoặc 1; một chuỗi $n$ bit là một trong $2^n$ giá trị. Một **hàm Boole** (Boolean function) đưa chuỗi bit tới chuỗi bit, và được mô tả đầy đủ bằng **bảng chân trị** (truth table) của nó, liệt kê đầu ra cho mọi đầu vào. Các cổng quen thuộc:

| $a$ | $b$ | NOT $a$ | $a$ AND $b$ | $a$ OR $b$ | $a$ XOR $b$ | $a$ NAND $b$ |
|---|---|---|---|---|---|---|
| 0 | 0 | 1 | 0 | 0 | 0 | 1 |
| 0 | 1 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 | 0 | 0 |

AND còn được viết $a \wedge b$ hoặc $ab$, OR là $a \vee b$, NOT là $\bar a$, và XOR là $a \oplus b$, phép cộng modulo 2. Mọi hàm Boole đều dựng được từ AND, OR và NOT: với mỗi hàng của bảng chân trị có đầu ra bằng 1, lấy AND các đầu vào (phủ định những đầu vào bằng 0), rồi lấy OR các kết quả. Riêng NAND cũng đủ, vì NOT, AND và OR đều dựng được từ nó. Một tập cổng dựng được mọi hàm gọi là **phổ dụng** (universal).

Chuỗi bit cũng mã hoá số. Chuỗi $x_{n-1}\dots x_1x_0$ biểu diễn $x = \sum_i x_i2^i$, nên $n$ bit phủ từ $0$ tới $2^n - 1$, và một số $N$ cần khoảng $\log_2 N$ bit. Một môđun RSA 2048 bit có 617 chữ số thập phân. Thuật toán được đo bằng cách chi phí của nó tăng theo $n$, số bit của đầu vào, chứ không theo bản thân con số.

## XOR là công cụ chủ lực của tính toán khả nghịch

Phép hoặc loại trừ cộng các bit mà không nhớ. Các quy tắc của nó khiến nó là công cụ cơ bản của tính toán khả nghịch:

$$ a \oplus 0 = a, \qquad a \oplus 1 = \bar a, \qquad a \oplus a = 0, \qquad a \oplus b = b \oplus a, \qquad (a \oplus b) \oplus c = a \oplus (b \oplus c). $$

Quy tắc thứ ba là quy tắc quan trọng: XOR cùng một giá trị hai lần thì hoàn tác nó. Nếu một thanh ghi chứa $y$ và bạn thay nó bằng $y \oplus f(x)$, làm lại lần nữa sẽ khôi phục $y$. Với chuỗi, $\oplus$ tác động theo từng bit, và **tích trong theo từng bit** (bitwise inner product) $x \cdot y = x_1y_1 \oplus x_2y_2 \oplus \dots$ là tính chẵn lẻ của các vị trí mà cả hai chuỗi đều có số 1. Nó đã xuất hiện trong biến đổi Hadamard của [Bài 0.4](/learn/tensor-products/).

## Những cổng nào làm mất thông tin

::: definition Cổng khả nghịch
Một cổng có $n$ bit vào và $n$ bit ra là **khả nghịch** (reversible) nếu các đầu vào khác nhau luôn cho các đầu ra khác nhau. Khi đó bảng chân trị của nó là một danh sách song ánh, một **hoán vị** (permutation) của $2^n$ chuỗi bit, và luôn khôi phục được đầu vào từ đầu ra.
:::

NOT là khả nghịch. AND thì không: nó có hai đầu vào và một đầu ra, và các đầu vào 00, 01 và 10 đều cho 0. Thấy 0, bạn không nói được đầu vào là gì. Mọi cổng có ít đầu ra hơn đầu vào đều phải gộp một số đầu vào. Trên $n$ bit có $(2^n)!$ cổng khả nghịch, mỗi cổng ứng với một hoán vị; trên 3 bit đó là $8! = 40{,}320$.

Lập luận của Landauer nối điều này với vật lý. Một ô nhớ có thể chứa 0 hoặc 1 và được đặt lại về 0 đi từ hai trạng thái vật lý có thể có xuống còn một. Bản thân các định luật vật lý là khả nghịch ở cấp vi mô, nên sự phân biệt bị mất không thể biến mất: nó phải bị đẩy ra môi trường xung quanh, dưới dạng mất trật tự, tức là nhiệt. Định luật thứ hai của nhiệt động lực học cho mức tối thiểu chính xác.

::: result Cận Landauer
Xoá một bit thông tin ở nhiệt độ $T$ toả ra ít nhất

$$ Q = kT\ln 2 $$

nhiệt lượng. Với $k = 1.380649 \times 10^{-23}$ J/K, con số này là $2.87 \times 10^{-21}$ J ở 300 K, và khoảng $10^{-25}$ J ở 10 milikelvin của một tủ lạnh pha loãng.
:::

Cận này áp dụng cho các bước bất khả nghịch về logic. Một phép tính chỉ gồm các bước khả nghịch về nguyên tắc không có chi phí nhiệt tối thiểu nào cả, và đó là kết quả của Bennett.

## Các cổng khả nghịch: NOT, CNOT, SWAP, Toffoli, Fredkin

| Cổng | Tác động | Ghi chú |
|---|---|---|
| NOT | $a \mapsto \bar a$ | cổng lượng tử $X$ |
| CNOT | $(a, b) \mapsto (a, b \oplus a)$ | lật bit đích khi bit điều khiển là 1; với $b = 0$ nó chép $a$ |
| SWAP | $(a, b) \mapsto (b, a)$ | ba CNOT, đổi chiều xen kẽ |
| Toffoli (CCNOT) | $(a, b, c) \mapsto (a, b, c \oplus ab)$ | lật bit đích khi cả hai bit điều khiển là 1 |
| Fredkin (CSWAP) | $(a, b, c) \mapsto (a, b, c)$ nếu $a = 0$; $(a, c, b)$ nếu $a = 1$ | hoán đổi hai bit khi bit điều khiển là 1; không bao giờ thay đổi số lượng số 1 |

Mỗi cổng này tự hoàn tác chính nó: áp dụng hai lần sẽ trả lại đầu vào.

**Cổng Toffoli**, do Tommaso Toffoli giới thiệu năm 1980, là cổng then chốt, vì nó phổ dụng cho tính toán khả nghịch. Cố định một số bit của nó cho ra các cổng bất khả nghịch như trường hợp đặc biệt, với các bit thừa được giữ lại:

- với $c = 0$: $(a, b, 0) \mapsto (a, b, ab)$, phép AND của $a$ và $b$;
- với $c = 1$: $(a, b, 1) \mapsto (a, b, \overline{ab})$, NAND;
- với $a = b = 1$: $c \mapsto \bar c$, NOT;
- với $a = 1$: $(1, b, c) \mapsto (1, b, c \oplus b)$, CNOT, mà với $c = 0$ tạo ra một bản chép của $b$.

Vì NAND và phép chép là đủ để dựng mọi mạch, các cổng Toffoli cộng với một nguồn bit đặt sẵn ở 0 hoặc 1 có thể tính mọi thứ. Các bit được chuẩn bị ở một trạng thái cố định để hỗ trợ phép tính gọi là **ancilla** (bit phụ trợ).

**Cổng Fredkin**, của Edward Fredkin, cũng phổ dụng, và nó bảo toàn số lượng số 1, như thể các bit là những hạt được di chuyển nhưng không bao giờ được tạo ra hay huỷ đi. Fredkin và Toffoli phát triển ý tưởng này thành "logic bảo toàn" năm 1982.

<figure class="wg-fig">
<div class="wg" data-widget="reversible"><p class="wg-alt">Mạch khả nghịch tương tác. Các dây chạy từ trái sang phải với các cổng NOT, CNOT và Toffoli trên đó, và một menu cài sẵn chọn AND bằng một Toffoli, OR từ các NOT và một Toffoli, SWAP từ ba CNOT, một bộ cộng nửa, và cách dựng tính, chép, tính ngược cho phép AND của ba bit. Nhấn vào một bit đầu vào để lật nó, và giá trị trên mọi dây sau mọi cổng được hiển thị. Một bảng chân trị liệt kê mọi đầu vào cùng đầu ra của nó, xác nhận rằng không có hai đầu vào nào chung đầu ra. Một công tắc bỏ bước tính ngược để bit nháp bị bỏ lại chứa rác.</p></div>
<figcaption><b>Tự thử.</b> Mở bộ cộng nửa và đi qua cả bốn đầu vào: dây nào chứa tổng và dây nào chứa số nhớ? Sau đó mở phép AND ba bit, lật các đầu vào, và xem dây nháp trở về 0 ở cuối. Tắt bước tính ngược và xem dây nháp bị bỏ lại chứa gì.</figcaption>
</figure>

## Rác, và cách Bennett dọn dẹp nó

Thay mọi cổng của một mạch thông thường bằng phiên bản Toffoli của nó, bạn được một mạch khả nghịch cho cùng hàm. Nó cần các ancilla, và ở cuối chúng không còn chứa 0: chúng chứa các giá trị trung gian, gọi là **rác** (garbage), phụ thuộc vào đầu vào. Mạch khả nghịch tính

$$ (x, 0, 0) \longmapsto (x, g(x), f(x)), $$

với đáp án $f(x)$ và rác $g(x)$. Với máy tính cổ điển, rác chỉ là bừa bộn. Với máy tính lượng tử, nó là chí mạng, và lý do là đầu dò đường đi của [Bài 1.1](/learn/the-qubit/). Một thuật toán lượng tử chạy mạch của nó trên một chồng chập của nhiều đầu vào $x$ cùng lúc, và cần biên độ của các $x$ khác nhau giao thoa sau đó. Nếu rác $g(x)$ còn lại, mỗi $x$ bị gắn với một trạng thái rác khác nhau, một bản ghi xem $x$ nào đã được lấy, và biên độ của các $x$ khác nhau không còn triệt tiêu hay tăng cường nhau được nữa. Không ai cần nhìn vào rác thì điều này mới xảy ra.

::: result Tính, chép, tính ngược của Bennett
1. **Tính** (compute): chạy mạch khả nghịch, $(x, 0, 0, 0) \mapsto (x, g(x), f(x), 0)$.
2. **Chép** (copy): dùng CNOT chép đáp án vào một thanh ghi mới, $\mapsto (x, g(x), f(x), f(x))$.
3. **Tính ngược** (uncompute): chạy ngược bước 1, $\mapsto (x, 0, 0, f(x))$.

Các ancilla trở về 0, và chỉ còn đầu vào và đáp án. Chi phí vào khoảng gấp đôi số cổng của mạch ban đầu, cộng thêm thanh ghi phụ.
:::

Phép AND ba bit trong công cụ cho thấy phương pháp này ở dạng thu nhỏ: một Toffoli đặt $a \wedge b$ lên một dây nháp, một Toffoli thứ hai đặt $(a \wedge b) \wedge c$ lên đầu ra, và một Toffoli thứ ba, giống hệt cái đầu tiên, đặt lại dây nháp về 0.

## Từ mạch khả nghịch tới cổng lượng tử

Một cổng khả nghịch hoán vị các chuỗi bit. Viết thành một ma trận tác động lên các trạng thái cơ sở $\ket{x}$, một hoán vị có đúng một số 1 trên mỗi hàng và mỗi cột, và các cột của nó là những vectơ cơ sở khác nhau, nên chúng trực chuẩn: mọi ma trận hoán vị đều unita. Vậy NOT, CNOT, SWAP, Toffoli và Fredkin đều là cổng lượng tử, và mọi mạch cổ điển khả nghịch đều là một mạch lượng tử. Ma trận của cổng Toffoli là ma trận đơn vị $8 \times 8$ với hai hàng cuối hoán đổi cho nhau.

Trên một chồng chập, một mạch khả nghịch tác động lên mọi trạng thái cơ sở cùng lúc, theo tính tuyến tính: $\sum_x\alpha_x\ket{x}\ket{0} \mapsto \sum_x\alpha_x\ket{x}\ket{f(x)}$. Điều này đôi khi được gọi là song song lượng tử. Một phép đo vẫn chỉ trả về một $x$ cùng $f(x)$ của nó, và Bài 2.1 cho thấy một thuật toán phải làm gì thêm để hưởng lợi từ đó.

::: definition Oracle bit
Với mọi hàm $f: \{0,1\}^n \to \{0,1\}^m$, **oracle** $U_f$ tác động lên một thanh ghi đầu vào và một thanh ghi đầu ra theo

$$ U_f\ket{x}\ket{y} = \ket{x}\ket{y \oplus f(x)}. $$
:::

$U_f$ khả nghịch ngay cả khi $f$ không khả nghịch, vì đầu vào được giữ lại và phép XOR có thể hoàn tác: áp dụng $U_f$ hai lần cho $y \oplus f(x) \oplus f(x) = y$. Vậy $U_f$ là nghịch đảo của chính nó và là unita với mọi $f$. Với $y = 0$ nó ghi $f(x)$ vào một thanh ghi sạch.

::: result Phản hồi pha
Đặt qubit đầu ra của một oracle một bit ở $\ket{-} = \frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$. Khi đó

$$ U_f\ket{x}\ket{-} = \frac{1}{\sqrt2}\ket{x}\left(\ket{f(x)} - \ket{1 \oplus f(x)}\right) = (-1)^{f(x)}\ket{x}\ket{-}. $$

Qubit đầu ra không đổi, và giá trị $f(x)$ đã trở thành một dấu trên đầu vào.
:::

Ngoặc là $\ket{0} - \ket{1}$ khi $f(x) = 0$ và $\ket{1} - \ket{0}$ khi $f(x) = 1$: lật $\ket{-}$ nhân nó với $-1$, vì $\ket{-}$ là vectơ riêng của $X$ với trị riêng $-1$ ([Bài 0.3](/learn/matrices-and-operators/)). Dấu đó khi đó nằm trên $\ket{x}$, nơi giao thoa có thể dùng tới nó. Các thuật toán của Deutsch và Jozsa, Bernstein và Vazirani, và Grover (Bài 2.1, 2.2 và 2.6) đều bắt đầu theo cách này.

## Số học, một cách khả nghịch

Cộng hai bit cho một bit tổng, $a \oplus b$, và một bit nhớ, $ab$. Một Toffoli và một CNOT tính cả hai một cách khả nghịch:

$$ (a, b, 0) \xrightarrow{\text{Toffoli}} (a, b, ab) \xrightarrow{\text{CNOT } a \to b} (a, a \oplus b, ab). $$

**Bộ cộng nửa** (half adder) này là viên gạch cơ bản của phép cộng khả nghịch. Nối các khối như vậy dọc theo các bit của hai số, chuyển số nhớ từ mỗi vị trí sang vị trí tiếp theo, cho một **bộ cộng nhớ nối tiếp** (ripple-carry adder) tính $\ket{x}\ket{y} \mapsto \ket{x}\ket{x + y}$ với số cổng Toffoli tỉ lệ với $n$. Phép cộng tại chỗ là khả nghịch vì phép trừ hoàn tác nó.

Thuật toán Shor cần số học **modulo** $N$: $a \bmod N$ là phần dư sau khi chia cho $N$, nên các số quay vòng sau $N - 1$, như giờ trên mặt đồng hồ. Hai sự thật gánh phần lớn sức nặng.

- **Phép nhân với $a$ modulo $N$ là khả nghịch đúng khi $\gcd(a, N) = 1$**, tức là khi $a$ và $N$ không có thừa số chung. Khi đó nó hoán vị $\{0, \dots, N - 1\}$ và có nghịch đảo. Nếu chúng có thừa số chung, hai đầu vào va chạm: $3 \times 0$ và $3 \times 5$ đều bằng 0 modulo 15.
- **Luỹ thừa modulo** (modular exponentiation) $a^x \bmod N$ được tính bằng bình phương lặp. Viết $x = \sum_i x_i2^i$; khi đó $a^x = \prod_i\left(a^{2^i}\right)^{x_i}$, một tích $n$ thừa số, mỗi thừa số được bật bởi một bit của $x$. Mỗi thừa số là một phép nhân modulo có điều khiển. Với phép nhân kiểu phổ thông, toàn bộ tốn cỡ $n^3$ cổng.

::: example Chu trình bên trong thuật toán Shor
Nhân với 7 modulo 15, bắt đầu từ 1: $1 \to 7 \to 49 \bmod 15 = 4 \to 28 \bmod 15 = 13 \to 91 \bmod 15 = 1$. Dãy lặp lại sau mỗi 4 bước; 4 là **cấp** (order) của 7 modulo 15. Vì cấp là số chẵn, $7^2 - 1 = 48$ và $7^2 + 1 = 50$ đáng để kiểm tra thừa số chung với 15, và quả thật $\gcd(48, 15) = 3$ và $\gcd(50, 15) = 5$. Tìm cấp là bước khó, và phép biến đổi Fourier lượng tử của Bài 2.3 làm việc đó. Ước chung lớn nhất được tìm theo cách cổ điển bằng **thuật toán Euclid**: thay cặp $(m, n)$ bằng $(n, m \bmod n)$ cho tới khi phần dư bằng 0, như trong $(48, 15) \to (15, 3) \to (3, 0)$.
:::

## Tính chi phí

Hai cách đo chi phí xuất hiện xuyên suốt khoá học.

**Tốc độ tăng trưởng.** Ta viết $f(n) = O(g(n))$ khi $f(n) \le Cg(n)$ với một hằng số $C$ nào đó và mọi $n$ đủ lớn: $f$ tăng không nhanh hơn $g$. Chi phí tăng như $n$, $n^2$ hay $n^3$ là **đa thức** (polynomial) và được coi là hiệu quả. Chi phí tăng như $2^n$ là **hàm mũ** (exponential) và không được coi là hiệu quả:

| $n$ | $n^2$ | $n^3$ | $2^n$ |
|---|---|---|---|
| 10 | 100 | 1,000 | 1,024 |
| 100 | $10^4$ | $10^6$ | khoảng $1.3 \times 10^{30}$ |
| 1,000 | $10^6$ | $10^9$ | khoảng $10^{301}$ |

**Số cổng.** Trên phần cứng đã có sửa lỗi, các cổng không đắt như nhau. Cổng Toffoli không phải phép toán gốc: cách phân tích chuẩn thành các cổng mà mã sửa lỗi hỗ trợ dùng sáu CNOT, hai Hadamard và bảy cổng $T$ hoặc $T^\dagger$, và các cổng $T$ là những cổng đắt, Bài 4.11. Vì vậy các ước lượng tài nguyên đếm số Toffoli, hoặc số cổng $T$, làm đơn vị tiền tệ chính, Bài 2.12.

::: pitfall "CNOT chép được, nên qubit chép được"
CNOT với bit đích ở $\ket{0}$ chép $\ket{0}$ và $\ket{1}$. Trên $\alpha\ket{0} + \beta\ket{1}$, nó cho $\alpha\ket{00} + \beta\ket{11}$, một trạng thái rối. Hai bản sao sẽ là $(\alpha\ket{0} + \beta\ket{1})^{\otimes 2}$, có một số hạng $\ket{01}$ với biên độ $\alpha\beta$. Định lý không sao chép, Bài 1.7, cho thấy không cổng nào chép được các chồng chập chưa biết.
:::

::: pitfall "Oracle cần một hàm khả nghịch"
$U_f\ket{x}\ket{y} = \ket{x}\ket{y \oplus f(x)}$ khả nghịch với mọi $f$, vì nó giữ lại $x$. Bản thân hàm có thể là nhiều-một, như trong bài toán của Simon và của Shor, nơi sự lặp lại trong $f$ chính là thứ thuật toán đi tìm.
:::

::: pitfall "Phép đo và đặt lại chỉ là thêm vài cổng"
Chúng là những phép toán bất khả nghịch duy nhất trong một máy tính lượng tử. Một phép đo biến một chồng chập thành một kết quả, và một phép đặt lại xoá một qubit, về nguyên tắc phải trả cái giá Landauer. Sửa lỗi, Phần 4, đo và đặt lại các qubit hỗ trợ hết lần này tới lần khác: đó là cách máy bơm ra ngoài sự mất trật tự mà nhiễu đưa vào.
:::

::: lab Chi phí phân tích thừa số chủ yếu là số học khả nghịch
Năm 2019, Craig Gidney và Martin Ekerå ước lượng những gì cần có để phân tích thừa số một số RSA 2048 bit bằng thuật toán Shor trên một máy dùng mã bề mặt, giả định tỉ lệ lỗi cổng vật lý 0.1% và chu kỳ sửa lỗi một micro giây. Đáp án của họ là khoảng 8 giờ trên 20 triệu qubit có nhiễu, công bố trên tạp chí Quantum năm 2021. Phần lớn phép tính là luỹ thừa modulo, dựng từ các phép cộng và nhân khả nghịch như ở trên, với các cổng loại Toffoli là phần đắt đỏ. Tháng 5 năm 2025, Gidney đăng một bản tiền ấn phẩm giữ nguyên các giả định phần cứng và dùng các kỹ thuật mới hơn, ước lượng chưa tới một tuần trên chưa tới một triệu qubit có nhiễu. Bài 7.3 đặt các ước lượng này cạnh phần cứng hiện nay.
:::

## Tóm tắt

- Một hàm Boole là một bảng chân trị. AND, OR và NOT, hoặc riêng NAND, dựng được mọi hàm như vậy.
- Một cổng là khả nghịch khi bảng chân trị của nó là song ánh: một hoán vị của các chuỗi bit. AND không khả nghịch.
- Landauer: xoá một bit toả ra ít nhất $kT\ln 2$ nhiệt lượng. Các bước khả nghịch không có chi phí tối thiểu.
- Toffoli, $(a, b, c) \mapsto (a, b, c \oplus ab)$, là phổ dụng cho tính toán khả nghịch khi có ancilla.
- Mạch khả nghịch để lại rác; tính, chép, tính ngược loại bỏ nó. Trong máy tính lượng tử, rác phá huỷ giao thoa.
- Ma trận hoán vị là unita, nên mạch khả nghịch là mạch lượng tử.
- Oracle $U_f\ket{x}\ket{y} = \ket{x}\ket{y \oplus f(x)}$ là unita với mọi $f$; với $\ket{-}$ làm qubit đích, nó cho $(-1)^{f(x)}\ket{x}$.
- Phép nhân với $a$ modulo $N$ khả nghịch khi và chỉ khi $\gcd(a, N) = 1$; luỹ thừa modulo tốn $O(n^3)$ cổng với các phương pháp phổ thông.

## Tra cứu nhanh

| Khái niệm | Công thức |
|---|---|
| Quy tắc XOR | $a\oplus 0 = a$, $\ a \oplus a = 0$, $\ a \oplus 1 = \bar a$ |
| Tích trong theo từng bit | $x\cdot y = \bigoplus_i x_iy_i$ |
| Giá trị nhị phân | $x = \sum_i x_i2^i$; $N$ cần $\lceil\log_2(N+1)\rceil$ bit |
| Cổng khả nghịch | một hoán vị của $\{0,1\}^n$; có $(2^n)!$ cổng như vậy |
| Cận Landauer | $Q \ge kT\ln 2 \approx 2.87\times10^{-21}$ J ở 300 K |
| CNOT | $(a, b) \mapsto (a, a\oplus b)$ |
| Toffoli | $(a, b, c)\mapsto(a, b, c\oplus ab)$; AND khi $c = 0$ |
| Fredkin | hoán đổi $b, c$ nếu $a = 1$ |
| SWAP | ba CNOT, đổi chiều xen kẽ |
| Bennett | $(x,0,0,0)\to(x,g,f,0)\to(x,g,f,f)\to(x,0,0,f)$ |
| Oracle bit | $U_f\ket{x}\ket{y} = \ket{x}\ket{y\oplus f(x)}$, $\ U_f^2 = I$ |
| Phản hồi pha | $U_f\ket{x}\ket{-} = (-1)^{f(x)}\ket{x}\ket{-}$ |
| Bộ cộng nửa | $(a, b, 0)\mapsto(a, a\oplus b, ab)$ |
| Nhân modulo | khả nghịch khi và chỉ khi $\gcd(a, N) = 1$ |
| Luỹ thừa modulo | $a^x = \prod_i(a^{2^i})^{x_i}$, $O(n^3)$ cổng |
| Chi phí Toffoli | 6 CNOT, 2 H, 7 T hoặc T† (phân tích chuẩn) |

## Bài tập

::: exercise 1 · Khởi động
Viết bảng chân trị của $a \oplus b \oplus c$. Như một hàm từ ba bit tới một bit, nó có khả nghịch không? Cổng khả nghịch nào tính nó vào một bit thứ tư ban đầu bằng 0?

::: solution
Đầu ra bằng 1 khi có một số lẻ đầu vào bằng 1: với 001, 010, 100 và 111. Nó ánh xạ tám đầu vào tới hai đầu ra, nên không thể khả nghịch. Ba CNOT, lần lượt từ $a$, $b$ và $c$ lên một bit thứ tư đặt ở 0, tính nó trong khi giữ các đầu vào: $(a, b, c, 0) \mapsto (a, b, c, a\oplus b\oplus c)$.
:::
:::

::: exercise 2 · Khởi động
Theo dõi $(a, b)$ qua CNOT từ $a$ sang $b$, rồi CNOT từ $b$ sang $a$, rồi CNOT từ $a$ sang $b$, và chứng minh kết quả là một phép hoán đổi.

::: solution
$(a, b) \to (a, a\oplus b) \to (a \oplus (a\oplus b), a\oplus b) = (b, a\oplus b) \to (b, (a \oplus b)\oplus b) = (b, a)$.
:::
:::

::: exercise 3 · Khởi động
Chứng minh rằng một Toffoli với bit đích đặt ở 1 tính NAND, và với bit điều khiển thứ nhất đặt ở 1 nó hoạt động như một CNOT.

::: solution
$(a, b, 1) \mapsto (a, b, 1 \oplus ab) = (a, b, \overline{ab})$, tức NAND. $(1, b, c) \mapsto (1, b, c \oplus 1 \cdot b) = (1, b, c\oplus b)$, một CNOT từ $b$ sang $c$.
:::
:::

::: exercise 4 · Cốt lõi
Dựng $a \vee b$ một cách khả nghịch từ các cổng NOT và một Toffoli, đưa $a$ và $b$ về giá trị ban đầu. Dùng $a \vee b = \overline{\bar a \wedge \bar b}$.

::: solution
NOT $a$, NOT $b$, Toffoli lên $c = 0$ (giờ $c = \bar a\bar b$), NOT $c$ (giờ $c = a \vee b$), rồi lại NOT $a$ và NOT $b$ để khôi phục chúng. Năm NOT và một Toffoli; lựa chọn OR cài sẵn trong công cụ chính là mạch này.
:::
:::

::: exercise 5 · Cốt lõi
Kiểm tra phản hồi pha riêng cho $f(x) = 0$ và $f(x) = 1$. Sau đó chứng minh rằng nếu thay vào đó qubit đích ở $\ket{+}$, oracle hoàn toàn không làm gì.

::: solution
Với $f(x) = 0$, $U_f$ giữ nguyên $\ket{x}\ket{-}$. Với $f(x) = 1$, nó lật qubit đích, $\ket{0} - \ket{1} \to \ket{1} - \ket{0}$, cho $-\ket{x}\ket{-}$. Gộp lại, $(-1)^{f(x)}\ket{x}\ket{-}$. Với $\ket{+}$, lật cho $\ket{1} + \ket{0} = \ket{0} + \ket{1}$, không đổi, nên $U_f\ket{x}\ket{+} = \ket{x}\ket{+}$ với mọi $f$: $\ket{+}$ có trị riêng $+1$ đối với $X$ và không có gì phản hồi lại.
:::
:::

::: exercise 6 · Cốt lõi
Liệt kê các luỹ thừa của 2 modulo 15 và tìm cấp của 2. Phép nhân với 2 modulo 15 có khả nghịch không? Phép nhân với 6 thì sao?

::: solution
$2, 4, 8, 16 \bmod 15 = 1$: cấp là 4. Vì $\gcd(2, 15) = 1$, nhân với 2 hoán vị $\{0, \dots, 14\}$ và là khả nghịch. $\gcd(6, 15) = 3$, nên nhân với 6 thì không: $6 \times 0 = 0$ và $6 \times 5 = 30 \equiv 0$.
:::
:::

::: exercise 7 · Thử thách
Tính cận Landauer ở 300 K và ở 10 mK. Một máy tính xoá $10^{20}$ bit mỗi giây ở nhiệt độ phòng: lượng nhiệt tối thiểu nó toả ra là bao nhiêu?

::: solution
$kT\ln 2 = 1.380649\times10^{-23} \times 300 \times 0.693 \approx 2.87\times10^{-21}$ J ở 300 K, và $1.380649\times10^{-23}\times0.01\times0.693 \approx 9.6\times10^{-26}$ J ở 10 mK. Với $10^{20}$ lần xoá mỗi giây ở 300 K, mức tối thiểu là $2.87\times10^{-21}\times10^{20} \approx 0.29$ W.
:::
:::

::: exercise 8 · Thử thách
Dùng các Toffoli và ancilla sạch, tính $a \wedge b \wedge c \wedge d$ vào một bit đầu ra và đưa mọi ancilla về 0. Bạn cần bao nhiêu Toffoli và bao nhiêu ancilla? Tổng quát hoá cho $n$ bit đầu vào.

::: solution
Toffoli $a, b \to t_1$; Toffoli $t_1, c \to t_2$; Toffoli $t_2, d \to$ đầu ra; rồi hoàn tác: Toffoli $t_1, c \to t_2$ và Toffoli $a, b \to t_1$. Năm Toffoli và hai ancilla. Với $n$ bit: $n - 2$ ancilla và $2(n - 2) + 1 = 2n - 3$ Toffoli.
:::
:::
