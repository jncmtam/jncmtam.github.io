---
title: Phép đo và cơ sở
dek: "Tháng 2 năm 1922, một nam châm ở Frankfurt tách một chùm nguyên tử bạc gọn gàng làm hai. Nối ba nam châm như vậy, đứng, nằm ngang, đứng, thì một nửa số nguyên tử đã được phân loại là hướng lên lại đi ra theo hướng xuống. Bài này giải thích một phép đo hỏi qubit điều gì, cách hỏi theo một trục bất kỳ, và vì sao câu trả lời xoá đi câu trả lời trước đó."
keywords: ["phép đo", "cơ sở", "cơ sở đo", "cơ sở tính toán", "cơ sở X", "cơ sở Y", "phép đo xạ ảnh", "sụp đổ trạng thái", "quy tắc Born", "Stern-Gerlach", "giá trị kỳ vọng", "đại lượng quan sát được", "chụp cắt lớp", "đọc kết quả", "phân biệt trạng thái"]
before: "Bài 1.2: mặt cầu Bloch, và quy tắc rằng hai trạng thái cách nhau một góc Θ cho cùng đáp án với xác suất cos²(Θ/2). Tích trong ở Bài 0.2 và giá trị trung bình ở Bài 0.5 sẽ có ích."
objectives:
  - Mô tả phép đo một qubit như một lựa chọn giữa hai điểm đối nhau của mặt cầu Bloch, và tính các xác suất của nó
  - Nói được qubit ở trạng thái nào sau phép đo, và dự đoán kết quả của một chuỗi phép đo theo các trục khác nhau
  - Đo theo $x$, $y$ hay một trục bất kỳ trên phần cứng chỉ đọc được 0 hoặc 1, bằng cách đặt đúng cổng trước khi đọc
  - Dựng lại vectơ Bloch của một qubit từ giá trị trung bình của nhiều phép đo, và giải thích vì sao một bản sao không bao giờ đủ
reading:
  - ref: feynman-iii
    where: "Chương 5, Spin One; Chương 6, Spin One-Half"
    why: "Feynman nối các nam châm Stern-Gerlach xoay ở những góc khác nhau và tính biên độ cho từng chùm, đúng lập luận mà bài này đi theo."
  - ref: nielsen-chuang
    where: "Mục 2.2.3, Quantum measurement; Mục 2.2.5, Projective measurements"
    why: "Tiên đề tổng quát về phép đo, với phép đo xạ ảnh và giá trị kỳ vọng được định nghĩa đầy đủ."
  - ref: gerlach-stern-1922-en
    where: "Toàn bộ bài báo, bốn trang"
    why: "Bản dịch tiếng Anh của báo cáo năm 1922. Hình vết bạc bị tách đôi nằm ở trang cuối."
  - ref: friedrich-herschbach-2003
    where: "Bài viết"
    why: "Một nhà sử học và một nhà hoá học đoạt giải Nobel kể lại thí nghiệm đã được làm thế nào, kể cả chuyện điếu xì gà, và vì sao cách giải thích nó phải chờ tới khái niệm spin."
  - ref: watrous-basics
    where: "Bài 1, Single systems"
    why: "Phép đo theo cơ sở chuẩn và theo các cơ sở khác, trình bày với ký hiệu gọn gàng và các ví dụ nhỏ."
quiz:
  - q: "Một qubit ở $\\ket{+}$ được đo theo cơ sở chuẩn và cho 1. Nó được đo lại ngay theo cơ sở chuẩn. Lần này khả năng ra 1 là bao nhiêu?"
    options: ["1", "$\\frac12$", "0", "$\\frac14$"]
    answer: 0
    why: "Phép đo đầu tiên để qubit lại ở $\\ket{1}$. Đo lại cùng cơ sở sẽ lặp lại đáp án một cách chắc chắn."
  - q: "Một máy tính lượng tử chỉ đọc được 0 hoặc 1. Đặt cổng nào trước khi đọc sẽ biến nó thành phép đo theo $x$, với 0 nghĩa là $\\ket{+}$?"
    options: ["X", "Z", "S", "H"]
    answer: 3
    why: "H hoán đổi $\\ket{+}$ với $\\ket{0}$ và $\\ket{-}$ với $\\ket{1}$, nên một kết quả 0 sau H nghĩa là qubit được tìm thấy ở $\\ket{+}$."
  - q: "Mũi tên của một trạng thái tạo góc 60° với một trục đo. Xác suất của đáp án ở đầu gần của trục đó là bao nhiêu?"
    options: ["0.5", "0.75", "0.25", "0.6"]
    answer: 1
    why: "Quy tắc là $\\cos^2\\frac{\\Theta}{2} = \\cos^2 30° = \\frac34$."
  - q: "Nhiều bản sao của một trạng thái được đo theo $x$, tính $+1$ cho $\\ket{+}$ và $-1$ cho $\\ket{-}$. Điểm trung bình tiến về đâu?"
    options: ["Xác suất của $\\ket{+}$", "Bằng 0, với mọi trạng thái", "Thành phần $x$ của vectơ Bloch của trạng thái", "Góc $\\varphi$"]
    answer: 2
    why: "Giá trị trung bình là $P(+) - P(-) = \\frac{1+x}{2} - \\frac{1-x}{2} = x$. Các trung bình theo $x$, $y$ và $z$ cùng nhau cho toàn bộ mũi tên."
  - q: "Các nguyên tử bạc được nam châm đứng phân loại là hướng lên đi qua một nam châm nằm ngang, và những nguyên tử được phân loại sang phải đi qua một nam châm đứng thứ hai. Bao nhiêu phần trong số đó đi ra theo hướng xuống?"
    options: ["Không nguyên tử nào", "Một phần tư", "Một nửa", "Tất cả"]
    answer: 2
    why: "Nam châm nằm ngang để mỗi nguyên tử chỉ sang phải, trên xích đạo của mặt cầu, cách cả hai cực 90°. Nam châm đứng sau đó cho hướng lên hoặc hướng xuống với khả năng như nhau."
---

Tháng 2 năm 1922, trong một phòng thí nghiệm ở Frankfurt, Walther Gerlach cho một chùm nguyên tử bạc mảnh đi qua giữa hai cực của một nam châm có hình dạng sao cho từ trường tăng mạnh từ cực này sang cực kia, rồi để các nguyên tử rơi lên một tấm kính. Mỗi nguyên tử bạc hành xử như một thanh nam châm tí hon. Nếu trục của nó có thể chỉ theo bất kỳ hướng nào, như kim la bàn, thì nam châm sẽ đẩy mỗi nguyên tử lên hoặc xuống một lượng bất kỳ nằm giữa hai cực trị, và vết trên tấm kính sẽ là một vệt nhoè. Thực tế, vết đó là hai đường riêng biệt với một khoảng trống ở giữa. Mọi nguyên tử đều bị đẩy hẳn lên hoặc hẳn xuống.
{: .lead-in }

Thí nghiệm là ý tưởng của Otto Stern, và hai người đã mất nhiều tháng với những lần chạy thất bại. Bretislav Friedrich và Dudley Herschbach, những người dựng lại câu chuyện năm 2003, kể rằng một vết ban đầu chỉ hiện ra được nhờ những điếu xì gà rẻ tiền của Stern: lưu huỳnh trong hơi thở của ông biến lớp bạc mờ nhạt thành bạc sunfua màu đen. Khi vết tách đôi rõ ràng xuất hiện, Gerlach gửi cho Niels Bohr một tấm bưu thiếp kèm ảnh chụp. "Chúng tôi chúc mừng ông vì lý thuyết của ông đã được xác nhận", tấm bưu thiếp viết. Lý do thì sai. Sự tách làm hai đến từ spin của electron, một ý tưởng mà George Uhlenbeck và Samuel Goudsmit đề xuất năm 1925. Còn kết quả thì vẫn đứng vững.

Bây giờ chỉ lấy những nguyên tử đã đi lên và cho chúng qua một nam châm thứ hai đặt nằm ngang. Chúng lại tách đôi, một nửa sang trái và một nửa sang phải. Giữ những nguyên tử đi sang phải và cho chúng qua một nam châm thứ ba, đặt đứng như nam châm đầu tiên. Mọi nguyên tử này đều đã được phân loại là hướng lên ở hai nam châm trước. Giờ một nửa trong số chúng đi ra theo hướng xuống. Bỏ nam châm nằm ngang đi thì không nguyên tử nào như vậy.

Các giáo trình, từ bộ bài giảng của Feynman trở đi, dùng chuỗi nam châm này để cho thấy phép đo làm gì. Spin của một nguyên tử bạc là một qubit, và tới cuối bài bạn sẽ dự đoán được mọi chùm trong chuỗi và chạy được cùng chuỗi đó trên một máy tính lượng tử.

## Phép đo hỏi: điểm nào trong hai điểm đối nhau

Bài 1.2 vẽ mọi trạng thái của một qubit thành một mũi tên trên mặt cầu Bloch, và thấy rằng các trạng thái ở hai điểm đối nhau là những trạng thái mà phép đo luôn phân biệt được. Phép đo một qubit được xây trên một cặp như thế. Nó hỏi qubit một câu có hai đáp án khả dĩ, và hai đáp án đó là hai điểm đối nhau của mặt cầu.

::: definition Phép đo theo một cơ sở
Một **cơ sở** (basis) của một qubit là một cặp trạng thái vuông góc $\ket{b_0}$ và $\ket{b_1}$, nằm ở hai đầu một đường kính của mặt cầu Bloch. **Đo theo cơ sở đó** cho đáp án $k$ với xác suất

$$ P(k) = \abs{\langle b_k|\psi\rangle}^2, $$

và để qubit lại ở trạng thái $\ket{b_k}$.
:::

Có ba cơ sở mang tên riêng, mỗi cơ sở ứng với một trục của mặt cầu:

<div class="table-wrap" markdown="1">

| Cơ sở | Hai đáp án | Trục của mặt cầu | Tên khác |
|---|---|---|---|
| Chuẩn, hay cơ sở tính toán | $\ket{0}$, $\ket{1}$ | $z$ | cơ sở Z |
| Hadamard | $\ket{+}$, $\ket{-}$ | $x$ | cơ sở X |
| Tròn | $\ket{+i}$, $\ket{-i}$ | $y$ | cơ sở Y |

</div>

Bài 1.1 chỉ đo theo cơ sở chuẩn, nơi $\langle 0|\psi\rangle = \alpha$ và $\langle 1|\psi\rangle = \beta$, nên quy tắc ở trên chính là $P(0) = \abs{\alpha}^2$ quen thuộc. Bài 1.2 tìm ra cùng xác suất đó dưới dạng một góc. Cả hai đều đúng với mọi cơ sở:

::: result Quy tắc Born cho một trục bất kỳ
Đo một qubit có vectơ Bloch $\vec r$ theo một trục $\vec n$, tức một vectơ đơn vị có hai đầu là hai đáp án $+$ và $-$. Khi đó

$$ P(+) = \cos^2\frac{\Theta}{2} = \frac{1 + \vec r\cdot\vec n}{2}, \qquad P(-) = \frac{1 - \vec r\cdot\vec n}{2}, $$

trong đó $\Theta$ là góc giữa $\vec r$ và $\vec n$.
:::

Dạng thứ hai suy ra từ dạng thứ nhất vì $\cos^2\frac{\Theta}{2} = \frac{1 + \cos\Theta}{2}$ và $\vec r\cdot\vec n = \cos\Theta$ với hai vectơ đơn vị. Đây là dòng hữu ích nhất của bài: khả năng của một đáp án là hình chiếu của mũi tên lên trục đo, được co giãn từ $[-1, 1]$ về $[0, 1]$.

Đây là nam châm đầu tiên trong chuỗi. Nam châm đứng đo theo $z$, với hướng lên là $\ket{0}$ và hướng xuống là $\ket{1}$. Các nguyên tử bạc rời lò với spin theo đủ mọi hướng, nên mỗi nguyên tử đi lên hay đi xuống với xác suất riêng của nó, và cả chùm tách thành hai nửa xấp xỉ bằng nhau. Mọi nguyên tử đi lên giờ đều ở $\ket{0}$.

## Câu trả lời thay thế trạng thái

Mệnh đề cuối của định nghĩa là phần gây ra thay đổi. Sau phép đo, qubit không còn ở $\ket{\psi}$ nữa. Nó nằm tại điểm mà nó đã trả lời. Trên mặt cầu, mũi tên nhảy tới một đầu của trục đo: đầu gần với xác suất $\cos^2\frac{\Theta}{2}$, đầu xa trong trường hợp còn lại.

Hai hệ quả suy ra ngay. Đo cùng một trục hai lần liên tiếp cho cùng một đáp án hai lần, vì sau đáp án đầu tiên mũi tên nằm đúng trên trục và $\Theta$ bằng 0. Đó là điều khiến phép đo hữu ích: đáp án có thể kiểm tra lại. Và đo theo một trục khác ngay sau đó sẽ bắt đầu từ mũi tên mới, nên trạng thái của qubit trước phép đo đầu tiên không còn quan trọng nữa.

Giờ hãy theo một nguyên tử qua chuỗi nam châm.

- **Nam châm thứ nhất, đặt đứng.** Nguyên tử đi lên. Trạng thái của nó là $\ket{0}$, cực bắc.
- **Nam châm thứ hai, nằm ngang.** Nó đo theo $x$. Cực bắc cách cả hai đầu trục $x$ 90°, nên $P(\text{phải}) = \cos^2 45° = \frac12$. Giả sử nguyên tử đi sang phải. Trạng thái của nó giờ là $\ket{+}$, trên xích đạo.
- **Nam châm thứ ba, đặt đứng.** Nó lại đo theo $z$. Mũi tên giờ nằm trên xích đạo, cách cả hai cực 90°, nên $P(\text{lên}) = P(\text{xuống}) = \frac12$.

Trong số các nguyên tử đã sang phải ở nam châm thứ hai, một nửa đi xuống ở nam châm thứ ba. Bỏ nam châm thứ hai đi thì các nguyên tử tới nam châm thứ ba vẫn ở cực bắc, nơi $P(\text{xuống}) = \cos^2 90° = 0$. Thêm một phép đo ở giữa đã khiến một đáp án vốn không thể xảy ra trở thành có thể.

Điều quan trọng là đáp án ở giữa có được ghi lại ở đâu đó hay không. Bài 1.1 đã cho thấy điều tương tự với photon: khi không gì trên đời lưu dấu đường đi, hai đường đi giao thoa; khi có bất cứ thứ gì lưu dấu, giao thoa biến mất. Một nam châm nằm ngang mà hai chùm của nó được gộp lại cẩn thận, không để lại dấu vết nào về hướng mỗi nguyên tử đã đi, sẽ để các nguyên tử vẫn ở cực bắc. Các nam châm trong chuỗi ghi lại đáp án qua vị trí nguyên tử rơi xuống, và chính bản ghi đó xoá đi hướng lên.

<figure class="wg-fig">
<div class="wg" data-widget="basis"><p class="wg-alt">Phép đo tương tác trên mặt cầu Bloch. Trạng thái của qubit là một mũi tên; trục đo là một đường nét đứt có hai đầu là hai đáp án khả dĩ. Một ô hiển thị góc giữa mũi tên và trục cùng các xác suất dự đoán, bằng bình phương cos của nửa góc. Các nút chuẩn bị qubit ở một trong sáu trạng thái có tên, chọn trục z, x, y hoặc một hướng bất kỳ, đo qubit một lần (đưa mũi tên tới đầu trục đã trả lời), hoặc đo 100 bản sao mới để tích luỹ số đếm. Một dòng lịch sử liệt kê các đáp án của qubit này theo thứ tự, và một ghi chú cho biết máy tính lượng tử thật sẽ đặt cổng nào trước khi đọc 0 hoặc 1.</p></div>
<figcaption><b>Tự thử.</b> Chạy chuỗi nam châm. Chuẩn bị |0⟩, chọn z và đo. Chọn x và đo. Chọn z và đo lại, rồi đọc dòng lịch sử: đáp án theo z có thể thay đổi. Sau đó chuẩn bị |+⟩, chọn x và bấm <i>100 bản sao mới</i>; chuyển sang z và làm lại.</figcaption>
</figure>

## Phần cứng chỉ đọc một trục, nên ta xoay câu hỏi

Máy tính lượng tử thật chỉ đọc qubit theo một cách. Một ion bẫy hoặc phát sáng dưới tia laser hoặc tối; một qubit siêu dẫn làm tần số của một bộ cộng hưởng nhỏ dịch về phía này hoặc phía kia. Dù thế nào, phần cứng cũng báo 0 hoặc 1, tức là một phép đo theo cơ sở chuẩn, dọc theo $z$.

Muốn hỏi về một trục khác, hãy xoay mặt cầu sao cho trục bạn muốn chỉ vào hai cực, rồi đọc. Giả sử cơ sở bạn muốn là $\ket{b_0} = U\ket{0}$ và $\ket{b_1} = U\ket{1}$ với một cổng $U$ nào đó. Tác động $U^\dagger$, cổng hoàn tác $U$, rồi đọc 0 hoặc 1. Xác suất đọc được $k$ là

$$ \abs{\langle k|U^\dagger|\psi\rangle}^2 = \abs{\langle b_k|\psi\rangle}^2, $$

đúng bằng xác suất của đáp án $\ket{b_k}$. Phép quay $U^\dagger$ đưa $\ket{b_0}$ lên cực bắc và $\ket{b_1}$ xuống cực nam, và vì quay mặt cầu giữ nguyên mọi góc, góc giữa qubit và mỗi đáp án không đổi.

<div class="table-wrap" markdown="1">

| Để đo theo | Tác động trước khi đọc | Khi đó 0 nghĩa là | Và 1 nghĩa là |
|---|---|---|---|
| $z$ | không gì cả | $\ket{0}$ | $\ket{1}$ |
| $x$ | $H$ | $\ket{+}$ | $\ket{-}$ |
| $y$ | $S^\dagger$, rồi $H$ | $\ket{+i}$ | $\ket{-i}$ |
| trục có các góc $(\theta, \varphi)$ | $R_z(-\varphi)$, rồi $R_y(-\theta)$ | đầu gần | đầu xa |

</div>

Hàng $y$ cần hai cổng vì không cổng nào trong danh sách của Bài 1.2 hoán đổi $\ket{+i}$ với $\ket{0}$. $S^\dagger$, một phần tư vòng quay ngược quanh $z$, đưa $\ket{+i}$ thành $\ket{+}$, rồi $H$ đưa $\ket{+}$ thành $\ket{0}$. Bài tập 3 kiểm tra đáp án còn lại.

Sau khi đọc, qubit ở $\ket{0}$ hoặc $\ket{1}$, tức phiên bản đã xoay của đáp án. Nếu qubit còn được dùng tiếp, tác động $U$ sẽ đặt nó tại $\ket{b_k}$ như định nghĩa nói. Phần lớn chương trình đo một qubit như thao tác cuối cùng trên nó, nên bước này thường được bỏ qua.

Một nam châm Stern-Gerlach nằm ngang làm cùng việc đó theo cách khác. Nó không bao giờ quay spin. Nó đo trực tiếp theo $x$, vì từ trường của nó hướng theo $x$. Trên một con chip chỉ có một cách đọc, và phép quay phải được thực hiện bằng một cổng.

## Trung bình của nhiều đáp án dựng lại mũi tên

Một phép đo cho một đáp án, $+$ hoặc $-$. Tính điểm các đáp án là $+1$ và $-1$ rồi lấy trung bình trên nhiều bản sao của cùng một trạng thái. Giá trị trung bình tiến tới

$$ P(+) - P(-) = \frac{1 + \vec r\cdot\vec n}{2} - \frac{1 - \vec r\cdot\vec n}{2} = \vec r\cdot\vec n. $$

Theo ba trục, ta thu được ba thành phần của mũi tên. Đo theo $z$ cho trung bình bằng $z$, điều Bài 1.2 đã tìm ra dưới dạng $P(0) - P(1)$; theo $x$ cho $x$; theo $y$ cho $y$. Theo ngôn ngữ của Bài 0.3, phép đo tính điểm theo $x$ chính là toán tử Hermite $X$, có các vectơ riêng là hai đáp án và các trị riêng là hai mức điểm, và giá trị kỳ vọng của nó là $\langle\psi|X|\psi\rangle = x$.

::: result Phép đo như những giá trị trung bình
Trung bình của các đáp án đã tính điểm theo một trục $\vec n$ là $\vec r\cdot\vec n$. Cụ thể

$$ \langle X\rangle = x, \qquad \langle Y\rangle = y, \qquad \langle Z\rangle = z. $$

Các trung bình theo ba trục xác định vectơ Bloch, và cùng với nó là trạng thái.
:::

Dựng lại một trạng thái theo cách này gọi là **chụp cắt lớp trạng thái** (state tomography), theo tên các phép chụp y khoa dựng lại cơ thể từ nhiều lát cắt. Mỗi giá trị trung bình đến từ một số hữu hạn lần chạy, nên mỗi thành phần đều có thanh sai số. Bài 0.5 cho biết độ lớn của nó: một đáp án tính điểm có phương sai $1 - c^2$, trong đó $c$ là giá trị trung bình thật, nên sau $N$ lần chạy sai số chuẩn là $\sqrt{(1 - c^2)/N}$. Một nghìn lần chạy cho mỗi trục xác định mỗi thành phần với sai lệch khoảng 0.03.

::: example Đọc một mũi tên từ số đếm
Một phòng thí nghiệm chuẩn bị một qubit 1,000 lần cho mỗi trục. Theo $z$, nó đọc được 0 trong 850 lần chạy; theo $x$, thu được $\ket{+}$ trong 860 lần; theo $y$, $\ket{+i}$ trong 502 lần.

Các giá trị trung bình là $z = \frac{850 - 150}{1000} = 0.70$, $x = \frac{860 - 140}{1000} = 0.72$ và $y = \frac{502 - 498}{1000} = 0.004$. Sai số chuẩn của chúng vào khoảng $\sqrt{(1 - 0.7^2)/1000} \approx 0.023$ cho $x$ và $z$, và khoảng 0.032 cho $y$, nên $y$ bằng 0 trong phạm vi thanh sai số.

Mũi tên nằm trong mặt phẳng $x$-$z$, nghiêng $\theta = \arccos 0.70 \approx 46°$ từ cực bắc về phía $x$, tức trạng thái $\cos 23°\ket{0} + \sin 23°\ket{1} \approx 0.92\ket{0} + 0.39\ket{1}$. Độ dài của mũi tên đo được là $\sqrt{0.70^2 + 0.72^2} \approx 1.004$, hơi lớn hơn độ dài mà bất kỳ mũi tên thật nào có thể có. Đó là nhiễu, và phần mềm chụp cắt lớp phải hiệu chỉnh nó.
:::

## Một bản sao không thể đọc trọn vẹn

Chụp cắt lớp cần nhiều bản sao. Chỉ với một bản sao, một phép đo cho một bit, và một bit không thể tiết lộ hai góc. Tệ hơn, nó thậm chí không phân biệt được hai trạng thái một cách đáng tin cậy, trừ khi chúng nằm ở hai điểm đối nhau.

Giả sử một người bạn đưa bạn một qubit, hoặc là $\ket{0}$ hoặc là $\ket{+}$, với khả năng như nhau, và bạn phải đoán đó là trạng thái nào. Đo theo $z$. Nếu đáp án là 1 thì qubit chắc chắn là $\ket{+}$, vì $\ket{0}$ không bao giờ cho 1. Nếu đáp án là 0 thì có thể là cả hai, và đoán $\ket{0}$ là tốt hơn. Bạn đoán đúng ba lần trong bốn. Bài tập 7 tìm một trục khéo hơn cho kết quả tốt hơn, và cho thấy không cách nào đạt tới chắc chắn: $\ket{0}$ và $\ket{+}$ cách nhau 90° trên mặt cầu, và không phép đo nào tách được các trạng thái không đối nhau.

Giới hạn này có hai mặt. Nó có nghĩa là không thể đọc một qubit như đọc một trang sách, và đó là một lý do các thuật toán lượng tử phải được thiết kế sao cho đáp án cuối cùng nằm ở một cực. Và nó có nghĩa là một kẻ do thám chặn được một qubit không thể biết trạng thái của nó mà không làm xáo trộn nó, đây là nền tảng của phân phối khoá lượng tử trong Phần 7. Nếu bạn sao chép được qubit trước, bạn có thể đo các bản sao và thoát khỏi giới hạn này. Bài 1.7 cho thấy bạn không làm được.

::: pitfall "Phép đo làm lộ ra một giá trị mà qubit đã có sẵn"
Trong chuỗi nam châm, một nguyên tử mang sẵn một giá trị lên hoặc xuống cố định sẽ giữ nguyên giá trị đó khi qua nam châm nằm ngang. Thực tế không phải vậy. Đáp án thuộc về câu hỏi được đặt ra không kém gì thuộc về qubit. Bài 1.9 đi xa hơn và cho thấy không danh sách đáp án nào do chính các hạt mang theo có thể tái tạo những gì các cặp qubit rối lượng tử làm được.
:::

::: pitfall "Khả năng ra 0 và 1 bằng nhau nghĩa là qubit một nửa là 0, một nửa là 1"
$\ket{+}$ và $\ket{-}$ đều cho 0 hoặc 1 với khả năng như nhau, vậy mà chúng là hai điểm đối nhau: phép đo theo $x$ luôn phân biệt được chúng. Xác suất trong một cơ sở không xác định được trạng thái. Bạn cần trung bình theo cả ba trục.
:::

::: pitfall "Đo theo x cần một đầu dò khác"
Trên máy tính lượng tử, nó chỉ cần thêm một cổng, $H$, trước cùng một bước đọc. Mọi cơ sở đều trở thành cơ sở chuẩn sau phép quay phù hợp. Đo theo một cơ sở đã xoay rẻ tới mức nhiều thuật toán dùng nó mà không cần chú thích gì.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Mọi máy tính lượng tử đều đọc qubit theo một trục duy nhất. Với ion bẫy, một tia laser được điều chỉnh sao cho ion ở một trong hai mức của nó tán xạ ánh sáng liên tục, còn ion ở mức kia thì tối; một camera hoặc bộ đếm photon coi ion sáng là một đáp án và ion tối là đáp án kia. Trong các bộ xử lý siêu dẫn, mỗi qubit được ghép với một bộ cộng hưởng vi sóng có tần số phụ thuộc nhẹ vào trạng thái của qubit. Một tín hiệu vi sóng ngắn gửi tới bộ cộng hưởng quay trở lại với pha bị dịch đi một lượng phụ thuộc vào qubit, và các bộ khuếch đại cùng mạch điện tử biến độ dịch đó thành 0 hoặc 1.

Trong các bộ công cụ lập trình như Qiskit, Cirq và CUDA-Q, một lệnh "measure" đơn thuần nghĩa là đo theo cơ sở chuẩn. Để đo theo $x$ hoặc $y$, lập trình viên, hoặc trình biên dịch, thêm các cổng trong bảng ở trên. Các quy trình hiệu chuẩn đo theo cả ba trục để kiểm tra trạng thái của từng qubit, tức là chụp cắt lớp ở quy mô một qubit, và bản thân bước đọc được kiểm tra bằng các ma trận nhầm lẫn (confusion matrix) của Bài 0.5, vì đôi khi một ion sáng bị đếm là tối và một kết quả 1 bị báo thành 0.
:::

## Tóm tắt

- Phép đo một qubit được xác định bởi một cơ sở: hai trạng thái vuông góc, ở hai điểm đối nhau của mặt cầu Bloch. Đáp án $k$ xuất hiện với xác suất $\abs{\langle b_k|\psi\rangle}^2$.
- Trên mặt cầu, khả năng của đáp án ở đầu trục $\vec n$ là $\cos^2\frac{\Theta}{2} = \frac{1 + \vec r\cdot\vec n}{2}$.
- Sau phép đo, qubit ở trạng thái mà nó đã trả lời. Lặp lại cùng phép đo cho cùng đáp án; một phép đo theo trục khác bắt đầu từ trạng thái mới.
- Trong chuỗi nam châm, phép đo nằm ngang đặt các nguyên tử lên xích đạo, nên nam châm đứng cuối cùng gửi một nửa trong số chúng xuống dưới.
- Phần cứng chỉ đọc theo cơ sở chuẩn. Để đo theo cơ sở $U\ket{0}, U\ket{1}$, hãy tác động $U^\dagger$ trước: $H$ cho $x$, và $S^\dagger$ rồi $H$ cho $y$.
- Khi tính điểm $\pm 1$, trung bình theo một trục là $\vec r\cdot\vec n$, nên $\langle X\rangle$, $\langle Y\rangle$ và $\langle Z\rangle$ là ba thành phần của mũi tên. Cần nhiều bản sao; một bản sao chỉ cho một bit và không phân biệt được các trạng thái không đối nhau.

## Bài tập

::: exercise 1 · Khởi động
Một qubit ở $\ket{0}$ được đo theo cơ sở X. Cho biết xác suất của hai đáp án và trạng thái sau mỗi đáp án. Sau đó qubit được đo theo cơ sở X lần thứ hai. Điều gì có thể xảy ra?

::: solution
$\langle +|0\rangle = \langle -|0\rangle = \frac{1}{\sqrt2}$, nên mỗi đáp án có xác suất $\frac12$. Sau đáp án $+$, qubit ở $\ket{+}$, và sau $-$ thì ở $\ket{-}$. Phép đo thứ hai theo cùng cơ sở lặp lại đáp án đầu tiên một cách chắc chắn.
:::
:::

::: exercise 2 · Khởi động
Trạng thái $\ket{\psi} = \cos 30°\ket{0} + \sin 30°\ket{1}$ được đo theo cơ sở Z và, trên một bản sao mới, theo cơ sở X. Tìm $P(0)$ và $P(+)$ từ các biên độ, rồi kiểm tra cả hai với vectơ Bloch.

::: solution
$P(0) = \cos^2 30° = \frac34$. Với cơ sở X, $\langle +|\psi\rangle = \frac{\cos 30° + \sin 30°}{\sqrt2} \approx \frac{0.866 + 0.5}{1.414} \approx 0.966$, nên $P(+) \approx 0.933$. Trạng thái có $\theta = 60°$ và $\varphi = 0$, nên mũi tên của nó là $(\sin 60°, 0, \cos 60°) \approx (0.866, 0, 0.5)$. Khi đó $P(0) = \frac{1 + 0.5}{2} = 0.75$ và $P(+) = \frac{1 + 0.866}{2} \approx 0.933$.
:::
:::

::: exercise 3 · Cốt lõi
Chứng minh rằng tác động $S^\dagger$ rồi $H$ đưa $\ket{+i}$ thành $\ket{0}$ và $\ket{-i}$ thành $\ket{1}$, dùng $S^\dagger\ket{1} = -i\ket{1}$. Vì sao đọc được 0 sau các cổng này có nghĩa là đáp án $\ket{+i}$?

::: solution
$S^\dagger\frac{1}{\sqrt2}\left(\ket{0} + i\ket{1}\right) = \frac{1}{\sqrt2}\left(\ket{0} + i\cdot(-i)\ket{1}\right) = \ket{+}$, và $H\ket{+} = \ket{0}$. Tương tự $S^\dagger\ket{-i} = \frac{1}{\sqrt2}\left(\ket{0} - i\cdot(-i)\ket{1}\right) = \ket{-}$, và $H\ket{-} = \ket{1}$. Hai cổng gộp lại là cổng $U^\dagger$ với $U = SH$, quay trục $y$ về trục $z$. Phép quay giữ nguyên mọi góc, nên khả năng đọc được 0 bằng khả năng của đáp án $\ket{+i}$.
:::
:::

::: exercise 4 · Cốt lõi
Một chùm nguyên tử bạc, với spin theo mọi hướng, đi qua chuỗi nam châm: đứng, nằm ngang, đứng. Mỗi nam châm cho cả hai chùm đi tiếp, và mọi nguyên tử đều được theo dõi. (a) Bao nhiêu phần trong tổng số nguyên tử đi theo lộ trình lên, phải, xuống? (b) Trong số các nguyên tử đã đi lên ở nam châm thứ nhất, bao nhiêu phần đi ra theo hướng xuống ở nam châm thứ ba, bất kể chúng đi hướng nào ở nam châm thứ hai? (c) Và khi bỏ nam châm nằm ngang đi?

::: solution
(a) Một nửa số nguyên tử đi lên ở nam châm thứ nhất. Mỗi nguyên tử khi đó ở cực bắc, và đi sang phải với xác suất $\frac12$, rơi vào $\ket{+}$, từ đó đi xuống với xác suất $\frac12$. Lộ trình này có xác suất $\frac12\cdot\frac12\cdot\frac12 = \frac18$. (b) Các nguyên tử đã sang trái ở $\ket{-}$, cũng trên xích đạo, nên chúng cũng đi xuống với xác suất $\frac12$. Dù thế nào, một nửa số nguyên tử hướng lên đi ra theo hướng xuống. (c) Không nguyên tử nào: không có nam châm nằm ngang, chúng tới nam châm thứ ba khi vẫn ở cực bắc.
:::
:::

::: exercise 5 · Cốt lõi
Một qubit được chuẩn bị và đo theo $x$ 1,000 lần, cho $\ket{+}$ 600 lần. Ước lượng $\langle X\rangle$ và sai số chuẩn của nó. Cần bao nhiêu lần chạy để sai số giảm một nửa?

::: solution
Điểm trung bình là $\frac{600 - 400}{1000} = 0.2$. Một điểm $\pm 1$ có trung bình $c$ thì có phương sai $1 - c^2 = 0.96$, nên sai số chuẩn là $\sqrt{0.96/1000} \approx 0.031$. Ước lượng là $\langle X\rangle \approx 0.20 \pm 0.03$. Sai số giảm theo $1/\sqrt N$, nên muốn giảm một nửa cần số lần chạy gấp bốn, tức 4,000.
:::
:::

::: exercise 6 · Thử thách
Chứng minh quy tắc $P(+) = \frac{1 + \vec r\cdot\vec n}{2}$ với mọi trục $\vec n$, chỉ dùng hai sự thật: tồn tại một cổng quay $\vec n$ về trục $z$, và đo theo $\vec n$ cũng giống như tác động cổng đó rồi đo theo $z$.

::: solution
Gọi $U^\dagger$ là phép quay đưa $\vec n$ lên cực bắc. Nó đưa mũi tên $\vec r$ thành một mũi tên $\vec s$ nào đó, và vì phép quay giữ nguyên góc, $\vec s\cdot\hat z = \vec r\cdot\vec n$. Đo theo $z$ cho 0 với xác suất $\frac{1 + s_z}{2}$, quy tắc của Bài 1.2, và $s_z = \vec s\cdot\hat z = \vec r\cdot\vec n$. Một kết quả 0 sau $U^\dagger$ chính là đáp án $+$, nên $P(+) = \frac{1 + \vec r\cdot\vec n}{2}$.
:::
:::

::: exercise 7 · Thử thách
Bạn nhận được một qubit, là $\ket{0}$ hoặc $\ket{+}$ với khả năng như nhau. Bạn đo theo một trục $\vec n$ nào đó trong mặt phẳng $x$-$z$ và đoán $\ket{0}$ khi đáp án là $+$, đoán $\ket{+}$ khi đáp án là $-$. (a) Chứng minh rằng khả năng đoán đúng là $\frac12 + \frac{n_z - n_x}{4}$. (b) Tìm trục tốt nhất và khả năng tốt nhất. (c) Vì sao không trục nào đạt được sự chắc chắn?

::: solution
(a) Các mũi tên là $\hat z$ cho $\ket{0}$ và $\hat x$ cho $\ket{+}$. Đoán đúng xảy ra khi $\ket{0}$ cho $+$, với xác suất $\frac{1 + n_z}{2}$, hoặc $\ket{+}$ cho $-$, với xác suất $\frac{1 - n_x}{2}$. Mỗi trường hợp có xác suất tiên nghiệm $\frac12$, nên khả năng đoán đúng là $\frac12\cdot\frac{1 + n_z}{2} + \frac12\cdot\frac{1 - n_x}{2} = \frac12 + \frac{n_z - n_x}{4}$.

(b) $n_z - n_x$ lớn nhất với vectơ đơn vị chỉ theo hướng $(-1, 0, 1)$, tức $\vec n = \left(-\frac{1}{\sqrt2}, 0, \frac{1}{\sqrt2}\right)$, khi đó nó bằng $\sqrt2$. Khả năng đoán đúng là $\frac12 + \frac{\sqrt2}{4} \approx 0.854$, tốt hơn mức $0.75$ khi đo theo $z$. Trục tốt nhất vuông góc với đường nằm giữa hai mũi tên, nên hai trạng thái nằm đối xứng ở hai bên xích đạo của nó.

(c) Chắc chắn đòi hỏi $\ket{0}$ luôn cho $+$, tức $\vec n = \hat z$, và $\ket{+}$ luôn cho $-$, tức $\vec n = -\hat x$. Một trục không thể đồng thời là cả hai. Chỉ các trạng thái ở hai điểm đối nhau mới phân biệt được một cách chắc chắn.
:::
:::
