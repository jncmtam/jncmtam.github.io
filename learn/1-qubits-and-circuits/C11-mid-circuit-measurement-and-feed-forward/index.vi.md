---
title: Đo giữa mạch và điều khiển tiến
dek: "Năm 2004, hai nhóm dịch chuyển trạng thái của một ion bẫy sang một ion khác, và lần đầu tiên nó thành công ở mọi lần chạy: cỗ máy đo hai ion ở giữa chừng và hiệu chỉnh ion thứ ba trong lúc ion đó chờ. Đo ở giữa mạch và hành động theo kết quả giờ là cách dịch chuyển lượng tử, sửa lỗi và cổng T vận hành. Bài này đưa ra quy tắc đo một phần của thanh ghi, cho thấy khi nào có thể dời phép đo về cuối và vì sao các cỗ máy vẫn đo sớm, và dựng một cổng T từ một trạng thái ma thuật cùng một quyết định."
keywords: ["đo giữa mạch", "điều khiển tiến", "feed-forward", "mạch động", "cổng điều khiển cổ điển", "đo một phần", "nguyên lý trì hoãn phép đo", "đặt lại qubit", "tiêm trạng thái ma thuật", "cổng T", "khung Pauli", "giải mã thời gian thực", "độ trễ", "tồn đọng"]
before: "Bài 1.3 cho phép đo, Bài 1.8 cho dịch chuyển lượng tử và các phép hiệu chỉnh của nó, và Bài 1.10 cho cổng T và lý do nó đắt."
objectives:
  - Tính xác suất kết quả và trạng thái còn lại khi đo một qubit trong nhiều qubit
  - Đọc và viết mạch có cổng điều khiển cổ điển, và phát biểu cùng chứng minh nguyên lý trì hoãn phép đo
  - Dựng một cổng T từ một trạng thái ma thuật, một CNOT, một phép đo và một cổng S có điều kiện
  - Giải thích vì sao các phép hiệu chỉnh phải được quyết định trước cổng T tiếp theo, và điều đó đòi hỏi gì ở phần cứng cổ điển
reading:
  - ref: nielsen-chuang
    where: "Mục 4.4, Measurement; Mục 10.6, the fault-tolerant pi/8 gate"
    why: "Các nguyên lý trì hoãn phép đo và phép đo ngầm, và cổng T chịu lỗi dựng từ một trạng thái ma thuật."
  - ref: riebe-2004
    where: "Bài báo"
    why: "Dịch chuyển lượng tử giữa các ion canxi với phép hiệu chỉnh được tác động trong mỗi lần chạy."
  - ref: barrett-2004
    where: "Bài báo"
    why: "Thí nghiệm song hành với ion beryli ở NIST, in trong cùng số tạp chí."
  - ref: corcoles-2021
    where: "Bài báo"
    why: "Mạch động trên một bộ xử lý siêu dẫn: ước lượng pha chạy theo kiểu thích nghi, mỗi phép đo quyết định một cổng về sau."
  - ref: ryan-anderson-2021
    where: "Các mục I và II"
    why: "Một qubit logic được sửa lỗi lặp lại trong thời gian thực trên một máy ion bẫy, với các phép đo giữa mạch và phép toán có điều kiện."
  - ref: brown-2026
    where: "Bản tiền ấn phẩm"
    why: "Bảy bước T có quyết định của một cổng Toffoli logic, được giải mã trên GPU, mô tả trong bài viết GPU-in-the-loop."
quiz:
  - q: "Trạng thái $\\frac{1}{\\sqrt3}(\\ket{00} + \\ket{01} + \\ket{10})$ được đo qubit đầu tiên, với kết quả 0. Trạng thái sau đó là gì?"
    options: ["$\\ket{0}\\ket{+}$", "$\\ket{00}$", "$\\frac{1}{\\sqrt3}(\\ket{00} + \\ket{01})$", "$\\ket{0}\\ket{1}$"]
    answer: 0
    why: "Giữ các số hạng có qubit đầu bằng 0, $\\ket{00} + \\ket{01}$, rồi chuẩn hoá: $\\ket{0}\\otimes\\frac{1}{\\sqrt2}(\\ket{0} + \\ket{1}) = \\ket{0}\\ket{+}$. Xác suất của kết quả này là $\\frac23$."
  - q: "Theo nguyên lý trì hoãn phép đo, một phép đo theo sau là một cổng được điều khiển bởi kết quả của nó có thể được thay bằng gì?"
    options: ["Một cổng có điều khiển lượng tử, với phép đo dời về cuối", "Không gì cả: hai cách không bao giờ khớp", "Hai phép đo", "Một cổng SWAP"]
    answer: 0
    why: "Cả hai phiên bản cho cùng xác suất kết quả và cùng trạng thái cuối, vì cổng có điều khiển tác động theo từng nhánh đúng như quyết định cổ điển."
  - q: "Trong cổng T dựng từ một trạng thái ma thuật, phép đo cho 1. Điều gì phải xảy ra tiếp theo?"
    options: ["Không gì cả: đầu ra đã là $T\\ket{\\psi}$", "Tác động X lên qubit dữ liệu", "Làm lại từ đầu với một trạng thái ma thuật mới", "Tác động S lên qubit dữ liệu, vì nó đang giữ $T^\\dagger\\ket{\\psi}$ sai khác pha"]
    answer: 3
    why: "Kết quả 1 để lại $T^\\dagger\\ket{\\psi}$, và $S\\,T^\\dagger = T$. Cả hai kết quả xảy ra với xác suất $\\frac12$, bất kể $\\ket{\\psi}$ là gì."
  - q: "Vì sao phép hiệu chỉnh S của một bước T phải được tác động trước bước T tiếp theo?"
    options: ["Cổng S chỉ được phép ở đầu mạch", "Trạng thái ma thuật hết hạn sau một bước", "Bị đẩy qua một cổng T về sau, một phép hiệu chỉnh Clifford biến thành một cổng nằm ngoài tập Clifford, mà chính nó lại cần cổng T", "Vì S và T không giao hoán"]
    answer: 2
    why: "Các phép hiệu chỉnh Clifford có thể được viết lại khi đi qua các cổng Clifford, nhưng $T C T^\\dagger$ nói chung không phải cổng Clifford. S và T có giao hoán; chính các cổng nằm giữa các bước T mới gây rắc rối."
  - q: "Một bộ giải mã trung bình xử lý mỗi vòng phép đo lâu hơn thời gian cỗ máy tạo ra vòng đó. Điều gì xảy ra?"
    options: ["Không gì cả, nếu phép tính đủ ngắn để bỏ qua", "Các câu trả lời kém chính xác hơn", "Cỗ máy tăng tốc để bù lại", "Phần tồn đọng tăng không giới hạn, và phép tính chậm lại theo tốc độ của bộ giải mã hoặc đứng lại"]
    answer: 3
    why: "Mỗi vòng thêm vào nhiều việc hơn lượng bộ giải mã xử lý được, nên độ trễ của nó tăng theo độ dài phép tính. Thông lượng cũng phải theo kịp, không chỉ độ trễ."
---

Tháng 6 năm 2004, tạp chí *Nature* in hai bài báo cạnh nhau với nhan đề gần như giống hệt. Ở Innsbruck, nhóm của Rainer Blatt dịch chuyển trạng thái của một ion canxi sang một ion khác, và ở NIST tại Boulder, nhóm của David Wineland làm điều tương tự với ion beryli. Bảy năm trước đó, lần dịch chuyển photon đầu tiên chỉ thành công ở một phần tư số lần chạy, và không có phép hiệu chỉnh nào được tác động (Bài 1.8). Các thí nghiệm với ion thành công ở mọi lần chạy. Ở giữa mỗi lần chạy, cỗ máy đo hai trong ba ion, chuyển kết quả tới hệ thống điều khiển, và tác động phép hiệu chỉnh tương ứng lên ion thứ ba trong khi ion đó vẫn còn giữ trạng thái.
{: .lead-in }

Cả hai nhóm đều vượt mức 2/3 mà mọi phương pháp không dùng rối lượng tử có thể đạt: Innsbruck báo cáo độ trung thực 75%, NIST 78%. Phần đại số là của Bài 1.8. Phần khó là mọi thứ xung quanh nó. Đọc một ion nghĩa là khiến nó phát sáng, và ion đang giữ trạng thái không được bị ánh sáng đó làm xáo trộn, cũng không được mất trạng thái trong lúc kết quả đang được xử lý.

Đo ở giữa mạch và hành động theo kết quả, gọi là **đo giữa mạch** (mid-circuit measurement) và **điều khiển tiến** (feed-forward), giờ là một tính năng tiêu chuẩn của máy tính lượng tử, thường được gọi là mạch động (dynamic circuits). Bài này trình bày quy tắc đo một phần của thanh ghi, khi nào có thể dời phép đo về cuối, cách tạo một cổng T từ một phép đo và một quyết định, và vì sao quyết định đó có hạn chót.

## Đo một qubit trong nhiều qubit

Bài 1.3 đã đo một qubit đơn lẻ. Khi một qubit thuộc về một thanh ghi lớn hơn, hãy nhóm các số hạng của trạng thái theo giá trị của qubit đó.

::: result Đo một phần của thanh ghi
Viết trạng thái của nhiều qubit dưới dạng $\ket{0} \otimes \ket{\alpha} + \ket{1} \otimes \ket{\beta}$, trong đó $\ket{\alpha}$ và $\ket{\beta}$ là các trạng thái chưa chuẩn hoá của các qubit còn lại. Đo qubit đầu tiên cho 0 với xác suất $\langle \alpha | \alpha \rangle$ và để lại $\ket{0} \otimes \ket{\alpha} / \sqrt{\langle \alpha | \alpha \rangle}$, và cho 1 với xác suất $\langle \beta | \beta \rangle$ và để lại $\ket{1} \otimes \ket{\beta} / \sqrt{\langle \beta | \beta \rangle}$.
:::

Các qubit còn lại không bị đo. Chúng giữ nguyên chồng chập có trong nhánh của mình, và phép tính có thể tiếp tục với chúng.

::: example Đo qubit đầu tiên trong hai qubit
Lấy $\frac{1}{\sqrt3}(\ket{00} + \ket{01} + \ket{10})$ và nhóm thành $\ket{0} \otimes \frac{1}{\sqrt3}(\ket{0} + \ket{1}) + \ket{1} \otimes \frac{1}{\sqrt3}\ket{0}$. Kết quả là 0 với xác suất $\frac13 + \frac13 = \frac23$, để lại $\ket{0}\ket{+}$, và là 1 với xác suất $\frac13$, để lại $\ket{10}$. Sau kết quả 0, qubit thứ hai ở trạng thái chồng chập, và một cổng H về sau sẽ biến nó thành $\ket{0}$ một cách chắc chắn.
:::

## Hành động theo kết quả

Một **cổng điều khiển cổ điển** (classically controlled gate) được tác động hay không tuỳ vào một bit đã đo. Sơ đồ mạch vẽ bit đã đo thành một đường đôi chạy từ đồng hồ đo tới cổng. Dịch chuyển lượng tử, Bài 1.8, là ví dụ tiêu chuẩn: Bob tác động X nếu bit thứ hai của Alice bằng 1 và Z nếu bit thứ nhất của cô bằng 1.

Ứng dụng đơn giản nhất là **đặt lại** (reset). Đo một qubit, và tác động X nếu kết quả bằng 1. Dù qubit đã giữ gì, giờ nó giữ $\ket{0}$, sẵn sàng được dùng lại. Không cổng unita nào tự làm được điều này, vì một phép unita là khả nghịch còn việc đặt lại đưa mọi trạng thái về cùng một trạng thái. Phép đo mang thông tin đi vào một bit cổ điển, và đó là điều khiến việc đặt lại trở nên khả thi.

## Có thể dời phép đo về cuối

Một phép đo theo sau là một cổng điều khiển cổ điển trông khác với mọi thứ trong các bài trước. Thực ra không khác, theo nghĩa sau đây.

::: result Nguyên lý trì hoãn phép đo
Đo một qubit rồi tác động $U$ lên các qubit khác nếu kết quả bằng 1 cho cùng xác suất kết quả và cùng trạng thái cuối như việc tác động controlled-$U$, với qubit đó làm điều khiển, rồi đo nó ở cuối.
:::

Chứng minh chính là quy tắc ở trên. Viết trạng thái dưới dạng $\ket{0} \otimes \ket{\alpha} + \ket{1} \otimes \ket{\beta}$. Cổng có điều khiển cho $\ket{0} \otimes \ket{\alpha} + \ket{1} \otimes U\ket{\beta}$. Giờ đo qubit điều khiển cho 0 với xác suất $\langle \alpha | \alpha \rangle$ và để lại $\ket{0} \otimes \ket{\alpha}$ đã chuẩn hoá, và cho 1 với xác suất $\langle \beta | \beta \rangle$, vì $U$ giữ nguyên độ dài, và để lại $\ket{1} \otimes U\ket{\beta}$ đã chuẩn hoá. Đo trước rồi quyết định cho kết quả y hệt.

Vậy điều khiển tiến không giúp một mạch tính được điều gì mới. Các cỗ máy đo sớm vì những lý do khác.

- **Khoảng cách.** Qubit của Bob trong dịch chuyển lượng tử có thể ở xa qubit của Alice. Một cổng có điều khiển cần các qubit ở cạnh nhau; một bit cổ điển có thể đi bất kỳ khoảng cách nào qua một đường truyền thông thường.
- **Ít qubit hơn.** Một qubit đã đo có thể được đặt lại và dùng lại. Một số thuật toán, như dạng lặp của ước lượng pha, chủ đề của Bài 2.4, dùng một qubit phụ nhiều lần thay vì nhiều qubit phụ mỗi cái một lần.
- **Xử lý cổ điển.** Sửa lỗi đo các qubit phụ hết lần này tới lần khác, và một máy tính cổ điển tính ra từ các kết quả đâu là chỗ sai. Làm việc đó bằng cổng lượng tử sẽ cần nhiều qubit và cổng hơn hẳn chính phép tính.

::: pitfall "Đo một qubit làm sụp đổ cả thanh ghi"
Nó cố định giá trị của qubit được đo và chỉ giữ lại nhánh tương ứng. Các qubit khác vẫn ở trạng thái chồng chập trong nhánh đó, và đó là điều cho phép một phép tính tiếp tục sau một phép đo giữa mạch.
:::

## Một cổng T từ một trạng thái ma thuật và một quyết định

Bài 1.10 nói rằng một máy có sửa lỗi tạo các cổng T của nó từ **trạng thái ma thuật** (magic state). Đây là cách làm. Trạng thái ma thuật là

$$ \ket{A} = T\ket{+} = \frac{1}{\sqrt2}\big(\ket{0} + \omega \ket{1}\big), \qquad \omega = e^{i\pi/4}. $$

Lấy qubit dữ liệu $\ket{\psi} = a\ket{0} + b\ket{1}$ và một qubit thứ hai ở $\ket{A}$. Tác động một CNOT với qubit dữ liệu làm điều khiển và qubit ma thuật làm đích:

$$ \frac{1}{\sqrt2}\Big( a\ket{0}\big(\ket{0} + \omega\ket{1}\big) + b\ket{1}\big(\ket{1} + \omega\ket{0}\big) \Big). $$

Nhóm theo giá trị của qubit ma thuật, viết ở vị trí thứ hai:

$$ \frac{1}{\sqrt2}\Big( \big(a\ket{0} + \omega b\ket{1}\big)\ket{0} + \big(\omega a\ket{0} + b\ket{1}\big)\ket{1} \Big). $$

Giờ đo qubit ma thuật. Với kết quả 0, qubit dữ liệu giữ $a\ket{0} + \omega b\ket{1} = T\ket{\psi}$, đúng điều ta muốn. Với kết quả 1, nó giữ $\omega a\ket{0} + b\ket{1} = \omega\,(a\ket{0} + \bar\omega b\ket{1}) = \omega\, T^\dagger\ket{\psi}$, phép quay theo chiều sai. Vì $S = T^2$, tác động S sẽ sửa được: $S\,T^\dagger = T$.

::: result Cổng T bằng phương pháp tiêm
Một CNOT từ qubit dữ liệu sang một trạng thái ma thuật $T\ket{+}$, một phép đo qubit ma thuật, và một cổng S trên qubit dữ liệu nếu kết quả bằng 1, cùng nhau tác động $T$ lên qubit dữ liệu. Mỗi kết quả xảy ra với xác suất $\frac12$, bất kể qubit dữ liệu đang giữ gì.
:::

Trên một máy có sửa lỗi, CNOT, phép đo và cổng S đều là những phép toán được bảo vệ và tương đối rẻ. Phần đắt là chuẩn bị một trạng thái ma thuật tốt, chủ đề của Bài 4.11. Quyết định là thứ biến một kết quả ngẫu nhiên thành một cổng đáng tin cậy.

<figure class="wg-fig">
<div class="wg" data-widget="feedforward"><p class="wg-alt">Cổng T tương tác bằng phương pháp tiêm trạng thái ma thuật. Một mạch cho thấy một bước: một CNOT từ qubit dữ liệu sang một trạng thái ma thuật, một phép đo qubit ma thuật, một cổng S trên qubit dữ liệu được điều khiển bởi kết quả, rồi một cổng H. Một thanh trượt đặt số bước từ 1 tới 7. Các nút chọn thời điểm tác động phép hiệu chỉnh S: ngay lập tức, ở cuối, hoặc không bao giờ. Một cây bên dưới cho thấy mọi chuỗi kết quả có thể, 128 lộ trình với bảy bước, với lộ trình của lần chạy gần nhất được tô sáng và các lộ trình đã gặp được đánh dấu. Một mặt cầu Bloch cho thấy trạng thái đầu ra so với mục tiêu. Các nút chạy giao thức một lần hoặc 1,000 lần và báo bao nhiêu lộ trình đã gặp cùng độ trung thực trung bình so với mục tiêu.</p></div>
<figcaption><b>Tự thử.</b> Với bảy bước, như trong một cổng Toffoli, chạy một lần vài lượt và theo từng lộ trình qua các ngã rẽ, rồi chạy 1,000 lần: mọi lộ trình đều kết thúc tại mục tiêu. Chuyển sang <i>Ở cuối</i>, rồi <i>Không bao giờ</i>, và so sánh độ trung thực trung bình với 0.5, điểm số của một lần đoán ngẫu nhiên.</figcaption>
</figure>

## Vì sao quyết định không thể chờ

S và T giao hoán, nên với một bước T đơn lẻ, phép hiệu chỉnh có thể được tác động bất cứ lúc nào. Trong một mạch thật, các cổng khác đứng giữa các bước T, và một phép hiệu chỉnh chờ đợi sẽ phải bị đẩy qua chúng.

Đẩy qua một cổng Clifford thì làm được, với cái giá là phải viết lại phép hiệu chỉnh. Tác động S rồi H giống như tác động H rồi $HSH$, vẫn là một cổng Clifford, nên trình biên dịch có thể mang phép hiệu chỉnh đi tiếp. Đẩy qua một cổng T thì thất bại: dời một cổng Clifford $C$ qua T biến nó thành $T C T^\dagger$, nói chung không phải cổng Clifford. Tác động nó sẽ cần thêm cổng T, mỗi cổng với trạng thái ma thuật và quyết định riêng. Vì vậy phép hiệu chỉnh cho mỗi bước T phải được chốt trước bước T tiếp theo mà nó sẽ phải vượt qua. Thiết lập *Ở cuối* của hình tương tác cho thấy điều gì xảy ra khi các cổng S được tác động sau mọi thứ khác: chúng không còn là những cổng đúng nữa.

Sửa lỗi thêm một lý do thứ hai. Bộ giải mã cổ điển biến các tín hiệu lỗi đo được thành một kết luận, là một phép hiệu chỉnh Pauli như X trên một qubit nào đó. Các phép hiệu chỉnh Pauli dễ mang theo: qua các cổng Clifford chúng vẫn là Pauli, nên cỗ máy có thể chỉ ghi chú chúng trong phần mềm, một bản ghi gọi là **khung Pauli** (Pauli frame), thay vì tác động chúng. Qua một cổng T thì chúng không còn là Pauli. Có thể kiểm tra rằng

$$ T X T^\dagger = e^{-i\pi/4}\, S X, $$

nên một lỗi X tới một cổng T sẽ biến thành một lỗi cần thêm S. Trước mỗi bước T, cỗ máy phải biết kết luận của bộ giải mã để quyết định có cần S hay không. Đây là loại ngã rẽ mà thí nghiệm GPU-in-the-loop phải giải quyết bảy lần.

::: pitfall "Nguyên lý trì hoãn phép đo khiến việc đo giữa mạch trở nên không cần thiết"
Nó cho thấy đo sớm không thêm năng lực tính toán. Nó không nói gì về khoảng cách, số qubit, hay phần xử lý cổ điển mà sửa lỗi cần, và đó là lý do mọi thiết kế có sửa lỗi đều đo ở giữa.
:::

::: pitfall "Điều khiển tiến chỉ là một câu lệnh if, nên không tốn gì"
Giữa phép đo và cổng được hiệu chỉnh, kết quả phải được đọc ra, xử lý và chuyển thành tín hiệu điều khiển, trong khi các qubit khác chờ và tích luỹ lỗi. Toàn bộ vòng lặp phải nằm gọn trong thời gian các qubit giữ được trạng thái, và trên máy siêu dẫn, ngân sách đó tính bằng micro giây.
:::

## Hai hạn chót cho bộ giải mã

Một bộ giải mã cổ điển làm việc bên cạnh một máy tính lượng tử phải đáp ứng hai yêu cầu riêng biệt.

**Độ trễ** (latency) là thời gian từ một phép đo tới quyết định phụ thuộc vào nó. Nó phải đủ ngắn để các qubit đang chờ quyết định không mất trạng thái, và đủ ngắn để bước T tiếp theo không bị giữ lại lâu.

**Thông lượng** (throughput) là tốc độ bộ giải mã xử lý hết các vòng phép đo. Nếu mỗi vòng sửa lỗi mất $1\ \mu\text{s}$ và giải mã một vòng mất trung bình $1.5\ \mu\text{s}$, bộ giải mã tụt lại $0.5\ \mu\text{s}$ mỗi vòng, và sau một triệu vòng nó trễ nửa giây. Phép tính càng dài thì càng tệ. Có thể tăng thông lượng bằng cách chạy song song nhiều bộ giải mã, nhưng độ trễ thì không rút ngắn được theo cách đó.

Đây là hai con số khác nhau. Bộ giải mã thời gian thực của Google cho chip Willow báo cáo độ trễ trung bình $63\ \mu\text{s}$ qua các lần chạy lên tới một triệu chu kỳ sửa lỗi, mỗi chu kỳ $1.1\ \mu\text{s}$. Ion bẫy chạy chậm hơn khoảng một nghìn lần, nên ngân sách của chúng tính bằng mili giây.

::: lab Ý tưởng này xuất hiện ở đâu
Mạch động giờ có sẵn trên một số máy thương mại. Năm 2021, một nhóm IBM chạy dạng lặp của ước lượng pha trên một bộ xử lý siêu dẫn, với mỗi kết quả đo quyết định một cổng về sau. Cùng năm đó, một nhóm ở Honeywell, nay thuộc Quantinuum, lưu một qubit logic trong một mã bảy qubit trên một máy ion bẫy mười qubit và sửa lỗi nó lặp lại trong thời gian thực, dùng các phép đo giữa mạch trên các qubit phụ và các phép toán có điều kiện.

Trong [thí nghiệm GPU-in-the-loop](/posts/gpu-in-the-loop/), các mảnh này ghép lại với nhau. Một cổng Toffoli logic trên máy Helios của Quantinuum chạy bảy bước T bằng phương pháp tiêm, mỗi bước với một trạng thái ma thuật và một ngã rẽ nơi cỗ máy quyết định có tác động thêm một phép hiệu chỉnh hay không. Các quyết định đến từ một GPU của NVIDIA giải mã các tín hiệu lỗi ngay trong lần chạy. Qua các thí nghiệm của bài báo, 61,428 lần gọi giải mã có trung vị 1.17 ms, so với khoảng 40 ms cho một lớp phép toán trên Helios; lần chậm nhất, 34.17 ms sau bước T thứ năm, vẫn nằm dưới một lớp. Cả 2⁷ = 128 lộ trình có thể qua bảy ngã rẽ đều được đi qua trong số các lần chạy được giữ lại. Bài 4.8 trình bày các bộ giải mã, và Bài 5.9 các hệ thống điều khiển khép kín vòng lặp.
:::

## Tóm tắt

- Đo một qubit của thanh ghi giữ lại nhánh tương ứng: viết trạng thái dưới dạng $\ket{0}\ket{\alpha} + \ket{1}\ket{\beta}$, các xác suất là $\langle\alpha|\alpha\rangle$ và $\langle\beta|\beta\rangle$. Các qubit khác vẫn ở trạng thái chồng chập.
- Một cổng điều khiển cổ điển tác động theo một bit đã đo. Với nó, một qubit có thể được đặt lại và dùng lại.
- Theo nguyên lý trì hoãn phép đo, phép đo cùng điều khiển cổ điển bằng một cổng có điều khiển lượng tử với phép đo ở cuối. Các cỗ máy đo sớm vì khoảng cách, vì cần ít qubit hơn, và vì xử lý cổ điển.
- Một CNOT vào một trạng thái ma thuật $T\ket{+}$, một phép đo, và một cổng S nếu kết quả bằng 1 tạo thành một cổng T. Mỗi kết quả có xác suất $\frac12$.
- Các phép hiệu chỉnh phải được quyết định trước bước T tiếp theo, vì các phép hiệu chỉnh Clifford và Pauli bị đẩy qua một cổng T sẽ không còn rẻ. Bộ giải mã phải kịp hạn chót về độ trễ và theo kịp về thông lượng.

## Bài tập

::: exercise 1 · Khởi động
Đo qubit đầu tiên của $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$ và của $\frac{1}{\sqrt3}(\ket{00} + \ket{01} + \ket{11})$. Nêu các xác suất và trạng thái còn lại.

::: solution
Với trạng thái Bell: 0 với xác suất $\frac12$, để lại $\ket{00}$; 1 với xác suất $\frac12$, để lại $\ket{11}$. Với trạng thái thứ hai: nhóm thành $\ket{0}\otimes\frac{1}{\sqrt3}(\ket{0} + \ket{1}) + \ket{1}\otimes\frac{1}{\sqrt3}\ket{1}$. Kết quả 0 với xác suất $\frac23$, để lại $\ket{0}\ket{+}$; kết quả 1 với xác suất $\frac13$, để lại $\ket{11}$.
:::
:::

::: exercise 2 · Khởi động
Một qubit ở trạng thái $\frac35\ket{0} + \frac45\ket{1}$. Nó được đo, và X được tác động nếu kết quả bằng 1. Nó kết thúc ở trạng thái nào, và mỗi nhánh xảy ra với xác suất bao nhiêu? Vì sao không cổng unita đơn lẻ nào làm được điều tương tự với mọi đầu vào?

::: solution
Kết quả 0 với xác suất $\frac{9}{25}$, để lại $\ket{0}$; kết quả 1 với xác suất $\frac{16}{25}$, để lại $\ket{1}$, mà X biến thành $\ket{0}$. Dù thế nào qubit cũng kết thúc ở $\ket{0}$. Một phép unita khả nghịch, nên nó không thể đưa hai trạng thái khác nhau, chẳng hạn $\ket{0}$ và $\ket{1}$, về cùng một trạng thái.
:::
:::

::: exercise 3 · Cốt lõi
Kiểm tra mạch tiêm với $\ket{\psi} = \ket{+}$. Viết trạng thái hai qubit sau CNOT, tìm trạng thái của qubit dữ liệu với mỗi kết quả, và xác nhận rằng sau phép hiệu chỉnh S, nó là $T\ket{+}$ trong cả hai trường hợp.

::: solution
Với $a = b = \frac{1}{\sqrt2}$, trạng thái sau CNOT là $\frac12\big((\ket{0} + \omega\ket{1})\ket{0} + (\omega\ket{0} + \ket{1})\ket{1}\big)$. Kết quả 0: qubit dữ liệu là $\frac{1}{\sqrt2}(\ket{0} + \omega\ket{1}) = T\ket{+}$. Kết quả 1: nó là $\frac{1}{\sqrt2}(\omega\ket{0} + \ket{1}) = \frac{\omega}{\sqrt2}(\ket{0} + \bar\omega\ket{1})$, và S nhân phần $\ket{1}$ với $i = \omega^2$, cho $\frac{\omega}{\sqrt2}(\ket{0} + \omega\ket{1}) = \omega\,T\ket{+}$, cùng trạng thái sai khác một pha toàn cục.
:::
:::

::: exercise 4 · Cốt lõi
Dùng nguyên lý trì hoãn phép đo để viết lại dịch chuyển lượng tử, Bài 1.8, sao cho mọi phép đo nằm ở cuối. Những cổng nào thay cho các phép hiệu chỉnh của Bob? Vì sao phiên bản này vô dụng khi Alice và Bob ở xa nhau?

::: solution
Cổng X của Bob, được điều khiển bởi bit thứ hai của Alice, trở thành một CNOT từ qubit thứ hai của Alice sang qubit của Bob, và cổng Z của anh, được điều khiển bởi bit thứ nhất của cô, trở thành một CZ từ qubit thứ nhất của cô sang qubit của anh. Hai phép đo của Alice dời về cuối, và qubit của Bob giữ $\ket{\psi}$ sau các cổng có điều khiển. Nhưng đây là những cổng hai qubit giữa các qubit của Alice và của Bob, đòi hỏi các qubit ở cùng một chỗ hoặc một đường truyền lượng tử giữa chúng, đúng thứ mà dịch chuyển lượng tử muốn tránh.
:::
:::

::: exercise 5 · Cốt lõi
Chứng minh rằng $T X T^\dagger = e^{-i\pi/4}\, S X$ bằng cách nhân ma trận. Sau đó tính $T Z T^\dagger$. Những lỗi Pauli nào vẫn là Pauli khi bị đẩy qua một cổng T?

::: solution
$T X T^\dagger = \begin{pmatrix} 1 & 0 \\ 0 & \omega \end{pmatrix}\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 0 & \bar\omega \end{pmatrix} = \begin{pmatrix} 0 & \bar\omega \\ \omega & 0 \end{pmatrix}$. Và $S X = \begin{pmatrix} 0 & 1 \\ i & 0 \end{pmatrix}$, nên $e^{-i\pi/4} S X = \begin{pmatrix} 0 & \bar\omega \\ \bar\omega i & 0 \end{pmatrix}$, và $\bar\omega i = \omega$ vì $i = \omega^2$. Hai kết quả khớp nhau. Vì T và Z đều là ma trận chéo nên chúng giao hoán, do đó $T Z T^\dagger = Z$. Lỗi Z vẫn là Z; lỗi X và Y nhận thêm một cổng S.
:::
:::

::: exercise 6 · Thử thách
Các vòng sửa lỗi chạy mỗi $1\ \mu\text{s}$, và giải mã một vòng mất $1.2\ \mu\text{s}$. Sau một giây, bộ giải mã tụt lại bao xa? Giờ dùng hai bộ giải mã giống hệt nhau nhận các vòng xen kẽ. Phần tồn đọng có còn tăng không, và độ trễ của mỗi quyết định là bao nhiêu?

::: solution
Mỗi vòng thêm $0.2\ \mu\text{s}$ độ trễ, và một giây có một triệu vòng, nên bộ giải mã trễ $0.2$ s sau một giây, và độ trễ tiếp tục tăng. Với hai bộ giải mã, mỗi bộ nhận một vòng mỗi $2\ \mu\text{s}$ và cần $1.2\ \mu\text{s}$ cho nó, nên cả hai đều theo kịp và không có tồn đọng. Mỗi quyết định vẫn tới $1.2\ \mu\text{s}$ sau vòng của nó: các bộ giải mã song song giải quyết thông lượng và giữ nguyên độ trễ.
:::
:::

::: exercise 7 · Thử thách
Thay trạng thái ma thuật bằng $\frac{1}{\sqrt2}(\ket{0} + e^{i\theta}\ket{1})$ với góc $\theta$ tuỳ ý. Chứng minh rằng cùng mạch đó tác động $P(\theta) = \mathrm{diag}(1, e^{i\theta})$ khi kết quả bằng 0 và $P(-\theta)$ khi kết quả bằng 1. Cần phép hiệu chỉnh nào sau kết quả 1, và điều gì xảy ra nếu nó được tác động bằng chính phương pháp này?

::: solution
Lặp lại phép tính với $\omega$ thay bằng $e^{i\theta}$: kết quả 0 để lại $a\ket{0} + e^{i\theta} b\ket{1} = P(\theta)\ket{\psi}$, còn kết quả 1 để lại $e^{i\theta} a\ket{0} + b\ket{1}$, tức $P(-\theta)\ket{\psi}$ sai khác một pha toàn cục. Phép hiệu chỉnh là $P(2\theta)$. Với $\theta = 45°$, đó là S, một cổng rẻ. Tổng quát, nó là một phép quay khác, có thể tiêm theo cùng cách với một trạng thái cho góc $2\theta$, thành công với xác suất $\frac12$ và nếu không thì cần $P(4\theta)$, và cứ thế. Số vòng kỳ vọng là $1 + \frac12 + \frac14 + \dots = 2$, mỗi vòng với phép đo và quyết định riêng.
:::
:::
