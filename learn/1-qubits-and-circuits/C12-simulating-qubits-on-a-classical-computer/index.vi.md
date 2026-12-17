---
title: Mô phỏng qubit trên máy tính cổ điển
dek: "Tháng 10 năm 2019, Google và IBM bất đồng với nhau tới hơn một triệu lần về thời gian một siêu máy tính cần để bắt chước 53 qubit, và ba năm sau, một nhóm thứ ba làm được việc đó trong 15 giờ. Các con số khác nhau vì các phương pháp khác nhau. Bài này cho thấy một máy tính cổ điển chạy một mạch lượng tử thế nào, vì sao phương pháp thông thường tăng gấp đôi chi phí với mỗi qubit, và ba cách tránh sự nhân đôi đó: lần theo các đường đi, rút gọn mạng tensor, và theo dõi các stabilizer."
keywords: ["mô phỏng cổ điển", "mô phỏng vectơ trạng thái", "mô phỏng Schrödinger", "tích phân đường Feynman", "tổng theo đường đi", "mạng tensor", "treewidth", "hình thức luận stabilizer", "định lý Gottesman-Knill", "mạch Clifford", "Stim", "ưu thế lượng tử", "Sycamore", "chi phí bộ nhớ"]
before: "Bài 0.4 cho cách đếm bộ nhớ của một vectơ trạng thái, Bài 1.5 cho mạch trên nhiều qubit, và Bài 1.10 cho cổng Clifford và cổng T."
objectives:
  - Tác động một cổng lên vectơ trạng thái bằng cách cập nhật từng cặp biên độ, và ước lượng bộ nhớ cùng thời gian của một lần mô phỏng
  - Tính một biên độ dưới dạng tổng theo các đường đi, và giải thích sự đánh đổi giữa bộ nhớ và thời gian mà nó mang lại
  - Mô tả mô phỏng bằng mạng tensor khai thác điều gì, và vì sao một số mạch trên nhiều qubit lại dễ mô phỏng
  - Theo dõi một mạch Clifford bằng các stabilizer, và giải thích vì sao cổng T là thứ khiến việc mô phỏng trở nên khó
reading:
  - ref: arute-2019
    where: "Bài báo, và mục về mô phỏng cổ điển"
    why: "Thí nghiệm 53 qubit và ước lượng của Google về chi phí cổ điển."
  - ref: pednault-2019
    where: "Các mục 1 và 2"
    why: "Ước lượng phản bác của IBM, lưu toàn bộ vectơ trạng thái trên ổ đĩa."
  - ref: pan-chen-zhang-2022
    where: "Bài báo"
    why: "Mô phỏng bằng mạng tensor đã tạo ra các mẫu cho mạch 53 qubit trên GPU."
  - ref: markov-shi-2008
    where: "Các mục 1 và 2"
    why: "Vì sao chi phí rút gọn mạng tensor của một mạch phụ thuộc vào hình dạng cách nối dây của nó."
  - ref: aaronson-gottesman-2004
    where: "Các mục 1 đến 3"
    why: "Mô phỏng nhanh các mạch Clifford bằng một bảng toán tử Pauli, phương pháp trong bài này."
  - ref: nielsen-chuang
    where: "Mục 10.5.4, The Gottesman-Knill theorem"
    why: "Định lý được phát biểu và chứng minh bằng ngôn ngữ stabilizer."
quiz:
  - q: "Một vectơ trạng thái đầy đủ của 34 qubit cần bao nhiêu bộ nhớ, với 16 byte mỗi biên độ?"
    options: ["34 × 16 byte", "16 GiB", "256 GiB", "16 TiB"]
    answer: 2
    why: "$2^{34} \\times 16 = 2^{38}$ byte, tức 256 GiB."
  - q: "Trong mô phỏng vectơ trạng thái, thời gian cho một cổng tăng thế nào theo số qubit $n$?"
    options: ["Như $2^n$, vì mọi biên độ đều được cập nhật", "Tuyến tính theo $n$", "Không tăng", "Như $n^2$"]
    answer: 0
    why: "Một cổng một qubit cập nhật $2^{n-1}$ cặp biên độ, nên khối lượng công việc gấp đôi với mỗi qubit."
  - q: "Phương pháp tổng theo đường đi đánh đổi điều gì?"
    options: ["Độ chính xác lấy tốc độ", "Thời gian lấy bộ nhớ: nhanh hơn nhưng cần nhiều bộ nhớ hơn", "Bộ nhớ lấy thời gian: gần như không lưu gì, nhưng số đường đi gấp đôi với mỗi cổng rẽ nhánh", "Không gì cả; nó giống hệt phương pháp vectơ trạng thái"]
    answer: 2
    why: "Mỗi đường đi chỉ cần ít bộ nhớ, nhưng một mạch có $h$ cổng Hadamard có $2^h$ đường đi cần cộng lại."
  - q: "Mạch nào sau đây có thể được một máy tính xách tay thông thường mô phỏng chính xác trên 1,000 qubit?"
    options: ["Một mạch gồm các cổng H và CNOT chuẩn bị trạng thái GHZ 1,000 qubit", "Mọi mạch gồm 1,000 cổng", "Một mạch ngẫu nhiên với cổng T trên mọi qubit", "Không mạch nào: 1,000 qubit luôn là quá nhiều"]
    answer: 0
    why: "H và CNOT là cổng Clifford. Tác dụng của chúng lên một bảng 1,000 toán tử Pauli có thể được theo dõi trong thời gian đa thức, dù trạng thái rối tới đâu."
  - q: "Vì sao các ước lượng cho việc mô phỏng mạch 53 qubit của Google trải từ 10,000 năm xuống 15 giờ?"
    options: ["Mỗi lần là một mạch khác nhau", "Hai trong các nhóm đã tính nhầm", "Siêu máy tính nhanh lên một triệu lần từ 2019 tới 2022", "Mỗi ước lượng giả định một phương pháp và một cỗ máy khác nhau, và các phương pháp tốt hơn liên tục xuất hiện"]
    answer: 3
    why: "Chỉ dùng bộ nhớ trong, bộ nhớ cộng ổ đĩa, và mạng tensor trên GPU có chi phí rất khác nhau. Một tuyên bố về ưu thế lượng tử là một tuyên bố về phương pháp cổ điển tốt nhất, kể cả những phương pháp chưa được tìm ra."
---

Ngày 23 tháng 10 năm 2019, tạp chí *Nature* đăng một bài báo của một nhóm ở Google. Bộ xử lý của họ, Sycamore, đã chạy các mạch ngẫu nhiên trên 53 qubit hoạt động và lấy mẫu đầu ra của một mạch một triệu lần trong khoảng 200 giây. Bài báo ước lượng rằng một siêu máy tính hàng đầu sẽ cần khoảng 10,000 năm cho cùng nhiệm vụ. Cùng tuần đó, một nhóm ở IBM đăng một bản tiền ấn phẩm lập luận rằng siêu máy tính Summit có thể làm việc này trong khoảng hai ngày rưỡi, bằng cách giữ toàn bộ danh sách biên độ trên ổ đĩa thay vì trong bộ nhớ. Không ai chạy phép tính đó. Năm 2022, Pan Feng, Chen Keyang và Pan Zhang ở Bắc Kinh tạo ra các mẫu cho cùng những mạch đó trong khoảng 15 giờ trên 512 GPU, bằng một phương pháp không bao giờ viết danh sách đó ra.
{: .lead-in }

Ba con số không phải ba lần đo cùng một thứ. Mỗi con số giả định một phương pháp và một cỗ máy, và chúng chênh nhau tới khoảng sáu triệu lần. Bài 0.4 đã đếm bộ nhớ mà một danh sách biên độ đầy đủ cần. Bài này cho thấy một trình mô phỏng dùng danh sách đó thế nào, và ba cách chính để tránh phải lưu nó.

## Phương pháp vectơ trạng thái

Phương pháp thông thường giữ cả $2^n$ biên độ trong bộ nhớ và cập nhật chúng theo từng cổng. Một cổng một qubit $U$ trên qubit $k$ chỉ trộn các biên độ có nhãn khác nhau ở vị trí của qubit $k$. Các biên độ đó đi theo cặp, và mỗi cặp $(a, b)$, tức các biên độ có 0 và có 1 ở vị trí đó, được thay bằng

$$ \begin{pmatrix} a \\ b \end{pmatrix} \;\to\; U \begin{pmatrix} a \\ b \end{pmatrix}. $$

Chẳng hạn, H trên qubit thứ hai trong hai qubit ghép $\ket{00}$ với $\ket{01}$, và $\ket{10}$ với $\ket{11}$. Trình mô phỏng đứng sau mọi hình tương tác trong khoá học này làm đúng như vậy. Trong mã của nó, các vị trí được đếm từ bên phải, như phần lớn các trình mô phỏng (Bài 0.4 đã bàn về thứ tự):

```js
// apply the 2x2 matrix u to the qubit stored at bit position k (complex arithmetic)
const bit = 1 << k;
for (let i = 0; i < amps.length; i++) {
  if (i & bit) continue;              // visit each pair once, from its 0 member
  const a = amps[i], b = amps[i | bit];
  amps[i]       = u[0][0] * a + u[0][1] * b;
  amps[i | bit] = u[1][0] * a + u[1][1] * b;
}
```

Một cổng hai qubit làm tương tự với các nhóm bốn biên độ. Để đo, cộng $\abs{a}^2$ trên các biên độ khớp nhau ở các qubit được đo; để lấy mẫu, rút nhãn với xác suất $\abs{a}^2$.

::: result Chi phí mô phỏng vectơ trạng thái
Mô phỏng một mạch $g$ cổng trên $n$ qubit bằng vectơ trạng thái đầy đủ cần $2^n$ số phức trong bộ nhớ, mỗi số 16 byte ở độ chính xác kép, và thời gian tỉ lệ với $g \cdot 2^n$.
:::

Mỗi cổng đọc và ghi toàn bộ danh sách, nên trên thực tế tốc độ được quyết định bởi việc di chuyển bộ nhớ nhanh tới đâu; phần tính toán số học thì rẻ hơn nhiều. Khi danh sách quá lớn cho một máy, nó được chia cho nhiều máy, dùng vị trí của một số qubit để chọn máy. Các cổng trên những qubit khác chạy cục bộ; một cổng trên một trong các qubit chọn máy sẽ ghép các biên độ nằm trên những máy khác nhau, và hai nửa phải được trao đổi qua mạng, thường là bước chậm nhất.

<figure class="wg-fig">
<div class="wg" data-widget="cost"><p class="wg-alt">Chi phí mô phỏng tương tác. Một thanh trượt đặt số qubit từ 1 tới 60, và các nút chọn 16 hoặc 8 byte mỗi biên độ. Một biểu đồ với trục bộ nhớ logarit, từ kibibyte tới exbibyte, vẽ bộ nhớ của một vectơ trạng thái đầy đủ, tăng rất dốc, và của một bảng stabilizer cho các mạch chỉ gồm cổng Clifford, vẫn rất nhỏ. Các ô hiển thị số biên độ và cả hai kích thước bộ nhớ. Một nút đo thời gian các cổng Hadamard thật trên vectơ trạng thái từ 12 tới 22 qubit ngay trong trình duyệt, liệt kê thời gian mỗi cổng cho từng kích thước, và dùng tốc độ đo được để ước lượng thời gian cho một cổng và cho 1,000 cổng ở số qubit đã chọn.</p></div>
<figcaption><b>Tự thử.</b> Bấm <i>Đo trình duyệt này</i> và kiểm tra rằng thêm hai qubit khiến mỗi cổng chậm đi khoảng bốn lần. Sau đó kéo tới 30, 40 và 53 qubit và đọc bộ nhớ cùng thời gian mỗi cổng. So sánh hai đường ở 53.</figcaption>
</figure>

::: pitfall "Gấp đôi số qubit nghĩa là gấp đôi khối lượng công việc"
Thêm một qubit đã là gấp đôi khối lượng công việc. Đi từ 30 lên 60 qubit nhân bộ nhớ và thời gian lên $2^{30}$, khoảng một tỉ lần, và đó là lý do các kỷ lục mô phỏng chỉ tiến lên vài qubit mỗi lần.
:::

## Tổng theo đường đi: ít bộ nhớ, nhiều thời gian hơn

Có một cách tính một biên độ đơn lẻ mà không cần lưu danh sách. Chèn một tổng trên các trạng thái cơ sở vào giữa mỗi cặp cổng:

$$ \langle x | U_g \cdots U_2 U_1 | 0 \rangle \;=\; \sum_{y_1, \dots, y_{g-1}} \langle x | U_g | y_{g-1} \rangle \cdots \langle y_2 | U_2 | y_1 \rangle \langle y_1 | U_1 | 0 \rangle. $$

Mỗi lựa chọn nhãn trung gian là một **đường đi** (path), và đóng góp của nó là tích của các phần tử ma trận. Phần lớn các cổng đưa một trạng thái cơ sở thành một trạng thái cơ sở duy nhất nhân với một pha: X, Z, S, T, CNOT và CZ đều vậy. Với những cổng đó, chỉ một đường đi tiếp tục và không có gì rẽ nhánh. Một cổng như H đưa một trạng thái cơ sở thành hai, nên mỗi cổng H nhân đôi số đường đi.

::: example Giao thoa là các đường đi triệt tiêu nhau
Tính $\langle 0 | H T H | 0 \rangle$. Cổng H đầu tiên đưa $\ket{0}$ tới $\ket{0}$ và tới $\ket{1}$, mỗi nhánh với biên độ $\frac{1}{\sqrt2}$. T giữ nguyên mỗi nhãn, nhân đường đi $\ket{1}$ với $\omega = e^{i\pi/4}$. Cổng H thứ hai đưa cả hai trở về $\ket{0}$ với biên độ $\frac{1}{\sqrt2}$. Hai đường đi, nên

$$ \langle 0 | HTH | 0 \rangle = \tfrac12 + \tfrac12\,\omega = \tfrac12(1 + \omega), \qquad \abs{\tfrac12(1 + \omega)}^2 = \tfrac{1 + \cos 45°}{2} \approx 0.854. $$
:::

::: result Chi phí của tổng theo đường đi
Một biên độ của một mạch có $h$ cổng rẽ nhánh là tổng của tối đa $2^h$ số hạng, mỗi số hạng được tính với bộ nhớ tỉ lệ với $n + g$.
:::

Phương pháp này đánh đổi bộ nhớ lấy thời gian. Với một mạch nhiều qubit và ít cổng rẽ nhánh, nó là lựa chọn tốt hơn; với các mạch sâu có nhiều cổng H, số đường đi tăng vượt xa $2^n$. Các trình mô phỏng thực tế kết hợp cả hai: chia các qubit thành nhóm, giữ một vectơ trạng thái cho mỗi nhóm, và chỉ lấy tổng theo đường đi cho những cổng nối các nhóm với nhau.

## Mạng tensor: để hình dạng của mạch quyết định

Tổng theo đường đi có thể được tổ chức tốt hơn nhiều. Coi mỗi cổng là một bảng số nhỏ, một **tensor**, với một chỉ số cho mỗi dây đi vào và đi ra: bốn phần tử cho một cổng một qubit, mười sáu cho một cổng hai qubit. Một biên độ là kết quả của việc nhân tất cả các bảng này với nhau và lấy tổng trên mọi dây bên trong, và các tổng có thể được tính theo thứ tự bất kỳ. Tính lần lượt từng dây theo thời gian là phương pháp vectơ trạng thái. Không tính tổng nào cho tới cuối là tổng theo đường đi. Một thứ tự tốt, được chọn cho từng mạch cụ thể, giữ cho các bảng trung gian nhỏ.

Igor Markov và Yaoyun Shi chứng minh năm 2008 rằng chi phí của thứ tự tốt nhất tăng theo hàm mũ của một thước đo mức độ rối rắm trong cách nối dây của mạch, gọi là **treewidth**, chứ không theo số qubit. Các mạch nông và các mạch có qubit chủ yếu tương tác với hàng xóm gần trên một đường thẳng có thể được mô phỏng với số qubit nhiều hơn hẳn mức một vectơ trạng thái chứa được. Một họ phương pháp liên quan, trạng thái tích ma trận (matrix product states), lưu trạng thái thành một chuỗi tensor có kích thước tăng theo độ rối giữa phần trái và phần phải của chuỗi. Rối ít thì tensor nhỏ.

Đây là điều Pan, Chen và Zhang đã làm với các mạch của Google. Họ không bao giờ tạo ra danh sách $2^{53}$ biên độ; họ rút gọn mạng tensor của mạch theo một thứ tự được chọn cẩn thận, trên GPU, để tính xác suất của nhiều chuỗi đầu ra cùng lúc.

## Mạch Clifford: dễ ở mọi kích thước

Có một lớp mạch dễ dù dùng bao nhiêu qubit và dù trạng thái của nó rối tới đâu. Thay vì các biên độ, hãy theo dõi các toán tử Pauli giữ nguyên trạng thái. Trạng thái ban đầu $\ket{0\cdots0}$ được giữ nguyên bởi $Z_1, Z_2, \dots, Z_n$, trong đó $Z_k$ là Z trên qubit $k$; $n$ toán tử này xác định hoàn toàn trạng thái đó, và được gọi là các **stabilizer** của nó. Khi một cổng $U$ tác động, mỗi stabilizer $P$ trở thành $U P U^\dagger$. Với các cổng Clifford của Bài 1.10, kết quả luôn là một chuỗi Pauli khác, theo những quy tắc đơn giản:

<div class="table-wrap" markdown="1">

| Cổng | Quy tắc |
|---|---|
| H | $X \to Z$, $\;Z \to X$ |
| S | $X \to Y$, $\;Z \to Z$ |
| CNOT, điều khiển $c$, đích $t$ | $X_c \to X_c X_t$, $\;Z_t \to Z_c Z_t$, $\;X_t$ và $Z_c$ không đổi |

</div>

::: example Một cặp Bell trong hai dòng
Bắt đầu với các stabilizer $Z_1$ và $Z_2$. Sau H trên qubit 1, chúng là $X_1$ và $Z_2$. Sau CNOT từ qubit 1 sang qubit 2, chúng là $X_1 X_2$ và $Z_1 Z_2$. Đó là các stabilizer của $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$: nó không đổi khi lật cả hai qubit, và khi tác động Z lên cả hai. Đo qubit 1 cho kết quả ngẫu nhiên, vì $Z_1$ không giao hoán với $X_1 X_2$, và khi đo xong thì qubit 2 khớp theo, vì $Z_1 Z_2$ vẫn còn đó.
:::

Mỗi stabilizer trong $n$ stabilizer là một chuỗi $n$ chữ cái Pauli, nên bảng chiếm khoảng $2n^2$ bit, hai bit cho mỗi chữ cái Pauli, và mỗi cổng cập nhật các chữ cái của một hoặc hai qubit.

::: result Định lý Gottesman–Knill
Các mạch bắt đầu từ một trạng thái cơ sở và chỉ dùng cổng Clifford, phép đo Pauli, và các cổng được điều khiển bởi kết quả đo có thể được mô phỏng trên máy tính cổ điển trong thời gian đa thức theo số qubit.
:::

Điều đó bao gồm các cặp Bell, trạng thái GHZ, mạch dịch chuyển lượng tử, và phần lớn các mạch sửa lỗi. Vì vậy riêng rối lượng tử không phải là thứ khiến máy tính lượng tử khó bắt chước. Thành phần khó là cổng T: $T X T^\dagger = \frac{1}{\sqrt2}(X + Y)$ là tổng của hai chuỗi Pauli, nên mỗi cổng T có thể nhân đôi số số hạng mà bảng cần. Các trình mô phỏng xây dựng trên ý tưởng này chạy trong thời gian hàm mũ theo số cổng T nhưng chỉ đa thức theo số qubit. Bài 1.10 đã chỉ ra cổng T là tài nguyên đắt đỏ của một máy có sửa lỗi; chúng cũng là tài nguyên mà một trình mô phỏng cổ điển không thể bắt chước với chi phí thấp.

::: pitfall "Rối lượng tử là thứ khiến mạch lượng tử khó mô phỏng"
Một trạng thái GHZ trên một triệu qubit rối cực đại qua mọi lát cắt mà vẫn mô phỏng dễ dàng bằng stabilizer. Rối lượng tử là cần thiết cho một mạch khó, nhưng chưa đủ. Các mạch khó kết hợp rối lượng tử với các cổng nằm ngoài tập Clifford, trong một cách nối dây đánh bại được mạng tensor.
:::

::: pitfall "Một trình mô phỏng xử lý được 50 qubit thì chạy được mọi mạch 50 qubit"
Các kỷ lục cho mô phỏng lớn được lập trên những mạch cụ thể, bằng các phương pháp khai thác cấu trúc của chúng. Một trình mô phỏng vectơ trạng thái $n$ qubit chạy được mọi mạch $n$ qubit; một trình mô phỏng mạng tensor hay stabilizer trên nhiều qubit hơn hẳn chỉ chạy được các mạch có hình dạng hoặc bộ cổng phù hợp.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Mọi hình tương tác trong khoá học này đều chạy một trình mô phỏng vectơ trạng thái ngay trong trình duyệt của bạn, một tệp ngắn được kiểm tra bởi một bộ kiểm thử tự động, với đúng vòng lặp ở trên. Phần mềm nghiên cứu cung cấp cùng phương pháp này ở quy mô lớn: Qiskit, Cirq và CUDA-Q đều có trình mô phỏng vectơ trạng thái, và phần lớn các framework cũng có phương pháp stabilizer và mạng tensor. GPU rất hợp với vòng lặp vectơ trạng thái, vì đó là một lượt duyệt bộ nhớ dài và đều đặn.

Nghiên cứu sửa lỗi dựa nhiều vào mô phỏng stabilizer. Vì các mạch sửa lỗi gồm cổng Clifford và phép đo Pauli, với lỗi được mô hình hoá thành các toán tử Pauli ngẫu nhiên, chúng có thể được lấy mẫu với hàng nghìn qubit. Stim của Craig Gidney, công bố năm 2021, là một trình mô phỏng loại này được dùng rộng rãi. Bài 6.3 theo dõi cuộc so tài giữa các thí nghiệm lượng tử và các trình mô phỏng cổ điển bắt đầu từ bài báo Sycamore.
:::

## Tóm tắt

- Một trình mô phỏng vectơ trạng thái lưu $2^n$ biên độ và tác động một cổng bằng cách cập nhật từng cặp (hoặc nhóm bốn) biên độ. Bộ nhớ là $16 \cdot 2^n$ byte và thời gian tăng như $g \cdot 2^n$.
- Tổng theo đường đi tính một biên độ với ít bộ nhớ, đổi lại tối đa $2^h$ số hạng cho $h$ cổng rẽ nhánh. Các phương pháp lai chia đôi sự khác biệt.
- Mạng tensor rút gọn các cổng của mạch theo một thứ tự khéo léo; chi phí phụ thuộc vào cách nối dây của mạch, tức treewidth, chứ không vào số qubit.
- Các mạch Clifford được theo dõi bằng một bảng $n$ stabilizer trong thời gian đa thức (Gottesman–Knill), dù trạng thái rối tới đâu. Cổng T là thứ phá vỡ điều này.
- Các ước lượng giai đoạn 2019–2022 cho 53 qubit khác nhau vì các phương pháp khác nhau. Một tuyên bố về ưu thế lượng tử là một tuyên bố về phương pháp cổ điển tốt nhất.

## Bài tập

::: exercise 1 · Khởi động
Liệt kê các cặp trạng thái cơ sở mà một cổng trên qubit đầu tiên trong ba qubit cập nhật cùng nhau. Có bao nhiêu cặp, và việc cập nhật cần bao nhiêu phép nhân số phức?

::: solution
Các cặp chỉ khác nhau ở vị trí đầu tiên: $(\ket{000}, \ket{100})$, $(\ket{001}, \ket{101})$, $(\ket{010}, \ket{110})$, $(\ket{011}, \ket{111})$. Đó là $2^{3-1} = 4$ cặp, và mỗi cặp cần 4 phép nhân cho ma trận $2 \times 2$, tổng cộng 16.
:::
:::

::: exercise 2 · Khởi động
Một vectơ trạng thái 40 qubit chiếm bao nhiêu bộ nhớ ở độ chính xác kép, và ở độ chính xác đơn? Bao nhiêu qubit vừa trong 64 GiB ở độ chính xác kép?

::: solution
$2^{40} \times 16 = 2^{44}$ byte $= 16$ TiB, và một nửa số đó, 8 TiB, ở độ chính xác đơn. Với 64 GiB $= 2^{36}$ byte, ta cần $2^n \times 2^4 \le 2^{36}$, nên $n \le 32$.
:::
:::

::: exercise 3 · Cốt lõi
Tính $\langle 1 | H T H | 0 \rangle$ dưới dạng tổng theo đường đi, và kiểm tra rằng hai xác suất, cho 0 và cho 1, cộng lại bằng 1.

::: solution
Các đường đi giống như trong ví dụ, nhưng cổng H thứ hai đưa $\ket{1}$ tới $\ket{1}$ với biên độ $-\frac{1}{\sqrt2}$. Vậy $\langle 1 | HTH | 0 \rangle = \frac12 - \frac12\omega = \frac12(1 - \omega)$, với xác suất $\frac{\abs{1 - \omega}^2}{4} = \frac{2 - 2\cos 45°}{4} = \frac{1 - \cos 45°}{2} \approx 0.146$. Cộng với $0.854$ được 1.
:::
:::

::: exercise 4 · Cốt lõi
Theo dõi các stabilizer qua mạch GHZ của Bài 1.6: H trên qubit 1, rồi CNOT từ 1 sang 2, rồi CNOT từ 2 sang 3. Các stabilizer cuối cùng cho biết gì về việc đo cả ba qubit?

::: solution
Ban đầu: $Z_1, Z_2, Z_3$. Sau H trên 1: $X_1, Z_2, Z_3$. Sau CNOT 1→2: $X_1 X_2,\; Z_1 Z_2,\; Z_3$. Sau CNOT 2→3: $X_1 X_2 X_3,\; Z_1 Z_2,\; Z_2 Z_3$. Hai stabilizer sau cho biết qubit 1 và 2 khớp nhau và qubit 2 và 3 khớp nhau, nên cả ba kết quả bằng nhau. Không có $Z_k$ đơn lẻ nào trong các stabilizer, và mỗi toán tử đó phản giao hoán với $X_1 X_2 X_3$, nên giá trị chung là ngẫu nhiên: 000 hoặc 111, mỗi kết quả với xác suất $\frac12$.
:::
:::

::: exercise 5 · Cốt lõi
Một vectơ trạng thái 45 qubit ở độ chính xác kép được chia đều cho $2^{10} = 1{,}024$ máy. Mỗi máy giữ bao nhiêu bộ nhớ? Những cổng nào cần liên lạc giữa các máy?

::: solution
Toàn bộ danh sách là $2^{45} \times 16 = 2^{49}$ byte, 512 TiB. Mỗi máy giữ $2^{49} / 2^{10} = 2^{39}$ byte, 512 GiB. Mười trong 45 vị trí qubit chọn máy. Một cổng trên bất kỳ qubit nào trong 35 qubit còn lại ghép các biên độ trên cùng một máy. Một cổng trên một trong mười qubit kia ghép các biên độ trên hai máy khác nhau, và chúng phải trao đổi dữ liệu.
:::
:::

::: exercise 6 · Thử thách
Một trình mô phỏng tốn 2 ns cho mỗi biên độ với mỗi cổng. Ước lượng thời gian cho một mạch 1,000 cổng trên 30 qubit, và trên 40 qubit. Một máy tính nhanh hơn 1,000 lần cho phép thêm bao nhiêu qubit, với cùng thời gian chạy?

::: solution
Ở 30 qubit, mỗi cổng mất $2^{30} \times 2$ ns $\approx 2.1$ s, nên 1,000 cổng mất khoảng 2,100 s, chừng 36 phút. Ở 40 qubit, nhân với $2^{10} = 1{,}024$: khoảng 25 ngày. Tăng tốc một nghìn lần là khoảng $2^{10}$, nên nó mua được 10 qubit, cùng đáp án mà Bài 0.4 đã tìm ra cho bộ nhớ.
:::
:::

::: exercise 7 · Thử thách
Chứng minh rằng $T X T^\dagger = \frac{1}{\sqrt2}(X + Y)$. Bắt đầu từ stabilizer $X_1$ của $\ket{+}$, một cổng T biến nó thành gì? Vì sao một mạch có $t$ cổng T, theo cách tiếp cận này, cần tới $2^t$ chuỗi Pauli cho mỗi stabilizer?

::: solution
$T X T^\dagger = \begin{pmatrix} 0 & \bar\omega \\ \omega & 0 \end{pmatrix}$, và $\frac{1}{\sqrt2}(X + Y) = \frac{1}{\sqrt2}\begin{pmatrix} 0 & 1 - i \\ 1 + i & 0 \end{pmatrix}$, hai ma trận bằng nhau vì $\omega = \frac{1 + i}{\sqrt2}$. Vậy stabilizer $X_1$ của $\ket{+}$ trở thành $\frac{1}{\sqrt2}(X_1 + Y_1)$, tổng của hai chuỗi Pauli. Các cổng Clifford đưa mỗi chuỗi trong một tổng thành một chuỗi, nhưng mỗi cổng T tác động lên một chữ cái X hoặc Y có thể tách một chuỗi thành hai, nên sau $t$ cổng T có thể có $2^t$ chuỗi. Chi phí tăng theo hàm mũ của số cổng T và chỉ đa thức theo số qubit.
:::
:::
