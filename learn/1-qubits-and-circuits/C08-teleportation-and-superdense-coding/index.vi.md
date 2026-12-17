---
title: Dịch chuyển lượng tử và mã hoá siêu đặc
dek: "Năm 2017, một nhóm ở Trung Quốc dịch chuyển trạng thái của các photon từ một trạm mặt đất ở Tây Tạng lên một vệ tinh cách xa tới 1,400 km. Giao thức đứng sau được viết ra năm 1993 và gói gọn trong năm cổng: một cặp Bell dùng chung và hai bit thông thường mang một qubit chưa biết từ nơi này sang nơi khác. Chạy ngược lại, cùng những thành phần đó cho phép một qubit mang hai bit. Bài này suy ra cả hai, và cho thấy vì sao không giao thức nào vượt tốc độ ánh sáng hay vi phạm định lý không sao chép."
keywords: ["dịch chuyển lượng tử", "teleportation", "mã hoá siêu đặc", "mã hoá đặc", "phép đo Bell", "truyền thông cổ điển", "hiệu chỉnh Pauli", "độ trung thực", "giới hạn cổ điển", "cận Holevo", "hoán đổi rối", "dịch chuyển cổng", "Micius"]
before: "Bài 1.6 cho bốn trạng thái Bell và phép đo Bell, Bài 1.7 cho định lý không sao chép và độ trung thực, và Bài 1.3 cho phép đo."
objectives:
  - Suy ra giao thức dịch chuyển lượng tử bằng cách viết lại ba qubit theo cơ sở Bell, và nêu phép hiệu chỉnh của Bob cho mỗi kết quả của Alice
  - Giải thích vì sao dịch chuyển lượng tử cần hai bit cổ điển, không gửi gì nhanh hơn ánh sáng, và phá huỷ bản gốc
  - Giải thích giới hạn cổ điển 2/3 cho độ trung thực trung bình, và vì sao các thí nghiệm được đánh giá dựa trên nó
  - Thực hiện mã hoá siêu đặc, và nói được vì sao một qubit đứng riêng chỉ mang được một bit
reading:
  - ref: bennett-1993
    where: "Bài báo, bốn trang"
    why: "Giao thức gốc, với cách viết lại theo cơ sở Bell mà bài này dùng và phần thảo luận vì sao nó không thể nhanh hơn ánh sáng."
  - ref: bennett-wiesner-1992
    where: "Bài báo"
    why: "Mã hoá siêu đặc, công bố một năm trước dịch chuyển lượng tử."
  - ref: bouwmeester-1997
    where: "Bài báo"
    why: "Lần dịch chuyển đầu tiên phân cực của một photon, cùng hệ quang học cần thiết để nhận diện một trạng thái Bell."
  - ref: ren-2017
    where: "Bài báo và mục phương pháp"
    why: "Dịch chuyển từ mặt đất lên vệ tinh Micius, được đánh giá so với giới hạn cổ điển 2/3."
  - ref: watrous-basics
    where: "Bài 4, Entanglement in action"
    why: "Dịch chuyển lượng tử và mã hoá siêu đặc được trình bày chi tiết với ký hiệu gọn gàng, tiếp theo là trò chơi CHSH của Bài 1.9."
quiz:
  - q: "Dịch chuyển một qubit tiêu tốn những gì?"
    options: ["Không gì cả; một khi đã thiết lập thì miễn phí", "Hai cặp Bell và một bit cổ điển", "Một cặp Bell và hai bit cổ điển", "Một bit cổ điển và không cần rối"]
    answer: 2
    why: "Alice và Bob phải dùng chung một cặp Bell từ trước, và Alice phải gửi cho Bob hai bit từ phép đo của cô."
  - q: "Alice đọc được 01: qubit 1 của cô cho 0 và qubit 2 cho 1. Bob phải làm gì?"
    options: ["Không làm gì", "Tác động Z", "Tác động X", "Tác động X, rồi Z"]
    answer: 2
    why: "Bob tác động X nếu bit thứ hai bằng 1 và Z nếu bit thứ nhất bằng 1. Ở đây chỉ bit thứ hai bằng 1."
  - q: "Trước khi các bit của Alice tới, Bob có thể biết gì từ qubit của mình về trạng thái đang được dịch chuyển?"
    options: ["Độ cao của nó, nhưng không biết pha", "Không gì cả: qubit của anh đứng riêng là một đồng xu công bằng theo mọi trục", "Mọi thứ, nếu anh đo cẩn thận", "Pha của nó, nhưng không biết độ cao"]
    answer: 1
    why: "Không có các bit, qubit của Bob là một hỗn hợp đều của bốn phiên bản đã bị quay của trạng thái, và trung bình các mũi tên của chúng bằng không. Không phép đo nào trên nó tiết lộ được điều gì."
  - q: "Trong mã hoá siêu đặc, Alice gửi cho Bob bao nhiêu bit cổ điển trên mỗi qubit cô gửi đi về mặt vật lý?"
    options: ["Một", "Hai", "Bốn", "Nửa bit"]
    answer: 1
    why: "Alice biến cặp Bell dùng chung thành một trong bốn trạng thái Bell bằng cách tác động lên nửa của mình, gửi nửa đó đi, và phép đo Bell của Bob đọc ra hai bit. Cặp dùng chung, thiết lập từ trước, cung cấp bit thứ hai."
  - q: "Vì sao dịch chuyển lượng tử không mâu thuẫn với định lý không sao chép?"
    options: ["Vì bản sao của Bob chỉ là gần đúng", "Vì các bit cổ điển mang bản sao", "Vì định lý không áp dụng cho photon", "Vì bản gốc của Alice bị đo, nên trạng thái không bao giờ ở hai nơi"]
    answer: 3
    why: "Phép đo của Alice để các qubit của cô ở $\\ket{0}$ hoặc $\\ket{1}$. Khi qubit của Bob mang trạng thái đó, qubit của Alice không còn giữ nó nữa."
---

Năm 2017, một nhóm từ Đại học Khoa học và Công nghệ Trung Quốc, do Pan Jianwei (Phan Kiến Vĩ) dẫn đầu, gửi photon từ một trạm mặt đất ở Ngari, Tây Tạng, lên vệ tinh Micius, được phóng năm trước đó vào quỹ đạo cao khoảng 500 km. Với mỗi photon, họ chuẩn bị một phân cực dưới mặt đất và khiến nó xuất hiện trên một photon trên quỹ đạo, ở khoảng cách lên tới khoảng 1,400 km. Trên sáu trạng thái thử, trạng thái tới nơi khớp với trạng thái được gửi đi với độ trung thực trung bình 0.80. Mọi phương pháp chỉ gửi thông tin thông thường, không dùng rối lượng tử, đạt tối đa 2/3.
{: .lead-in }

Không gì di chuyển từ mặt đất lên vệ tinh ngoài các photon rối đã được chia sẻ từ trước và một tin nhắn vô tuyến thông thường. Công thức này được viết ra năm 1993 bởi Charles Bennett, Gilles Brassard, Claude Crépeau, Richard Jozsa, Asher Peres và William Wootters, hai người sau cùng từng góp phần giải quyết câu hỏi về sao chép của Bài 1.7. Họ gọi nó là dịch chuyển lượng tử (teleportation). Nó dùng một cặp Bell, năm cổng và hai bit, và là chủ đề của bài này, cùng với hình ảnh phản chiếu của nó.

## Dịch chuyển lượng tử làm gì, và cần gì

Alice giữ một qubit ở trạng thái $\ket{\psi} = \alpha\ket{0} + \beta\ket{1}$ mà cô không biết. Cô muốn Bob, ở một nơi khác, có một qubit ở trạng thái đó. Cô không thể đo nó để tìm $\alpha$ và $\beta$, vì một bản cho một bit, Bài 1.3. Cô không thể sao chép nó, Bài 1.7. Và có thể cô không gửi được chính qubit đó, vì qubit rất mong manh trên khoảng cách xa.

Điều cô có thể làm là dùng một cặp Bell cô dùng chung với Bob, được chuẩn bị từ trước:

::: result Dịch chuyển lượng tử
Một cặp Bell dùng chung cùng hai bit cổ điển gửi từ Alice tới Bob sẽ chuyển một qubit chưa biết từ Alice sang Bob. Bản gốc của Alice bị phá huỷ trong quá trình này.
:::

Cả hai tài nguyên đều cần thiết. Không có cặp Bell, hai bit không thể mô tả một trạng thái có hai góc liên tục. Không có các bit, nửa cặp của Bob không mang thông tin nào cả, như Bài 1.6 đã chỉ ra.

## Giao thức, viết ra đầy đủ

Gọi qubit chưa biết của Alice là qubit 1, nửa cặp Bell của cô là qubit 2 và nửa của Bob là qubit 3. Cặp này là $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$, nên ba qubit bắt đầu ở

$$ \ket{\psi}\ket{\Phi^+} = \frac{1}{\sqrt2}\Big[\alpha\ket{0}\left(\ket{00} + \ket{11}\right) + \beta\ket{1}\left(\ket{00} + \ket{11}\right)\Big]. $$

Giờ Alice chạy mạch Bell ngược trên hai qubit của mình: một CNOT từ qubit 1 sang qubit 2, rồi H trên qubit 1. CNOT lật qubit 2 trong các số hạng có qubit 1 bằng 1:

$$ \frac{1}{\sqrt2}\Big[\alpha\ket{0}\left(\ket{00} + \ket{11}\right) + \beta\ket{1}\left(\ket{10} + \ket{01}\right)\Big]. $$

H biến $\ket{0}$ thành $\frac{1}{\sqrt2}(\ket{0} + \ket{1})$ và $\ket{1}$ thành $\frac{1}{\sqrt2}(\ket{0} - \ket{1})$ trên qubit 1:

$$ \frac12\Big[\alpha\left(\ket{0} + \ket{1}\right)\left(\ket{00} + \ket{11}\right) + \beta\left(\ket{0} - \ket{1}\right)\left(\ket{10} + \ket{01}\right)\Big]. $$

Khai triển và nhóm tám số hạng theo giá trị hai qubit của Alice:

$$ \frac12\Big[\ket{00}\left(\alpha\ket{0} + \beta\ket{1}\right) + \ket{01}\left(\alpha\ket{1} + \beta\ket{0}\right) + \ket{10}\left(\alpha\ket{0} - \beta\ket{1}\right) + \ket{11}\left(\alpha\ket{1} - \beta\ket{0}\right)\Big]. $$

Dòng này là toàn bộ giao thức. Trong mỗi nhánh của bốn nhánh, qubit của Bob đã chứa $\alpha$ và $\beta$, chỉ bị quay bởi một cổng Pauli: chính $\ket{\psi}$, $X\ket{\psi}$, $Z\ket{\psi}$ hoặc $XZ\ket{\psi}$. Không có gì xảy ra ở phía Bob; việc viết lại chỉ làm lộ ra điều mà cặp dùng chung vốn đã hàm ý.

Alice đo qubit 1 và 2 và được một trong bốn chuỗi, mỗi chuỗi với xác suất $\frac14$. Điều đó để qubit của Bob ở nhánh tương ứng. Alice gửi cho Bob hai bit của mình, $m_1m_2$. Bob tác động X nếu $m_2 = 1$, rồi Z nếu $m_1 = 1$:

<div class="table-wrap" markdown="1">

| Alice đọc được | Qubit của Bob | Bob tác động | Kết quả |
|---|---|---|---|
| 00 | $\alpha\ket{0} + \beta\ket{1}$ | không gì | $\ket{\psi}$ |
| 01 | $\alpha\ket{1} + \beta\ket{0}$ | X | $\ket{\psi}$ |
| 10 | $\alpha\ket{0} - \beta\ket{1}$ | Z | $\ket{\psi}$ |
| 11 | $\alpha\ket{1} - \beta\ket{0}$ | X, rồi Z | $\ket{\psi}$ |

</div>

Giờ Bob giữ chính xác $\ket{\psi}$, dù nó là gì. Alice giữ hai qubit ở $\ket{m_1}\ket{m_2}$, không còn dấu vết nào của $\alpha$ hay $\beta$.

<figure class="wg-fig">
<div class="wg" data-widget="teleport"><p class="wg-alt">Dịch chuyển lượng tử tương tác trong năm bước. Một sơ đồ mạch trên ba dây, qubit 1 và 2 của Alice và qubit 3 của Bob, sáng lên từng bước: một cặp Bell được tạo trên qubit 2 và 3, Alice tác động một CNOT và một H, đo hai qubit của cô, và gửi hai bit điều khiển một cổng X và một cổng Z trên qubit của Bob. Hai mặt cầu Bloch cho thấy riêng qubit 1 của Alice và qubit 3 của Bob, với trạng thái gốc vẽ mờ; một mũi tên ngắn hơn độ dài đầy đủ nghĩa là qubit không có trạng thái riêng. Một khung liệt kê bốn nhánh cùng trạng thái của Bob trong mỗi nhánh. Các nút chọn trạng thái cần dịch chuyển, đi qua từng bước của giao thức, tắt phép hiệu chỉnh của Bob, và chạy giao thức 1,000 lần để đếm kết quả của Alice và lấy trung bình độ trung thực của Bob.</p></div>
<figcaption><b>Tự thử.</b> Bấm <i>Bước tiếp</i> năm lần và theo dõi mũi tên của Bob: nó có độ dài 0 cho tới khi Alice đo, rồi nhảy tới một phiên bản đã bị quay của trạng thái, rồi tới bản gốc. Đọc bốn nhánh sau bước 3. Sau đó bấm <i>Dịch chuyển 1,000 lần</i>, bỏ chọn phép hiệu chỉnh và chạy lại.</figcaption>
</figure>

## Vì sao không gì đi nhanh hơn ánh sáng

Phép đo của Alice để qubit của Bob ở một trong bốn nhánh ngay lập tức, dù Bob ở đâu. Nhưng Bob không biết là nhánh nào. Mỗi nhánh có xác suất $\frac14$, nên cho tới khi các bit tới, qubit của anh là một hỗn hợp đều của $\ket{\psi}$, $X\ket{\psi}$, $Z\ket{\psi}$ và $XZ\ket{\psi}$. Trên mặt cầu Bloch, nếu $\ket{\psi}$ có mũi tên $(x, y, z)$, bốn trạng thái này có các mũi tên $(x, y, z)$, $(x, -y, -z)$, $(-x, -y, z)$ và $(-x, y, -z)$. Trung bình của chúng bằng không. Qubit của Bob ở tâm khối cầu, một đồng xu công bằng theo mọi trục, và không điều gì anh làm với nó tiết lộ được gì về $\ket{\psi}$. Trạng thái chỉ tới khi các bit tới, và bit không đi nhanh hơn ánh sáng.

Bản thân các bit cũng không mang thông tin nào về $\ket{\psi}$. Mỗi chuỗi trong bốn chuỗi có xác suất $\frac14$ với mọi trạng thái. Một kẻ nghe lén đọc được chúng cũng không biết thêm gì. Toàn bộ thông tin về $\alpha$ và $\beta$ đi qua rối lượng tử, và không phần nào đọc được cho tới khi các bit cho biết cách hoàn tác phép quay.

Và không bản sao nào được tạo ra. Qubit 1 của Alice bị đo trong quá trình, nên trạng thái chỉ tồn tại ở phía Bob sau khi đã bị xoá ở phía Alice. Đó là điều định lý không sao chép đòi hỏi, và là điều cái tên "dịch chuyển" gợi ra: bản gốc biến mất ở một nơi và xuất hiện ở nơi khác. Thứ di chuyển là trạng thái, không phải hạt. Photon hay ion của Bob đã ở đó từ đầu.

## Con số cần vượt qua: hai phần ba

Giả sử Alice và Bob không dùng chung rối lượng tử nào. Điều tốt nhất Alice làm được là đo qubit của mình và báo kết quả cho Bob, rồi Bob chuẩn bị một trạng thái tương ứng. Bài 1.7 đã tính cách này tốt tới đâu: đo theo một trục rồi chuẩn bị đáp án cho bản sao có độ trung thực trung bình $\frac23$ trên mọi trạng thái có thể. Dù khéo léo hơn, chẳng hạn chọn trục ngẫu nhiên, trung bình vẫn không thể vượt $\frac23$; Serge Massar và Sandu Popescu chứng minh năm 1995 rằng đây là mức tốt nhất mà mọi phương pháp đo rồi gửi đạt được với một bản.

Vậy $\frac23$ là ranh giới phân biệt dịch chuyển lượng tử với một cuộc gọi điện thoại. Một thí nghiệm báo cáo độ trung thực trung bình trên ngưỡng đó đã làm được điều mà không kênh cổ điển nào làm được. Kết quả của Micius, $0.80 \pm 0.01$, vượt ngưỡng tới mười ba lần sai số chuẩn. Lần dịch chuyển đầu tiên, do Dik Bouwmeester, Pan Jianwei và các đồng nghiệp trong nhóm của Anton Zeilinger ở Innsbruck thực hiện năm 1997, chuyển phân cực của photon qua một bàn thí nghiệm. Hệ quang học của họ chỉ nhận diện được một trong bốn trạng thái Bell, nên họ dịch chuyển thành công trong một phần tư số lần chạy và biết từ các đầu dò đó là những lần nào.

## Mã hoá siêu đặc: cùng những thành phần, theo chiều ngược lại

Dịch chuyển lượng tử tiêu hai bit và một cặp Bell để gửi một qubit. Charles Bennett và Stephen Wiesner đã chỉ ra một năm trước đó, năm 1992, rằng phép trao đổi này cũng chạy theo chiều ngược lại: một cặp Bell và một qubit được gửi đi có thể mang hai bit.

Alice và Bob dùng chung $\ket{\Phi^+}$ như trước. Alice muốn gửi hai bit $b_1b_2$. Cô chỉ tác động lên nửa của mình: X nếu $b_2 = 1$, rồi Z nếu $b_1 = 1$. Bốn lựa chọn biến cặp thành bốn trạng thái Bell:

$$ \ket{\Phi^+} \xrightarrow{\;I\;} \ket{\Phi^+}, \qquad \xrightarrow{\;X\;} \ket{\Psi^+}, \qquad \xrightarrow{\;Z\;} \ket{\Phi^-}, \qquad \xrightarrow{\;ZX\;} \ket{\Psi^-}. $$

Cô gửi qubit của mình cho Bob. Giờ Bob giữ cả hai nửa và thực hiện một phép đo Bell, tức mạch ngược của Bài 1.6: một CNOT và một H, rồi đọc cả hai qubit. Bốn trạng thái Bell vuông góc với nhau, nên anh đọc ra $b_1b_2$ một cách chắc chắn.

<figure class="wg-fig">
<div class="wg" data-widget="circuit" data-qubits="2" data-preset="H:1 CX:1>2 Z:1 X:1 CX:1>2 H:1" data-title="Mã hoá siêu đặc" data-presets="Gửi 00=H:1 CX:1>2 CX:1>2 H:1;Gửi 01=H:1 CX:1>2 X:1 CX:1>2 H:1;Gửi 10=H:1 CX:1>2 Z:1 CX:1>2 H:1;Gửi 11=H:1 CX:1>2 X:1 Z:1 CX:1>2 H:1"><p class="wg-alt">Trình dựng mạch tương tác cho hai qubit, thiết lập cho mã hoá siêu đặc. Qubit 1 là nửa cặp Bell của Alice và qubit 2 là của Bob. Hai cột đầu tạo cặp; sau đó Alice tác động X, Z, cả hai hoặc không cổng nào lên qubit của cô; hai cột cuối là phép đo Bell của Bob, một CNOT và một H. Các cột cho thấy biên độ sau một cột bất kỳ, và một nút đo 100 lần. Các nút có sẵn nạp mạch cho từng thông điệp hai bit trong bốn thông điệp.</p></div>
<figcaption><b>Tự thử.</b> Nạp lần lượt từ <i>Gửi 00</i> tới <i>Gửi 11</i> và đo 100 lần: Bob đọc đúng thông điệp mọi lần. Đi tới cột ngay sau các cổng của Alice và kiểm tra rằng trạng thái là một trạng thái Bell. Mạch nạp sẵn có hai cổng của Alice theo thứ tự ngược lại: Bob đọc ra gì, và vì sao thứ tự không quan trọng?</figcaption>
</figure>

Một qubit đứng riêng không làm được điều này. Alexander Holevo chứng minh năm 1973 rằng một qubit được gửi đi mà không có gì dùng chung từ trước chỉ mang được tối đa một bit thông tin, dù nó được chuẩn bị và đo theo cách nào. Bit thứ hai trong mã hoá siêu đặc đã được trả trước, bằng cặp Bell. Dịch chuyển lượng tử và mã hoá siêu đặc là hai tỉ giá trao đổi giữa cùng ba tài nguyên:

$$ \text{1 cặp Bell} + \text{2 bit} \;\ge\; \text{1 qubit}, \qquad \text{1 cặp Bell} + \text{1 qubit} \;\ge\; \text{2 bit}. $$

Klaus Mattle, Harald Weinfurter, Paul Kwiat và Anton Zeilinger trình diễn mã hoá đặc với photon ở Innsbruck năm 1996. Giống như với dịch chuyển lượng tử một năm sau, hệ quang học của họ không tách được cả bốn trạng thái Bell, nên mỗi photon mang một trong ba thông điệp chứ không phải bốn.

::: pitfall "Dịch chuyển lượng tử di chuyển hạt"
Hạt của Bob đã ở chỗ Bob từ đầu, như một nửa của cặp Bell. Thứ di chuyển là trạng thái: các biên độ $\alpha$ và $\beta$. Không có gì vật chất vượt qua khoảng cách ngoài thông điệp cổ điển.
:::

::: pitfall "Hai bit của Alice mô tả trạng thái"
Mỗi kết quả trong bốn kết quả có xác suất $\frac14$ với mọi trạng thái, nên các bit chỉ là nhiễu thuần tuý với bất kỳ ai không có qubit của Bob. Chúng cho biết phép quay nào cần hoàn tác, không nói gì về $\alpha$ hay $\beta$.
:::

::: pitfall "Dịch chuyển lượng tử diễn ra tức thì"
Qubit của Bob thay đổi khi Alice đo, nhưng thành một hỗn hợp đều mà anh không dùng được. Trạng thái chỉ dùng được sau khi các bit tới.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Dịch chuyển lượng tử là một công cụ thực dụng bên trong máy tính lượng tử. Một mạch có thể dịch chuyển một qubit từ đầu này sang đầu kia của chip, hoặc giữa hai mô-đun, thay vì di chuyển nó bằng những chuỗi SWAP dài. Các máy có sửa lỗi dùng một biến thể gọi là **dịch chuyển cổng** (gate teleportation) để thực hiện những cổng khó nhất của chúng: một trạng thái được chuẩn bị đặc biệt, gọi là "trạng thái ma thuật" (magic state), bị tiêu thụ trong một mạch giống dịch chuyển, và các bit đo được quyết định một phép hiệu chỉnh phải được tác động trước khi phép tính có thể tiếp tục. Báo cáo [GPU in the Loop](/posts/gpu-in-the-loop/) của lab mô tả bảy phép hiệu chỉnh như vậy, mỗi phép được một GPU quyết định trong thời gian thực; Bài 1.11 xem xét quyết định đó đòi hỏi những gì.

Trên khoảng cách xa, dịch chuyển một nửa của cặp Bell này qua một cặp Bell khác sẽ làm rối hai hạt chưa từng gặp nhau. **Hoán đổi rối** (entanglement swapping) này là cốt lõi của các bộ lặp lượng tử trong Phần 7, vốn nhằm kéo dài rối lượng tử qua cả một lục địa, từng chặng một.
:::

## Tóm tắt

- Dịch chuyển lượng tử chuyển một qubit chưa biết từ Alice sang Bob bằng một cặp Bell dùng chung và hai bit cổ điển.
- Viết lại $\ket{\psi}\ket{\Phi^+}$ sau CNOT và H của Alice cho bốn nhánh $\frac12\ket{m_1m_2}\otimes X^{m_2}Z^{m_1}\ket{\psi}$. Alice đo để chọn một nhánh; Bob tác động X nếu $m_2 = 1$, rồi Z nếu $m_1 = 1$.
- Trước khi các bit tới, qubit của Bob ở tâm khối cầu Bloch, và bản thân các bit hoàn toàn ngẫu nhiên. Không gì dùng được đi nhanh hơn ánh sáng, và bản gốc của Alice bị phá huỷ, nên không có bản sao nào.
- Không có rối lượng tử, độ trung thực trung bình tốt nhất là $\frac23$. Các thí nghiệm vượt con số này để chứng minh đã dịch chuyển lượng tử; Micius đạt 0.80.
- Mã hoá siêu đặc đảo ngược phép trao đổi: Alice tác động I, X, Z hoặc ZX lên nửa cặp Bell của mình rồi gửi đi, và phép đo Bell của Bob đọc ra hai bit. Không có cặp Bell, một qubit mang được tối đa một bit.

## Bài tập

::: exercise 1 · Khởi động
Dịch chuyển $\ket{\psi} = \ket{1}$. Viết qubit của Bob trong mỗi nhánh của bốn nhánh, và kiểm tra rằng các phép hiệu chỉnh cho ra $\ket{1}$.

::: solution
Với $\alpha = 0$, $\beta = 1$, các nhánh là: 00, $\ket{1}$; 01, $\ket{0}$; 10, $-\ket{1}$; 11, $-\ket{0}$. Các phép hiệu chỉnh: không gì; X đưa $\ket{0}$ thành $\ket{1}$; Z đưa $-\ket{1}$ thành $\ket{1}$; X đưa $-\ket{0}$ thành $-\ket{1}$, và Z đưa trạng thái đó thành $\ket{1}$.
:::
:::

::: exercise 2 · Khởi động
Ở nhánh 11, Bob tác động Z trước rồi X, sai thứ tự. Anh có còn được $\ket{\psi}$ không?

::: solution
Ở nhánh 11, Bob có $XZ\ket{\psi}$. Thứ tự đúng cho $ZX\cdot XZ\ket{\psi} = \ket{\psi}$. Thứ tự sai cho $XZ\cdot XZ\ket{\psi}$. Vì $ZX = -XZ$, ta có $XZXZ = -XXZZ = -I$, nên anh có $-\ket{\psi}$: cùng trạng thái vật lý, kèm một pha toàn cục. Với một qubit đứng riêng, thứ tự không quan trọng.
:::
:::

::: exercise 3 · Cốt lõi
Kiểm tra trực tiếp nhánh ứng với kết quả 10 của Alice: bắt đầu từ dòng sau cổng H trong phần lý thuyết, chỉ giữ các số hạng có qubit 1 bằng 1 và qubit 2 bằng 0, và tìm trạng thái của Bob.

::: solution
Trong $\frac12\big[\alpha(\ket{0} + \ket{1})(\ket{00} + \ket{11}) + \beta(\ket{0} - \ket{1})(\ket{10} + \ket{01})\big]$, các số hạng có qubit 1 bằng 1 là $\frac12\big[\alpha\ket{1}(\ket{00} + \ket{11}) - \beta\ket{1}(\ket{10} + \ket{01})\big]$. Trong số đó, các số hạng có qubit 2 bằng 0 là $\frac12\big[\alpha\ket{1}\ket{0}\ket{0} - \beta\ket{1}\ket{0}\ket{1}\big] = \frac12\ket{10}(\alpha\ket{0} - \beta\ket{1})$. Bob giữ $Z\ket{\psi}$.
:::
:::

::: exercise 4 · Cốt lõi
Trong mã hoá siêu đặc, Alice muốn gửi 11. Theo dõi $\ket{\Phi^+}$ qua X rồi Z trên qubit 1, rồi qua CNOT và H của Bob, và xác nhận rằng anh đọc được 11.

::: solution
X trên qubit 1 cho $\frac{1}{\sqrt2}(\ket{10} + \ket{01})$. Z trên qubit 1 cho $\frac{1}{\sqrt2}(-\ket{10} + \ket{01})$. CNOT lật qubit 2 ở nơi qubit 1 bằng 1: $\frac{1}{\sqrt2}(-\ket{11} + \ket{01}) = \frac{1}{\sqrt2}(\ket{0} - \ket{1})\ket{1} = \ket{-}\ket{1}$. H trên qubit 1 cho $\ket{1}\ket{1}$.
:::
:::

::: exercise 5 · Cốt lõi
Chứng minh rằng các mũi tên của $\ket{\psi}$, $X\ket{\psi}$, $Z\ket{\psi}$ và $XZ\ket{\psi}$ cộng lại bằng không, nên Bob, khi chưa có các bit, giữ một qubit ở tâm khối cầu.

::: solution
X là nửa vòng quay quanh $x$: nó giữ thành phần $x$ và lật $y$ và $z$, nên $(x, y, z) \to (x, -y, -z)$. Z là nửa vòng quay quanh $z$: $(x, y, z) \to (-x, -y, z)$. XZ tác động Z rồi X: $(x, y, z) \to (-x, -y, z) \to (-x, y, -z)$. Bốn mũi tên cộng lại bằng $(0, 0, 0)$, và với trọng số bằng nhau, trung bình của chúng là tâm.
:::
:::

::: exercise 6 · Thử thách
Alice và Bob không dùng chung rối lượng tử. Alice đo qubit của mình theo $z$ và gửi một bit; Bob chuẩn bị $\ket{0}$ hoặc $\ket{1}$ tương ứng. Chứng minh rằng với một đầu vào có mũi tên $(x, y, z)$, độ trung thực là $\frac{1 + z^2}{2}$, và trung bình của nó trên mọi đầu vào là $\frac23$. Vì sao một thí nghiệm cần vượt qua con số này?

::: solution
Alice được 0 với xác suất $\frac{1+z}{2}$, và khi đó $\ket{0}$ của Bob vượt qua phép kiểm tra đầu vào với xác suất $\frac{1+z}{2}$. Tương tự với 1, với $\frac{1-z}{2}$ hai lần. Độ trung thực là $\left(\frac{1+z}{2}\right)^2 + \left(\frac{1-z}{2}\right)^2 = \frac{1 + z^2}{2}$. Trên mặt cầu, $z^2$ có trung bình $\frac13$, cho $\frac23$. Không phương pháp nào không dùng rối làm tốt hơn tính trung bình, nên một độ trung thực đo được trên $\frac23$, tính cả sai số, cho thấy thí nghiệm đã dùng rối lượng tử chứ không chỉ một thông điệp cổ điển.
:::
:::

::: exercise 7 · Thử thách
Qubit 1 và 2 dùng chung một cặp Bell, qubit 3 và 4 cũng vậy. Alice giữ qubit 2 và 3 và dịch chuyển qubit 2 sang qubit 4, dùng cặp 3 và 4. Qubit 1 và 4 kết thúc ở trạng thái nào? Chỉ dùng sự thật rằng dịch chuyển lượng tử, kèm phép hiệu chỉnh, tác động lên trạng thái của qubit 2 như một sợi dây nối từ qubit 2 sang qubit 4.

::: solution
Dịch chuyển lượng tử là một chuỗi phép toán tuyến tính cố định theo sau là một phép hiệu chỉnh, và nó mang mọi trạng thái của qubit 2 sang qubit 4 mà không thay đổi. Theo tính tuyến tính, nó làm điều tương tự với từng số hạng của một chồng chập, kể cả các số hạng rối với qubit 1. Viết cặp đầu tiên là $\frac{1}{\sqrt2}(\ket{0}_1\ket{0}_2 + \ket{1}_1\ket{1}_2)$: dịch chuyển qubit 2 biến nó thành $\frac{1}{\sqrt2}(\ket{0}_1\ket{0}_4 + \ket{1}_1\ket{1}_4)$. Qubit 1 và 4, chưa từng tương tác với nhau, giờ dùng chung một cặp Bell. Đây là hoán đổi rối.
:::
:::
