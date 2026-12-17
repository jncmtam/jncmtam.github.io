---
title: Xác suất cho phép đo
dek: "Năm 2019, nhóm của Google dự đoán rằng những mạch thử lớn nhất của họ sẽ chạy với độ trung thực khoảng 0.2 phần trăm, và bắt tay xác nhận điều đó chỉ từ các chuỗi bit đo được. Với những mạch lớn nhất mà họ vẫn còn kiểm tra được, việc đó cần 30 triệu mẫu. Mọi con số một máy tính lượng tử báo cáo đều là một ước lượng kiểu này. Bài này là tài liệu tra cứu về xác suất đứng sau chúng: phân phối, trung bình, thanh sai số, cần bao nhiêu lần đo, và cách hiệu chỉnh khi việc đọc kết quả bị sai."
keywords: ["xác suất", "chặn hợp", "độc lập", "độ trung thực", "Bayes", "xác suất có điều kiện", "phân phối biên", "giá trị kỳ vọng", "phương sai", "sai số chuẩn", "nhị thức", "định lý giới hạn trung tâm", "khoảng tin cậy", "quy tắc số ba", "Hoeffding", "số lần đo", "bỏ phiếu đa số", "khoảng cách biến phân toàn phần", "lỗi đọc", "ma trận nhầm lẫn", "đối chuẩn entropy chéo", "sigma"]
before: "Đại số phổ thông. Bài 1.1 cho quy tắc Born; mục về giá trị kỳ vọng dùng Bài 0.3."
objectives:
  - Biến các chuỗi bit đo được thành xác suất, phân phối biên, xác suất có điều kiện và tương quan
  - Tính giá trị kỳ vọng và phương sai, kể cả $\langle Z\rangle$ và $\langle Z \otimes Z\rangle$ từ số đếm
  - Gắn một sai số chuẩn và một khoảng tin cậy cho một ước lượng, và giải thích quy tắc $1/\sqrt N$
  - Quyết định một ước lượng cần bao nhiêu lần đo, bằng xấp xỉ chuẩn hoặc bằng chặn Hoeffding
  - Dùng việc lặp lại và bỏ phiếu đa số để tăng xác suất thành công, và hiệu chỉnh trung bình khi có lỗi đọc
reading:
  - ref: blitzstein-hwang
    where: "Các chương 1 tới 4, 7 và 10, Probability, conditional probability, random variables, expectation, joint distributions, inequalities and limit theorems"
    why: "Giáo trình Stat 110 của Harvard, miễn phí trên mạng. Mọi kết quả trong bài này với chứng minh đầy đủ và nhiều bài toán có lời giải."
  - ref: nielsen-chuang
    where: "Phụ lục 1, Notes on basic probability theory; Mục 2.2.5, Projective measurements"
    why: "Phần xác suất mà giáo trình chuẩn mặc định người đọc đã biết, và mối liên hệ giữa đại lượng quan sát và trung bình các kết quả đo."
  - ref: arute-2019
    where: "Các mục về cross-entropy benchmarking và ước lượng độ trung thực"
    why: "Thí nghiệm ở phần mở đầu bài này, nơi một giá trị trung bình rất nhỏ phải được ước lượng từ hàng chục triệu mẫu."
  - ref: dewolf-notes
    where: "Phụ lục B, Some other useful math and CS"
    why: "Vài trang về các bất đẳng thức và sự thật xác suất mà các phân tích thuật toán lượng tử dùng đi dùng lại."
quiz:
  - q: "Bạn chạy một mạch 400 lần và thấy 0 trong 100 lần. Sai số chuẩn của ước lượng $\\hat p = 0.25$ là bao nhiêu?"
    options: ["0.0005", "0.0217", "0.0433", "0.25"]
    answer: 1
    why: "$\\sqrt{\\hat p(1 - \\hat p)/N} = \\sqrt{0.25 \\times 0.75 / 400} = \\sqrt{0.000469} \\approx 0.0217$. Một khoảng 95% vào khoảng $0.25 \\pm 0.04$."
  - q: "Bạn muốn giảm một nửa thanh sai số của một xác suất ước lượng. Bạn cần thêm bao nhiêu lần đo?"
    options: ["Gấp đôi", "Gấp mười", "Gấp bốn", "Thêm một lần đo cho mỗi qubit"]
    answer: 2
    why: "Sai số chuẩn giảm theo $1/\\sqrt N$. Giảm một nửa cần $N$ tăng lên $2^2 = 4$ lần; cải thiện mười lần cần số lần đo gấp một trăm."
  - q: "Hai qubit cho 00 và 11, mỗi kết quả trong một nửa số lần đo, và không bao giờ cho 01 hay 10. Phát biểu nào đúng?"
    options: ["Kết quả của hai qubit độc lập với nhau", "$P(00) = P(0)P(0)$", "$\\langle Z\\rangle = 1$ với mỗi qubit", "$\\langle Z \\otimes Z\\rangle = 1$"]
    answer: 3
    why: "Hai kết quả luôn trùng nhau, nên tích của các giá trị $\\pm 1$ luôn là $+1$ và $\\langle Z\\otimes Z\\rangle = 1$. Riêng mỗi qubit có trung bình bằng 0, và $P(00) = \\frac12 \\ne \\frac14$, nên chúng không độc lập."
  - q: "Một lượt 1,000 lần đo không cho lỗi nào cả. Với độ tin cậy 95%, tỉ lệ lỗi thật thấp hơn khoảng"
    options: ["0", "0.1%", "0.3%", "5%"]
    answer: 2
    why: "Quy tắc số ba: khi không có gì xảy ra trong $N$ phép thử độc lập, cận trên 95% của tỉ lệ vào khoảng $3/N$, ở đây là 0.3%. Không quan sát thấy lỗi nào không bao giờ chứng minh được tỉ lệ lỗi bằng không."
  - q: "Một thuật toán cho đáp án đúng với xác suất 2/3 mỗi lần chạy, và bạn không kiểm tra được đáp án. Bạn làm gì để đúng với xác suất 0.999?"
    options: ["Chạy một lần và tin vào nó", "Chạy nhiều lần và lấy đáp án chiếm đa số", "Lấy trung bình các đáp án", "Chạy cho tới khi hai lần chạy trùng nhau"]
    answer: 1
    why: "Theo chặn Hoeffding, đa số của $k$ lần chạy sai với xác suất tối đa $e^{-k/18}$, giá trị này xuống dưới 0.001 khi $k \\approx 125$. Đó là lý do xác suất thành công 2/3, như trong định nghĩa của BQP, cũng tốt như bất kỳ xác suất nào trên $\\frac12$."
---

Tháng 10 năm 2019, nhóm lượng tử của Google công bố kết quả một thí nghiệm trên bộ xử lý Sycamore 53 qubit. Họ chạy các mạch ngẫu nhiên và đo cả 53 qubit ở cuối mỗi lần chạy, và bộ xử lý của họ mất khoảng 200 giây để lấy mẫu một mạch một triệu lần. Mục tiêu là cho thấy các mẫu đến từ đúng phân phối. Phân phối đó trải trên $2^{53}$, khoảng $10^{16}$, chuỗi bit có thể có, nên trong một triệu mẫu gần như không chuỗi nào xuất hiện hai lần. Không ai kiểm tra được nó bằng cách đếm xem mỗi chuỗi xuất hiện bao nhiêu lần.
{: .lead-in }

Thay vào đó, nhóm ước lượng một con số duy nhất, một độ trung thực (fidelity) đo xem mạch chạy không lỗi thường xuyên đến mức nào. Từ tỉ lệ lỗi của từng cổng, họ dự đoán khoảng 0.2% cho những mạch lớn nhất. Bài báo của họ ghi rằng độ bất định thống kê của ước lượng này giảm theo $1/\sqrt{N}$ với $N$ mẫu, nên tín hiệu sẽ phân giải được với vài triệu mẫu. Với các phiên bản đơn giản hoá của những mạch lớn nhất, mà đầu ra lý tưởng vẫn còn tính được, họ thu 30 triệu mẫu và đo được $(2.24 \pm 0.21) \times 10^{-3}$: khoảng 0.22%, với thanh sai số nhỏ hơn giá trị mười lần.

Mọi kết quả một máy tính lượng tử cho ra là một tập mẫu, và mọi con số báo cáo từ đó là một ước lượng có thanh sai số. Bài này tập hợp phần xác suất bạn cần để đọc những con số như vậy và tự tạo ra chúng: phân phối là gì, làm sao lấy trung bình và tương quan từ các chuỗi bit, vì sao thanh sai số co lại theo $1/\sqrt{N}$, cần bao nhiêu lần đo, và cách hiệu chỉnh khi việc đọc kết quả báo sai.

## Kết quả, biến cố và xác suất

Một phép đo $n$ qubit trả về một chuỗi bit $x$ trong số $2^n$ chuỗi. Tập các kết quả có thể là **không gian mẫu** (sample space); một **phân phối xác suất** (probability distribution) gán cho mỗi kết quả một số $p(x) \ge 0$ với $\sum_x p(x) = 1$. Với một mạch lượng tử, quy tắc Born cung cấp phân phối: $p(x) = |\langle x|\psi\rangle|^2$, như trong [Bài 0.2](/learn/vectors-and-dirac-notation/).

Một **biến cố** (event) là một tập các kết quả, như "qubit thứ nhất đọc ra 1" hay "chuỗi có tính chẵn lẻ chẵn". Xác suất của nó là tổng trên các kết quả nó chứa. Một vài quy tắc suy ra ngay:

- **Phần bù**: $P(\text{không } E) = 1 - P(E)$.
- **Một trong hai biến cố**: $P(E \cup F) = P(E) + P(F) - P(E \cap F)$.
- **Chặn hợp** (union bound): $P(E_1 \cup E_2 \cup \dots) \le P(E_1) + P(E_2) + \dots$, dù các biến cố có chồng lấn nhau hay không.

Chặn hợp là công cụ chủ lực của phân tích lỗi. Nếu mỗi cổng trong $G$ cổng hỏng với xác suất tối đa $\varepsilon$, khả năng có cổng nào đó hỏng là tối đa $G\varepsilon$, mà không cần biết gì về việc các lần hỏng liên quan với nhau ra sao.

## Tính độc lập và tích các độ trung thực

Hai biến cố là **độc lập** (independent) khi $P(E \cap F) = P(E)\,P(F)$: biết một biến cố đã xảy ra không cho bạn biết gì về biến cố kia. Nếu các lần hỏng cổng độc lập, xác suất không cổng nào trong $G$ cổng hỏng là tích các xác suất thành công của chúng:

$$ P(\text{không lỗi}) = \prod_g (1 - \varepsilon_g) \approx e^{-\sum_g\varepsilon_g}. $$

Phép xấp xỉ dùng $1 - \varepsilon \approx e^{-\varepsilon}$ với $\varepsilon$ nhỏ. Một nghìn cổng, mỗi cổng hỏng một lần trong một nghìn, còn lại $0.999^{1000} \approx e^{-1} \approx 0.37$: một mạch mong manh hơn nhiều so với bất kỳ bộ phận nào của nó.

Đây chính xác là cách Google dự đoán con số 0.2%. Những mạch lớn nhất có 1,113 cổng một qubit, 430 cổng hai qubit và 53 phép đo, và nhóm mô hình hoá độ trung thực của mạch như tích các xác suất không lỗi của tất cả chúng. Riêng 430 cổng hai qubit, với lỗi trung bình 0.62% mà nhóm đo được khi mọi cặp chạy cùng lúc, cho $(1 - 0.0062)^{430} \approx 0.07$ (phép tính của chúng tôi); các cổng một qubit và các lần đọc kéo tích xuống mức dự đoán 0.2%.

## Xác suất đồng thời, biên và có điều kiện

Đo hai qubit, bạn được một **phân phối đồng thời** (joint distribution) $p(a, b)$ trên bốn cặp. Từ đó:

- Phân phối **biên** (marginal) của một qubit lấy tổng trên qubit kia: $p(a) = \sum_b p(a, b)$. Đây là cách phần mềm báo cáo thống kê của một qubit từ các chuỗi bit đầy đủ.
- Xác suất **có điều kiện** (conditional) của $b$ khi biết $a$ là $p(b \mid a) = \frac{p(a, b)}{p(a)}$: chỉ giữ những lần đo mà qubit thứ nhất đọc ra $a$, rồi chuẩn hoá lại.
- Hai qubit **độc lập** nếu $p(a, b) = p(a)\,p(b)$ với mọi $a, b$, tương đương với việc $p(b \mid a)$ không phụ thuộc vào $a$.

Một trạng thái tích đo theo cơ sở chuẩn cho kết quả độc lập. Một trạng thái rối có thể cho kết quả tương quan. Trạng thái Bell $\frac{1}{\sqrt2}(\ket{00} + \ket{11})$ cho $p(00) = p(11) = \frac12$: mỗi phân phối biên là một đồng xu công bằng, nhưng $p(1 \mid 1) = 1$.

::: result Quy tắc Bayes
$$ p(a \mid b) = \frac{p(b \mid a)\,p(a)}{p(b)}, \qquad p(b) = \sum_{a'} p(b \mid a')\,p(a'). $$

Nó biến câu hỏi "kết quả đọc này có khả năng đến mức nào, khi biết trạng thái thật" thành "trạng thái thật này có khả năng đến mức nào, khi biết kết quả đọc".
:::

::: example Tin vào một báo động hiếm
Một qubit được kiểm tra một lỗi xảy ra trong 10% số lần chạy. Bộ đọc bắt được lỗi thật 97% số lần và báo động nhầm trong 1% số lần chạy tốt (số liệu minh hoạ). Bộ đọc báo "lỗi". Khả năng thực sự có lỗi là bao nhiêu?

$$ p(\text{lỗi} \mid \text{báo động}) = \frac{0.97 \times 0.10}{0.97 \times 0.10 + 0.01 \times 0.90} = \frac{0.097}{0.106} \approx 0.92. $$

Khoảng một báo động trong mười hai là nhầm. Nếu lỗi chỉ xảy ra trong 1% số lần chạy, một nửa số báo động sẽ là nhầm. Biến cố càng hiếm, một tỉ lệ báo động nhầm nhỏ càng quan trọng, và đó là lý do các bộ giải mã trong sửa lỗi, Bài 4.8, cân nhắc mọi kết quả đọc theo khả năng xảy ra của từng loại sự cố.
:::

## Biến ngẫu nhiên, trung bình và độ phân tán

Một **biến ngẫu nhiên** (random variable) gắn một con số cho mỗi kết quả: giá trị của một bit, tính chẵn lẻ của một chuỗi, năng lượng gán cho một kết quả đo. **Kỳ vọng** (expectation), hay trung bình, của nó là trung bình có trọng số theo xác suất,

$$ \mathbb{E}[X] = \sum_x X(x)\,p(x), $$

và **phương sai** (variance) của nó đo độ phân tán quanh trung bình:

$$ \operatorname{Var}X = \mathbb{E}\left[(X - \mu)^2\right] = \mathbb{E}[X^2] - \mu^2, \qquad \sigma = \sqrt{\operatorname{Var}X}, $$

trong đó $\mu = \mathbb{E}[X]$ và $\sigma$ là **độ lệch chuẩn** (standard deviation). Hai quy tắc gánh phần lớn các phép tính:

- **Kỳ vọng là tuyến tính**, luôn luôn: $\mathbb{E}[aX + bY] = a\,\mathbb{E}[X] + b\,\mathbb{E}[Y]$, ngay cả khi $X$ và $Y$ phụ thuộc nhau.
- **Phương sai cộng lại với các biến độc lập**: $\operatorname{Var}(X + Y) = \operatorname{Var}X + \operatorname{Var}Y$. Với các biến phụ thuộc, xuất hiện thêm một số hạng hiệp phương sai.

Hai biến ngẫu nhiên quan trọng hơn mọi biến khác ở đây.

| Biến | Giá trị | Trung bình | Phương sai |
|---|---|---|---|
| Một bit, $B$ | 1 với xác suất $p$, ngược lại 0 | $p$ | $p(1 - p)$ |
| Một kết quả Pauli, $Z$ | $+1$ cho 0, $-1$ cho 1 | $\langle Z\rangle = P(0) - P(1)$ | $1 - \langle Z\rangle^2$ |

Hàng thứ hai là nơi giá trị kỳ vọng lượng tử gặp trung bình thông thường. [Bài 0.3](/learn/matrices-and-operators/) định nghĩa $\langle A\rangle = \langle\psi|A|\psi\rangle = \sum_i\lambda_i\,p_i$ cho một đại lượng quan sát có trị riêng $\lambda_i$: nó là trung bình của biến ngẫu nhiên "trị riêng mà bạn đo được". Với tích các ma trận Pauli trên nhiều qubit, giá trị là $\pm 1$ tuỳ theo tính chẵn lẻ của các bit liên quan:

$$ \langle Z \otimes Z\rangle = P(\text{chẵn lẻ chẵn}) - P(\text{chẵn lẻ lẻ}) = \mathbb{E}\left[(-1)^{b_1 \oplus b_2}\right]. $$

Các thuật toán biến phân (Bài 2.9) ước lượng năng lượng như tổng của nhiều trung bình Pauli như vậy, và các mã sửa lỗi (Bài 4.4) kiểm tra chính loại tính chẵn lẻ này.

## Trung bình của nhiều lần đo: quy tắc 1/√N

Lặp lại một phép đo $N$ lần và lấy trung bình các kết quả. Gọi $X_1, \dots, X_N$ là các bản sao độc lập của $X$ với trung bình $\mu$ và phương sai $\sigma^2$, và $\bar X = \frac{1}{N}\sum_k X_k$. Theo tính tuyến tính $\mathbb{E}[\bar X] = \mu$: trung bình đúng một cách trung bình. Phương sai của nó, vì phương sai của các biến độc lập cộng lại,

$$ \operatorname{Var}\bar X = \frac{1}{N^2}\sum_k\operatorname{Var}X_k = \frac{\sigma^2}{N}, \qquad \text{nên độ phân tán của } \bar X \text{ là } \frac{\sigma}{\sqrt N}. $$

::: result Sai số chuẩn
**Sai số chuẩn** (standard error) của trung bình $N$ lần đo độc lập là $\sigma/\sqrt N$. Với hai trường hợp thường gặp:

$$ \text{xác suất } \hat p: \ \sqrt{\frac{p(1 - p)}{N}}, \qquad \text{trung bình Pauli } \widehat{\langle Z\rangle}: \ \sqrt{\frac{1 - \langle Z\rangle^2}{N}}. $$

Trong thực tế, $p$ chưa biết được thay bằng ước lượng $\hat p$. Gấp bốn số lần đo thì sai số giảm một nửa; gấp một trăm số lần đo thì sai số chia cho mười.
:::

Đây là $1/\sqrt{N}$ trong bài báo của Google. Một độ trung thực 0.002 với độ bất định cỡ $1/\sqrt N$ cần $N$ ở mức hàng triệu trước khi thanh sai số rõ ràng nhỏ hơn giá trị. Ba mươi triệu mẫu cho độ bất định gần $1/\sqrt{3 \times 10^7} \approx 0.0002$.

Số lần ra 1 trong $N$ lần đo, $K = \sum_k B_k$, tuân theo **phân phối nhị thức** (binomial distribution)

$$ P(K = k) = \binom{N}{k}p^k(1 - p)^{N - k}, \qquad \mathbb{E}[K] = Np, \qquad \operatorname{Var}K = Np(1 - p), $$

trong đó $\binom{N}{k} = \frac{N!}{k!(N - k)!}$ đếm số cách chọn $k$ lần đo cho ra 1. Bộ lấy mẫu trong [Bài 1.1](/learn/the-qubit/) rút đúng phân phối này.

## Đường cong hình chuông và khoảng tin cậy

Cộng nhiều biến ngẫu nhiên độc lập lại và tổng gần như là một **phân phối chuẩn** (normal distribution), đường cong hình chuông, bất kể từng biến trông thế nào. Đây là **định lý giới hạn trung tâm** (central limit theorem), và là lý do trung bình các lần đo hành xử dễ đoán đến vậy. Với một phân phối chuẩn có độ lệch chuẩn $\sigma$, khoảng 68% giá trị nằm trong khoảng $1\sigma$ quanh trung bình, 95% trong khoảng $1.96\sigma$, và 99.7% trong khoảng $3\sigma$.

::: result Khoảng tin cậy 95%
Với một ước lượng có sai số chuẩn $\mathrm{SE}$, khoảng

$$ \hat p \pm 1.96\,\mathrm{SE} $$

là một khoảng tin cậy 95% (confidence interval): quy trình dựng nó bắt được giá trị thật trong khoảng 95% số thí nghiệm. Một khẳng định $5\sigma$, thường gặp trong vật lý, tương ứng với khả năng chừng một phần 3.5 triệu có một dao động lớn như thế theo một chiều.
:::

<figure class="wg-fig">
<div class="wg" data-widget="intervals"><p class="wg-alt">Khoảng tin cậy tương tác. Một thanh trượt đặt xác suất thật p để đo được 0, và các nút chọn số lần đo mỗi thí nghiệm, 10, 100, 1000 hoặc 10000. Mỗi lần nhấn Chạy 50 thí nghiệm vẽ 50 thanh sai số nằm ngang, mỗi thanh là khoảng 95 phần trăm từ một thí nghiệm mô phỏng, so với một đường thẳng đứng tại p thật. Các khoảng trượt giá trị thật được tô nổi, và một bộ đếm báo bao nhiêu khoảng trong tất cả các khoảng từ trước tới giờ chứa nó, con số này ổn định gần 95 phần trăm. Một biểu đồ tần suất của các ước lượng hẹp dần khi số lần đo tăng.</p></div>
<figcaption><b>Tự thử.</b> Chạy 50 thí nghiệm với 100 lần đo: khoảng hai hoặc ba khoảng sẽ trượt. Chuyển sang 10,000 lần đo: các thanh co lại mười lần, và vẫn cùng tỉ lệ đó trượt. Sau đó đặt p gần 0 với 10 lần đo và xem khoảng đơn giản thất bại thường xuyên hơn mức đáng có.</figcaption>
</figure>

Xấp xỉ chuẩn thất bại khi $N$ nhỏ, hoặc khi $p$ gần 0 hay 1: với 10 lần đo và $p = 0.02$, công thức thông thường hay cho một khoảng có độ rộng bằng không. Có những khoảng tốt hơn cho các trường hợp đó (khoảng Wilson là một lựa chọn chuẩn), và có một lối tắt đáng nhớ.

::: result Quy tắc số ba
Nếu một biến cố không bao giờ xảy ra trong $N$ phép thử độc lập, một cận trên 95% cho xác suất của nó vào khoảng $3/N$.
:::

Nó đến từ câu hỏi $p$ nào khiến "không có biến cố nào trong $N$ phép thử" là chuyện xảy ra 5% số lần: $(1 - p)^N = 0.05$ cho $p \approx \frac{-\ln 0.05}{N} \approx \frac{3}{N}$. Một nghìn lần đo không lỗi chặn tỉ lệ lỗi dưới 0.3%, và không số lần đo không lỗi nào chứng minh được nó bằng không.

## Cần bao nhiêu lần đo: chặn Hoeffding

Xấp xỉ chuẩn cho bạn biết sai số điển hình. Đôi khi bạn cần một bảo đảm, cho mọi phân phối và mọi $N$. Bất đẳng thức Hoeffding cho một bảo đảm như vậy với các biến bị giới hạn trong một khoảng $[a, b]$:

$$ P\left(\left|\bar X - \mu\right| \ge \varepsilon\right) \le 2\exp\left(-\frac{2N\varepsilon^2}{(b - a)^2}\right). $$

Đặt vế phải bằng một xác suất thất bại $\delta$ và giải ra $N$.

::: result Số lần đo cho một độ chính xác được bảo đảm
Để ước lượng một xác suất trong phạm vi $\pm\varepsilon$ với độ tin cậy $1 - \delta$, chỉ cần lấy

$$ N \ge \frac{\ln(2/\delta)}{2\varepsilon^2}. $$

Với một trung bình Pauli có giá trị $\pm 1$, khoảng giá trị rộng 2 và $N \ge \frac{2\ln(2/\delta)}{\varepsilon^2}$.
:::

Với $\varepsilon = 0.01$ và $\delta = 0.05$, công thức cho 18,445 lần đo, so với 9,604 mà xấp xỉ chuẩn gợi ý trong trường hợp xấu nhất ([Bài 1.1](/learn/the-qubit/), bài tập 7). Cận này thận trọng, nhưng nó đúng mà không cần giả thiết nào, và sự phụ thuộc nó cho thấy mới là phần quan trọng: $N$ tăng theo $1/\varepsilon^2$ và chỉ theo $\ln(1/\delta)$. Đòi độ chính xác gấp mười tốn gấp một trăm; đòi độ tin cậy gấp một nghìn chỉ tốn thêm vài lần. Để ước lượng $M$ đại lượng cùng lúc, cho mỗi đại lượng xác suất thất bại $\delta/M$, và chặn hợp bao quát tất cả với chi phí $\ln M$.

## Lặp lại cho chắc chắn

Nhiều thuật toán lượng tử thành công với một xác suất $p$ nào đó mỗi lần chạy. Khi một đáp án kiểm tra được, như một thừa số được đề xuất của một số có thể kiểm tra bằng phép chia, việc lặp lại rất đơn giản.

- Khả năng có ít nhất một lần thành công trong $k$ lần chạy là $1 - (1 - p)^k \ge 1 - e^{-pk}$.
- Số lần chạy cho tới lần thành công đầu tiên có **phân phối hình học** (geometric distribution), với trung bình $1/p$.

Khi một đáp án không kiểm tra được, chạy thuật toán $k$ lần và lấy đáp án phổ biến nhất. Nếu mỗi lần chạy đúng với xác suất $p > \frac12$, chặn Hoeffding áp dụng cho tỉ lệ đáp án đúng cho

$$ P(\text{đa số sai}) \le \exp\left(-2k\left(p - \tfrac12\right)^2\right). $$

Với $p = \frac23$, giá trị này là $e^{-k/18}$: khoảng 125 lần chạy đưa khả năng thất bại xuống dưới một phần nghìn. Đó là lý do lý thuyết độ phức tạp có thể định nghĩa tính toán lượng tử hiệu quả, lớp BQP của Bài 6.1, với xác suất thành công $\frac23$: mọi xác suất cố định trên $\frac12$ đều có thể được đẩy gần 1 tuỳ ý với chi phí vừa phải.

## So sánh các phân phối

Để nói đầu ra của một máy cách lý tưởng bao xa, hãy so sánh hai phân phối. **Khoảng cách biến phân toàn phần** (total variation distance)

$$ d_{TV}(p, q) = \frac12\sum_x\left|p(x) - q(x)\right| $$

là hiệu lớn nhất, trên mọi biến cố, giữa xác suất $p$ gán cho một biến cố và xác suất $q$ gán cho nó. Nó bằng 0 với hai phân phối giống hệt và bằng 1 với hai phân phối không có kết quả chung nào. Bài 3.5 mở rộng nó cho trạng thái lượng tử thành khoảng cách vết, với cùng ý nghĩa: lợi thế tốt nhất có thể trong việc phân biệt hai thứ từ một mẫu.

## Khi việc đọc báo sai: ma trận nhầm lẫn

Các đầu dò thật mắc lỗi. Viết $e_0 = P(\text{đọc } 1 \mid \text{thật } 0)$ và $e_1 = P(\text{đọc } 0 \mid \text{thật } 1)$. Phân phối đo được là phân phối thật đi qua một **ma trận nhầm lẫn** (confusion matrix):

$$ \begin{pmatrix}p^{\text{đo}}_0\\ p^{\text{đo}}_1\end{pmatrix} = \begin{pmatrix}1 - e_0 & e_1\\ e_0 & 1 - e_1\end{pmatrix}\begin{pmatrix}p_0\\ p_1\end{pmatrix}. $$

Với trung bình Pauli, điều này cho ra

$$ \langle Z\rangle_{\text{đo}} = (1 - e_0 - e_1)\,\langle Z\rangle + (e_1 - e_0), $$

một sự co về không cộng với một độ dịch. Nếu $e_0$ và $e_1$ đã biết từ các lượt hiệu chuẩn (chuẩn bị $\ket{0}$ nhiều lần, rồi $\ket{1}$), công thức có thể được đảo ngược để khôi phục $\langle Z\rangle$. Đây là dạng đơn giản nhất của **giảm thiểu lỗi đọc** (readout error mitigation), Bài 8.3. Cái giá là một thanh sai số lớn hơn: chia cho $1 - e_0 - e_1$ khuếch đại nhiễu thống kê cùng với tín hiệu.

::: pitfall "Lượt chạy của tôi không có lỗi nào nghĩa là tỉ lệ lỗi bằng không"
Theo quy tắc số ba, $N$ lần đo sạch chỉ chặn tỉ lệ dưới khoảng $3/N$. Mười lần đo sạch gần như không nói lên điều gì.
:::

::: pitfall Cộng các thanh sai số
Sai số của các ước lượng độc lập cộng theo tổng bình phương: sai số chuẩn của $A + B$ là $\sqrt{\mathrm{SE}_A^2 + \mathrm{SE}_B^2}$, nhỏ hơn $\mathrm{SE}_A + \mathrm{SE}_B$. Cộng trực tiếp sẽ phóng đại độ bất định; bỏ qua sai số tương quan sẽ đánh giá thấp nó.
:::

::: pitfall Coi sự trôi là nhiễu
Quy tắc $1/\sqrt N$ giả định mọi lần đo đến từ cùng một phân phối. Qubit thật bị trôi khi hiệu chuẩn của chúng cũ dần, và những lần đo cách nhau một giờ có thể không giống nhau. Nếu ước lượng tiếp tục dịch chuyển khi bạn thêm lần đo, độ phân tán không phải thống kê, và thêm lần đo sẽ không làm nó co lại.
:::

::: pitfall "Giá trị kỳ vọng là một kết quả bạn có thể nhận được"
$\langle Z\rangle = 0.3$ không bao giờ xuất hiện trong một lần đo đơn lẻ, vốn luôn cho $+1$ hoặc $-1$. Giá trị kỳ vọng là một tính chất của phân phối, chỉ đạt tới được qua nhiều lần đo.
:::

::: lab Độ trung thực 0.002 có nghĩa là gì
Bài báo của Google không dừng ở ước lượng. Giá trị họ nêu là $(2.24 \pm 0.21) \times 10^{-3}$ cho các phiên bản đơn giản hoá của những mạch lớn nhất, và các tác giả kết luận với độ tin cậy $5\sigma$ rằng độ trung thực trung bình khi chạy những mạch này trên 0.1%. Hãy đọc nó bằng các công cụ của bài này: thanh sai số là $1/\sqrt N$ của 30 triệu mẫu; $2.24 - 5 \times 0.21 \approx 1.2$, vượt 1 một cách thoải mái; và con số dự đoán 0.2% đến từ việc nhân hàng trăm độ trung thực của cổng, điều chỉ đúng nếu lỗi trên các cổng khác nhau gần như độc lập. Giả thiết cuối đó tự nó là một trong những phát hiện của thí nghiệm. Liệu máy tính cổ điển có tạo ra được những mẫu cùng chất lượng hay không hoá ra là một câu hỏi riêng, được bàn ở Bài 6.3.
:::

## Tóm tắt

- Một phép đo cho một mẫu từ một phân phối $p(x)$; xác suất của một biến cố là tổng xác suất các kết quả của nó.
- Chặn hợp: khả năng một trong nhiều thứ hỏng tối đa bằng tổng các khả năng của chúng. Các lần thành công độc lập nhân với nhau.
- Phân phối biên lấy tổng loại bỏ một biến, xác suất có điều kiện giới hạn rồi chuẩn hoá lại, và quy tắc Bayes đảo ngược một xác suất có điều kiện.
- Kỳ vọng là tuyến tính; phương sai của các biến độc lập cộng lại. Một bit có phương sai $p(1 - p)$; một kết quả Pauli $\pm 1$ có phương sai $1 - \langle Z\rangle^2$.
- Trung bình của $N$ lần đo có sai số chuẩn $\sigma/\sqrt N$. Một khoảng 95% là ước lượng $\pm 1.96$ sai số chuẩn.
- Hoeffding: $N \ge \ln(2/\delta)/(2\varepsilon^2)$ lần đo bảo đảm độ chính xác $\varepsilon$ với độ tin cậy $1 - \delta$ cho một xác suất.
- Bỏ phiếu đa số biến mọi xác suất thành công trên $\frac12$ thành một xác suất gần 1 tuỳ ý.
- Lỗi đọc tác động như một ma trận nhầm lẫn; các tỉ lệ đã biết có thể được đảo ngược, với cái giá là thanh sai số lớn hơn.

## Tra cứu nhanh

| Khái niệm | Công thức |
|---|---|
| Phân phối Born | $p(x) = \vert\langle x\vert\psi\rangle\vert^2$ |
| Chặn hợp | $P(\cup_iE_i) \le \sum_iP(E_i)$ |
| Thành công độc lập | $\prod_g(1 - \varepsilon_g) \approx e^{-\sum\varepsilon_g}$ |
| Biên, có điều kiện | $p(a) = \sum_bp(a, b)$, $\ p(b\mid a) = p(a, b)/p(a)$ |
| Bayes | $p(a\mid b) = p(b\mid a)p(a)/p(b)$ |
| Trung bình, phương sai | $\mathbb{E}X = \sum xp(x)$, $\ \operatorname{Var}X = \mathbb{E}X^2 - (\mathbb{E}X)^2$ |
| Trung bình Pauli | $\langle Z\rangle = P(0) - P(1)$, $\ \langle Z\otimes Z\rangle = P(\text{chẵn}) - P(\text{lẻ})$ |
| Sai số chuẩn | $\sqrt{p(1-p)/N}$; $\ \sqrt{(1 - \langle Z\rangle^2)/N}$ |
| Nhị thức | $P(k) = \binom{N}{k}p^k(1-p)^{N-k}$, trung bình $Np$, phương sai $Np(1-p)$ |
| Khoảng 95% | $\hat p \pm 1.96\,\mathrm{SE}$ |
| Quy tắc số ba | không có biến cố nào trong $N$ phép thử: tỉ lệ $< 3/N$ ở mức 95% |
| Số lần đo theo Hoeffding | $N \ge \ln(2/\delta)/(2\varepsilon^2)$ cho một xác suất |
| Lặp lại | $P(\ge 1 \text{ thành công trong } k) = 1 - (1-p)^k$; số lần chạy trung bình $1/p$ |
| Bỏ phiếu đa số | $P(\text{sai}) \le e^{-2k(p - 1/2)^2}$ |
| Biến phân toàn phần | $d_{TV} = \frac12\sum_x\vert p(x) - q(x)\vert$ |
| Đọc kết quả | $\langle Z\rangle_{\text{đo}} = (1 - e_0 - e_1)\langle Z\rangle + (e_1 - e_0)$ |

## Bài tập

::: exercise 1 · Khởi động
Một mạch hai qubit được chạy 1,000 lần, cho 00 trong 480 lần, 01 trong 20, 10 trong 30 và 11 trong 470. Ước lượng $P(\text{qubit thứ nhất} = 0)$, $P(\text{thứ hai} = 0 \mid \text{thứ nhất} = 0)$, $\langle Z\otimes Z\rangle$ và $\langle Z\rangle$ của mỗi qubit.

::: solution
$P(\text{thứ nhất} = 0) = \frac{480 + 20}{1000} = 0.50$. $P(\text{thứ hai} = 0 \mid \text{thứ nhất} = 0) = \frac{480}{500} = 0.96$. $\langle Z\otimes Z\rangle = \frac{480 + 470 - 20 - 30}{1000} = 0.90$. $\langle Z_1\rangle = \frac{500 - 500}{1000} = 0$ và $\langle Z_2\rangle = \frac{510 - 490}{1000} = 0.02$. Riêng mỗi qubit trông như một đồng xu công bằng, trong khi tính chẵn lẻ của chúng gần như cố định: một trạng thái Bell có nhiễu.
:::
:::

::: exercise 2 · Khởi động
Bạn ước lượng được $\hat p = 0.9$ từ 400 lần đo. Cho biết sai số chuẩn và một khoảng 95%. Cần bao nhiêu lần đo để khoảng là $\pm 0.01$?

::: solution
$\mathrm{SE} = \sqrt{0.9 \times 0.1/400} = 0.015$, nên khoảng là $0.9 \pm 0.029$. Để $1.96\sqrt{0.09/N} \le 0.01$, bạn cần $N \ge 0.09 \times 196^2 \approx 3{,}458$.
:::
:::

::: exercise 3 · Cốt lõi
Trong 1,000 lần đo, một qubit đọc ra 0 trong 620 lần. Ước lượng $\langle Z\rangle$ và sai số chuẩn của nó.

::: solution
$\widehat{\langle Z\rangle} = \frac{620 - 380}{1000} = 0.24$. Sai số chuẩn là $\sqrt{(1 - 0.24^2)/1000} = \sqrt{0.000942} \approx 0.031$. Tương đương, $\langle Z\rangle = 2\hat p - 1$, có sai số gấp đôi sai số của $\hat p$: $2\sqrt{0.62 \times 0.38/1000} \approx 0.031$.
:::
:::

::: exercise 4 · Cốt lõi
Một mạch có 200 cổng hai qubit với lỗi 0.5% mỗi cổng và 400 cổng một qubit với lỗi 0.05% mỗi cổng. Giả sử lỗi độc lập, ước lượng xác suất mạch chạy không lỗi. So sánh với chặn hợp.

::: solution
$0.995^{200} \times 0.9995^{400} \approx e^{-1.0025} \times e^{-0.2001} \approx 0.367 \times 0.819 \approx 0.30$. Chặn hợp nói khả năng có ít nhất một lỗi tối đa là $200 \times 0.005 + 400 \times 0.0005 = 1.2$, đúng nhưng vô dụng ở đây. Chặn hợp có ích khi tổng nhỏ; tích là ước lượng tốt hơn khi lỗi độc lập.
:::
:::

::: exercise 5 · Cốt lõi
Một phép thử 2,000 lần đo không cho lỗi đọc nào. Bạn có thể nói gì về tỉ lệ lỗi? Cần bao nhiêu lần đo sạch để khẳng định tỉ lệ dưới $10^{-4}$ với độ tin cậy 95%?

::: solution
Theo quy tắc số ba, tỉ lệ dưới $3/2000 = 0.15\%$ với độ tin cậy 95%. Để đạt $10^{-4}$, bạn cần khoảng $3/10^{-4} = 30{,}000$ lần đo sạch.
:::
:::

::: exercise 6 · Cốt lõi
Dùng chặn Hoeffding để tìm số lần đo bảo đảm một ước lượng xác suất trong phạm vi $\pm 0.005$ với độ tin cậy 99%. Cần bao nhiêu cho một trung bình Pauli $\pm 1$ với cùng độ chính xác và độ tin cậy?

::: solution
$N \ge \frac{\ln(2/0.01)}{2 \times 0.005^2} = \frac{5.298}{5 \times 10^{-5}} \approx 105{,}966$. Với một trung bình Pauli, khoảng giá trị rộng 2, nên $N \ge \frac{2\ln 200}{0.005^2} \approx 423{,}865$, gấp bốn lần, vì sai số 0.005 trong $\langle Z\rangle$ là sai số 0.0025 trong xác suất bên dưới.
:::
:::

::: exercise 7 · Thử thách
Một thuật toán tìm ra đáp án đúng với xác suất 0.3 mỗi lần chạy, và đáp án kiểm tra được. Bao nhiêu lần chạy bảo đảm thành công với xác suất ít nhất 99%? Số lần chạy kỳ vọng cho tới lần thành công đầu tiên là bao nhiêu?

::: solution
Cần $1 - 0.7^k \ge 0.99$, nên $k \ge \frac{\ln 0.01}{\ln 0.7} \approx 12.9$: 13 lần chạy. Số lần chạy kỳ vọng cho tới lần thành công đầu tiên là $1/0.3 \approx 3.3$. Phần lớn trong 13 lần là bảo hiểm phòng khi xui xẻo.
:::
:::

::: exercise 8 · Thử thách
Hiệu chuẩn cho $e_0 = 0.02$ và $e_1 = 0.05$. Một thí nghiệm đo được $\langle Z\rangle_{\text{đo}} = 0.80$ từ 10,000 lần đo. Ước lượng $\langle Z\rangle$ thật và sai số chuẩn của nó.

::: solution
Đảo ngược công thức đọc kết quả: $\langle Z\rangle = \frac{0.80 - (0.05 - 0.02)}{1 - 0.02 - 0.05} = \frac{0.77}{0.93} \approx 0.828$. Sai số chuẩn thô là $\sqrt{(1 - 0.64)/10{,}000} = 0.006$, và chia cho 0.93 làm nó lớn lên khoảng 0.0065 (bỏ qua độ bất định của chính $e_0$ và $e_1$, thứ sẽ cộng thêm vào). Việc giảm thiểu loại bỏ độ lệch và trả giá bằng phương sai.
:::
:::
