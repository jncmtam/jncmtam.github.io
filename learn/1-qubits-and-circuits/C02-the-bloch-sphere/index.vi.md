---
title: Mặt cầu Bloch
dek: "Năm 1975, hai nhóm nghiên cứu quay spin của neutron trọn một vòng và thấy chúng mới chỉ về được nửa đường. Mặt cầu Bloch giải thích vì sao. Nó vẽ mọi trạng thái qubit thành một điểm trên quả cầu và mọi cổng một qubit thành một phép quay, và thứ duy nhất nó bỏ sót chính là cái dấu mà các neutron đã làm lộ ra."
before: "Bài 1.1: biên độ, quy tắc Born, và sự khác nhau giữa pha toàn cục và pha tương đối."
objectives:
  - Đặt một trạng thái qubit bất kỳ lên mặt cầu Bloch từ các góc $\theta$ và $\varphi$, và đọc $P(0)$ từ độ cao của mũi tên
  - Giải thích vì sao trạng thái dùng $\theta/2$, và vì sao các trạng thái mà một phép đo luôn phân biệt được lại nằm ở hai điểm đối nhau
  - Mô tả các cổng X, Y, Z, H, S và T như những phép quay mặt cầu
  - Giải thích vì sao quay một qubit 360° lại nhân trạng thái của nó với $-1$, và khi nào cái dấu đó có thể nhìn thấy
reading:
  - ref: feynman-iii-6
    where: "Chương 6, Spin One-Half"
    why: "Feynman tính xem biên độ của một hạt spin một nửa thay đổi thế nào khi quay thiết bị đo, và gặp dấu trừ sau một vòng quay trọn."
  - ref: nielsen-chuang
    where: "Mục 1.2, Quantum bits; Mục 4.2, Single qubit operations"
    why: "Các định nghĩa chuẩn của mặt cầu Bloch và các toán tử quay, cùng định lý rằng mọi cổng một qubit đều là một phép quay, sai khác một pha toàn cục."
  - ref: rauch-1975
    where: "Thí nghiệm"
    why: "Thí nghiệm ở Vienna: neutron không phân cực, một giao thoa kế làm từ đơn tinh thể và một nam châm điện trên một đường đi."
  - ref: werner-1975
    where: "Thí nghiệm"
    why: "Thí nghiệm song song, công bố cùng tháng, báo cáo sự đổi dấu sau một chuyển động tuế sai 360°."
  - ref: bloch-1946
    where: "Bài báo"
    why: "Bài viết của Felix Bloch về spin hạt nhân quay trong từ trường. Mặt cầu mang tên ông, và cùng phần vật lý đó vận hành mọi máy chụp cộng hưởng từ (MRI)."
quiz:
  - q: "Trạng thái $\\frac{1}{\\sqrt2}\\left(\\ket{0} - i\\ket{1}\\right)$ nằm ở đâu trên mặt cầu Bloch?"
    options: ["Trên xích đạo, ở đầu trục $-y$", "Ở cực bắc", "Trên xích đạo, ở đầu trục $-x$", "Ở cực nam"]
    answer: 0
    why: "Cả hai biên độ đều có độ lớn $\\frac{1}{\\sqrt2}$, nên $\\theta = 90°$ và điểm nằm trên xích đạo. Pha tương đối là góc của $-i$, tức $-90°$ hay $270°$, nên mũi tên chỉ theo hướng $-y$. Trạng thái này ký hiệu là $\\ket{-i}$."
  - q: "Hai trạng thái nằm ở hai đầu một đường kính của mặt cầu Bloch. Điều đó cho bạn biết gì?"
    options: ["Trạng thái này bằng trạng thái kia nhân với $-1$", "Chúng cho cùng xác suất ra 0 và 1", "Một phép đo phù hợp luôn phân biệt được chúng", "Một trong hai phải là $\\ket{0}$"]
    answer: 2
    why: "Hai điểm đối nhau là hai trạng thái vuông góc, giống $\\ket{0}$ và $\\ket{1}$, và một phép đo được thiết lập cho một trong hai sẽ không bao giờ nhầm nó với trạng thái kia. Nhân một trạng thái với $-1$ không làm điểm của nó dịch chuyển chút nào."
  - q: "Mũi tên của một qubit chỉ tới độ cao $z = 0.6$. Đo theo 0 hoặc 1, $P(0)$ bằng bao nhiêu?"
    options: ["0.6", "0.8", "0.36", "0.3"]
    answer: 1
    why: "Độ cao là $z = P(0) - P(1)$, và hai xác suất cộng lại bằng 1, nên $P(0) = \\frac{1 + z}{2} = 0.8$."
  - q: "Cổng nào quay mặt cầu 180° quanh trục nằm giữa $x$ và $z$?"
    options: ["X", "Z", "H", "S"]
    answer: 2
    why: "Phép quay đó hoán đổi cực bắc với $\\ket{+}$ và cực nam với $\\ket{-}$, chính là việc cổng Hadamard H, tức bộ tách chùm của Bài 1.1, thực hiện."
  - q: "Bạn quay một qubit 360° quanh trục $x$. Điều gì đã thay đổi?"
    options: ["Các biên độ của nó bị nhân với $-1$, điều mà không phép đo nào trên riêng qubit này phát hiện được", "Mũi tên giờ chỉ theo hướng ngược lại", "Không có gì thay đổi", "Xác suất ra 0 và 1 của nó đã đổi chỗ cho nhau"]
    answer: 0
    why: "Mỗi vòng quay trọn nhân trạng thái với $-1$, một pha toàn cục. Nó chỉ hiện ra khi đặt cạnh một thứ không bị quay, như đường đi không bị tác động đối với các neutron."
---

Quay một chiếc kim la bàn trọn một vòng, nó chỉ đúng hướng ban đầu. Năm 1975, hai nhóm nhà vật lý làm điều tương tự với neutron, và neutron thì không trở về như cũ. Nhóm của Helmut Rauch tại Atominstitut ở Vienna, với Anton Zeilinger trong số các tác giả, và nhóm của Samuel Werner ở Mỹ đều cho neutron đi qua một giao thoa kế giống như trong Bài 1.1, được cắt ra từ một đơn tinh thể silic. Neutron có spin, và spin hành xử như một chiếc kim la bàn tí hon: trong từ trường, trục của nó quay đều đặn. Cả hai nhóm đặt một từ trường lên một trong hai đường đi, rồi đếm số neutron ở các đầu dò khi thay đổi từ trường.
{: .lead-in }

Số đếm tăng giảm theo một sóng đều đặn. Nếu một vòng quay trọn đưa spin về đúng như cũ, sóng sẽ lặp lại sau mỗi 360° quay. Thực tế nó lặp lại sau mỗi 720°. Sau đúng một vòng quay, hình mẫu đã dịch đi nửa chu kỳ, như thể các neutron trên đường bị quay đã nhận thêm một dấu trừ. Hai bài báo ra đời trong cùng một tháng, tháng 10 năm 1975. Các nhà lý thuyết, trong đó có Yakir Aharonov và Leonard Susskind, đã chỉ ra từ năm 1967 rằng một thí nghiệm như vậy có thể thấy được cái dấu này.

Một vòng quay trọn chỉ đưa neutron về được nửa đường. Bài này xây dựng bức tranh giúp dự đoán được kết quả đó: mặt cầu Bloch (Bloch sphere). Đây là cách chuẩn để vẽ một qubit đơn, và tới cuối bài bạn sẽ thấy chính xác dấu trừ ẩn ở đâu trong bức tranh.

## Hai góc đặt mọi trạng thái lên một mặt cầu

Bài 1.1 kết thúc bằng một phép đếm. Trạng thái qubit $\alpha\ket{0} + \beta\ket{1}$ có hai biên độ phức, tổng cộng bốn số thực. Các xác suất phải cộng lại bằng 1, bỏ đi một số, và pha toàn cục không bao giờ quan sát được, bỏ đi một số nữa. Còn lại hai số thực, và có thể viết chúng dưới dạng góc:

$$ \ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}, \qquad 0 \le \theta \le 180°, \quad 0 \le \varphi < 360°. $$

Góc $\theta$ quyết định qubit chia giữa 0 và 1 thế nào: $P(0) = \cos^2\frac{\theta}{2}$. Góc $\varphi$ là pha tương đối, tức thiết lập của tấm kính trong Bài 1.1. Hai góc vừa đúng là thứ một điểm trên quả địa cầu cần: một vĩ độ và một kinh độ.

::: definition Mặt cầu Bloch
Vẽ trạng thái ở trên thành điểm trên mặt cầu bán kính 1, nằm cách cực bắc một góc $\theta$ và quay quanh xích đạo một góc $\varphi$:

$$ \vec r = \left(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta\right). $$

Mũi tên từ tâm tới điểm đó là **vectơ Bloch** (Bloch vector) của trạng thái, và mặt cầu là **mặt cầu Bloch**.
:::

Có sáu điểm đáng nhớ tên. Cực bắc, $\theta = 0$, là $\ket{0}$, và cực nam, $\theta = 180°$, là $\ket{1}$. Mọi điểm trên xích đạo có $\theta = 90°$, tức chia đều giữa 0 và 1, và bốn trạng thái nơi các trục cắt xích đạo là

$$ \ket{\pm} = \tfrac{1}{\sqrt2}\left(\ket{0} \pm \ket{1}\right) \text{ trên trục } \pm x, \qquad \ket{\pm i} = \tfrac{1}{\sqrt2}\left(\ket{0} \pm i\ket{1}\right) \text{ trên trục } \pm y. $$

Các photon của Bài 1.1, khi ở giữa hai bộ tách chùm, đều nằm trên xích đạo. Xoay tấm kính sẽ đưa chúng đi vòng quanh xích đạo.

Độ cao của mũi tên mang thống kê phép đo. Nó bằng $z = \cos\theta$, và vì $\cos\theta = \cos^2\frac{\theta}{2} - \sin^2\frac{\theta}{2}$,

$$ z = P(0) - P(1), \qquad P(0) = \frac{1 + z}{2}. $$

Mũi tên ở cực bắc luôn cho 0, ở cực nam luôn cho 1, và trên xích đạo cho 0 hoặc 1 với khả năng như nhau. Quay mũi tên quanh trục thẳng đứng làm thay đổi $\varphi$ và giữ nguyên độ cao, do đó giữ nguyên cả hai xác suất.

<figure class="wg-fig">
<div class="wg" data-widget="bloch"><p class="wg-alt">Mặt cầu Bloch tương tác. Một mũi tên từ tâm mặt cầu biểu diễn trạng thái của một qubit; |0⟩ ở cực bắc, |1⟩ ở cực nam, và |+⟩, |−⟩, |+i⟩, |−i⟩ trên xích đạo. Các thanh trượt đặt góc theta và phi, các nút chọn một trong sáu trạng thái có tên, tác động các cổng X, Y, Z, H, S và T, hoặc quay trạng thái 90 hay 360 độ quanh trục x, y hoặc z. Các cột cho thấy xác suất ra 0 và 1, và một ô hiển thị các biên độ, kể cả dấu trừ xuất hiện sau một vòng quay trọn.</p></div>
<figcaption><b>Tự thử.</b> Bắt đầu từ |0⟩ và kéo θ: mũi tên nghiêng xuống và P(0) giảm. Kéo φ: mũi tên quay vòng còn các cột đứng yên. Rồi bấm H, và bấm H lần nữa. Cuối cùng, bắt đầu từ |+⟩, chọn trục z, bấm +360° và đọc các biên độ.</figcaption>
</figure>

## Hai điểm đối nhau là hai trạng thái mà phép đo luôn phân biệt được

Công thức chia đôi góc của nó, $\cos\frac{\theta}{2}$ thay vì $\cos\theta$ như bạn có thể chờ đợi, và việc chia đôi có lý do. Các trạng thái $\ket{0}$ và $\ket{1}$ khác nhau nhiều nhất có thể: một phép đo luôn phân biệt được chúng. Dưới dạng cột biên độ, $\left(\begin{smallmatrix}1\\0\end{smallmatrix}\right)$ và $\left(\begin{smallmatrix}0\\1\end{smallmatrix}\right)$, chúng vuông góc, cách nhau 90°. Mặt cầu đặt chúng cách nhau 180°, ở hai cực đối diện. Mọi góc trên mặt cầu đều gấp đôi góc tương ứng giữa các biên độ, và đó là lý do biên độ mang $\frac{\theta}{2}$.

Điều tương tự đúng với mọi cặp điểm đối nhau. Các trạng thái $\ket{+}$ và $\ket{-}$ nằm ở hai đầu trục $x$, và trong Bài 1.1, một bộ tách chùm đã phân biệt chúng một cách chắc chắn, gửi mọi photon $\ket{+}$ tới D0 và mọi photon $\ket{-}$ tới D1. Tổng quát:

::: result Góc trên mặt cầu trở thành xác suất
Xét một phép đo phân biệt một trạng thái $\ket{\phi}$ nào đó với điểm đối diện của nó. Một qubit ở trạng thái $\ket{\psi}$ cho đáp án "$\ket{\phi}$" với xác suất

$$ P = \cos^2\frac{\Theta}{2}, $$

trong đó $\Theta$ là góc giữa hai vectơ Bloch. Với $\ket{\phi} = \ket{0}$, đây chính là quy tắc $P(0) = \cos^2\frac{\theta}{2}$ ở trên.
:::

Các trạng thái ở cùng một điểm luôn cho cùng đáp án, các trạng thái ở hai điểm đối nhau không bao giờ, và các trạng thái cách nhau 90° trên mặt cầu, như $\ket{0}$ và $\ket{+}$, cho cùng đáp án một nửa số lần. Bài 1.3 cho thấy cách dựng một phép đo cho bất kỳ cặp điểm đối nhau nào.

## Mọi cổng trên một qubit đều quay mặt cầu

Một cổng làm thay đổi các biên độ của qubit. Trên mặt cầu, mọi cổng tác động lên một qubit đều làm cùng một việc đơn giản: quay cứng toàn bộ mặt cầu quanh một trục đi qua tâm, mang theo mọi mũi tên.

Bạn đã gặp hai phép quay như thế. Tấm kính nhân $\beta$ với $e^{i\varphi_0}$, tức cộng thêm $\varphi_0$ vào pha tương đối, nên nó quay mặt cầu một góc $\varphi_0$ quanh trục thẳng đứng $z$. Bộ tách chùm đưa $\ket{0}$ thành $\ket{+}$ và $\ket{+}$ trở lại $\ket{0}$, và trên mặt cầu nó là nửa vòng quay quanh trục nằm giữa $x$ và $z$. Các cổng một qubit tiêu chuẩn đều là phép quay:

<div class="table-wrap" markdown="1">

| Cổng | Phép quay mặt cầu | Tác dụng lên các trạng thái có tên |
|---|---|---|
| X | 180° quanh $x$ | hoán đổi $\ket{0}$ và $\ket{1}$: phép NOT lượng tử |
| Y | 180° quanh $y$ | hoán đổi $\ket{0}$ và $\ket{1}$, và $\ket{+}$ và $\ket{-}$ |
| Z | 180° quanh $z$ | hoán đổi $\ket{+}$ và $\ket{-}$; giữ nguyên $P(0)$ |
| H | 180° quanh trục nằm giữa $x$ và $z$ | hoán đổi $\ket{0}$ với $\ket{+}$, và $\ket{1}$ với $\ket{-}$ |
| S | 90° quanh $z$ | đưa $\ket{+}$ thành $\ket{+i}$ |
| T | 45° quanh $z$ | một phần tám vòng quay quanh $z$ |

</div>

::: result Cổng là phép quay
Mọi cổng trên một qubit đơn đều tác động lên mặt cầu Bloch như một phép quay quanh một trục đi qua tâm, và mọi phép quay như vậy đều là một cổng. Bài 1.4 chứng minh điều này và viết mỗi phép quay thành một ma trận.
:::

Bức tranh này khiến một số sự thật trở nên hiển nhiên, trong khi nếu không có nó sẽ cần cả trang đại số. Hai nửa vòng quay quanh cùng một trục triệt tiêu nhau, nên $HH$, $XX$ và $ZZ$ đều giữ mọi trạng thái ở nguyên chỗ. Một nửa vòng quay quanh $z$, kẹp giữa hai cổng H, trở thành nửa vòng quay quanh $x$, nên $HZH = X$. Đó chính là giao thoa kế của Bài 1.1 với tấm kính đặt ở 180°: bộ tách chùm, pha, bộ tách chùm, và mọi photon đổi đầu dò. Hãy kiểm tra cả hai điều này trên mặt cầu ở trên.

## Một vòng quay của mũi tên là nửa vòng quay của biên độ

Quay lại với neutron. Một từ trường dọc theo $z$ quay spin quanh trục $z$. Cổng quay mũi tên một góc $\alpha$ quanh $z$ là

$$ R_z(\alpha) = \begin{pmatrix} e^{-i\alpha/2} & 0 \\ 0 & e^{i\alpha/2} \end{pmatrix}, \qquad R_z(\alpha)\ket{\psi} = e^{-i\alpha/2}\left(\cos\frac{\theta}{2}\ket{0} + e^{i(\varphi + \alpha)}\sin\frac{\theta}{2}\ket{1}\right). $$

Pha tương đối tăng thêm $\alpha$, nên mũi tên quay một góc $\alpha$, đúng như mong đợi. Tuy vậy, mỗi biên độ chỉ quay $\frac{\alpha}{2}$, một biên độ quay tới và một biên độ quay lui. Đặt $\alpha = 360°$: mũi tên trở về chỗ cũ, còn cả hai biên độ đều bị nhân với $e^{\mp i\,180°} = -1$. Trạng thái đã trở thành $-\ket{\psi}$. Chỉ khi $\alpha = 720°$ các biên độ mới trở về giá trị ban đầu.

Tấm kính, $\ket{0} \mapsto \ket{0}$ và $\ket{1} \mapsto e^{i\alpha}\ket{1}$, quay mũi tên cùng một góc và chỉ khác $R_z(\alpha)$ một pha toàn cục $e^{i\alpha/2}$. Với một qubit đứng riêng, hai phép này là cùng một thao tác vật lý. Với một spin thật trong từ trường, tự nhiên chọn dạng đối xứng: từ trường dịch năng lượng của spin hướng lên và spin hướng xuống những lượng bằng nhau và ngược dấu, nên hai biên độ quay với tốc độ bằng nhau và ngược chiều.

Đứng riêng, dấu $-1$ sau một vòng quay trọn là một pha toàn cục, và Bài 1.1 đã cho thấy pha toàn cục không nhìn thấy được. Thí nghiệm neutron làm nó hiện ra bằng cách cho phép quay một mốc so sánh: đường đi còn lại, vốn không bao giờ bị quay.

## Một dấu trừ trên một đường làm dịch kết quả ở các đầu dò

Mỗi neutron đi cả hai đường của giao thoa kế, với biên độ $\frac{1}{\sqrt2}$ trên mỗi đường. Từ trường quay spin trên đường dưới một góc $\alpha$ và để yên đường trên. Lấy một spin hướng theo từ trường, $\ket{0}$. Mũi tên của nó không bao giờ di chuyển, nhưng biên độ của nó trên đường dưới bị nhân với $e^{-i\alpha/2}$, và đặt cạnh đường trên không bị tác động thì đó là một pha tương đối, đúng như tấm kính của Bài 1.1. Số đếm ở các đầu dò suy ra từ đó:

$$ P(\text{D0}) = \tfrac14\left|1 + e^{-i\alpha/2}\right|^2 = \cos^2\frac{\alpha}{4}. $$

Số đếm lặp lại sau mỗi 720°. Tại 360°, đường bị quay mang thừa số $-1$, hai đường triệt tiêu nhau ở D0, và mọi neutron đều tới D1, dù bản thân spin chỉ đúng hướng ban đầu. Bài tập 7 cho thấy một spin chỉ theo bất kỳ hướng nào khác cũng cho cùng đường cong. Vì vậy nhóm ở Vienna có thể dùng neutron không phân cực, với spin chỉ đủ mọi hướng, mà vẫn thấy rõ chu kỳ 720°.

<figure class="wg-fig">
<div class="wg" data-widget="spin-turn"><p class="wg-alt">Giao thoa kế spin tương tác. Neutron đi vào một tinh thể có ba phiến, theo hai đường đi rồi gặp lại nhau trước các đầu dò D0 và D1. Một từ trường trên đường dưới quay spin một góc từ 0 đến 720 độ. Các mặt cầu nhỏ cho thấy mũi tên spin trên hai đường, và một đồ thị cho thấy xác suất tới D0 theo góc quay: nó lặp lại sau mỗi 720 độ, trong khi một đường nét đứt cho thấy chu kỳ 360 độ nếu một vòng quay trọn là trở về hoàn toàn. Tại 360 độ, hai mũi tên spin chỉ cùng hướng và mọi neutron đều tới D1.</p></div>
<figcaption><b>Tự thử.</b> Bấm <i>Đặt 360°</i>. So sánh hai mũi tên spin, rồi nhìn các đầu dò. Bấm <i>Quét</i> và xem đường cong xanh lá tách khỏi đường nét đứt. Sau đó chuyển spin sang <i>dọc theo từ trường</i>: mũi tên ngừng di chuyển, còn số đếm vẫn dao động y như cũ.</figcaption>
</figure>

Vậy rốt cuộc các neutron đã trở về, theo mọi cách mà một phép đo trên riêng spin có thể kiểm tra. Thứ đã thay đổi là dấu của trạng thái, và chỉ phép so sánh với đường không bị quay mới làm lộ ra nó.

## Những gì mặt cầu bỏ sót

Mặt cầu Bloch là bức tranh chuẩn cho một qubit đơn. Có bốn thứ vắng mặt trong đó.

- **Pha toàn cục.** Mặt cầu vẽ các trạng thái vật lý, nên nó quên đi pha toàn cục, chính cái dấu mà các neutron đã làm lộ ra. Với một qubit đứng riêng, không mất gì cả. Khi qubit là một phần của thứ gì đó lớn hơn, như spin của neutron là một phần của một neutron có hai đường đi, pha toàn cục của một phần có thể trở thành pha tương đối của cả tổng thể. Phần 2 xây dựng thuật toán dựa trên hiệu ứng này, gọi là phản hồi pha (phase kickback).
- **Nhiều qubit.** Mặt cầu chỉ chứa một qubit. Hai qubit có bốn biên độ phức và cần sáu số thực, và một cặp rối lượng tử không thể vẽ thành hai mũi tên, vì không qubit nào có trạng thái riêng của mình. Bài 1.6 cho thấy vì sao.
- **Bên trong.** Mọi trạng thái trong bài này đều nằm trên bề mặt. Các điểm bên trong khối cầu mô tả hỗn hợp, tức những qubit có trạng thái bất định theo nghĩa cổ điển; các neutron không phân cực ở Vienna nằm ngay tại tâm. Nhiễu làm mũi tên co dần về tâm, và đó là cách Bài 3.1 và Bài 3.4 hình dung mất kết hợp.
- **Hướng vật lý.** Với spin, mũi tên chỉ đúng hướng spin chỉ trong phòng thí nghiệm. Với các loại qubit khác thì không. Phân cực của photon có phiên bản mặt cầu riêng, do Henri Poincaré vẽ năm 1892, với phân cực ngang và dọc ở hai cực và các phân cực chéo trên xích đạo: hai phân cực cách nhau 90° trong phòng thí nghiệm nằm cách nhau 180° trên mặt cầu, lại là phép chia đôi góc. Với các mức năng lượng của một ion hay một mạch siêu dẫn, mũi tên thuần tuý là công cụ ghi chép.

::: pitfall "Hai điểm đối nhau là một trạng thái và số đối của nó"
Nhân một trạng thái với $-1$ không làm điểm của nó dịch chuyển chút nào: $\ket{\psi}$ và $-\ket{\psi}$ là cùng một trạng thái vật lý. Hai điểm đối nhau là hai trạng thái vuông góc, như $\ket{0}$ và $\ket{1}$.
:::

::: pitfall "Hai cổng quay mặt cầu giống nhau là cùng một cổng"
X và nửa vòng quay $R_x(180°)$ di chuyển mọi mũi tên giống hệt nhau, nhưng $X = i\,R_x(180°)$. Với một qubit, thừa số $i$ là pha toàn cục và không thay đổi gì. Khi cổng được điều khiển bởi một qubit khác, thừa số đó trở thành pha tương đối và làm thay đổi kết quả. Bài 1.5 gặp điều này khi dựng các cổng có điều khiển.
:::

::: pitfall "Mũi tên cho thấy qubit chỉ về đâu trong không gian"
Chỉ đúng với spin. Với photon, mặt cầu mô tả phân cực, ở góc gấp đôi, còn với ion hay mạch siêu dẫn, nó mô tả biên độ của các mức năng lượng. Hình học thì như nhau trong mọi trường hợp; ý nghĩa trong phòng thí nghiệm thì không.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Mặt cầu mang tên Felix Bloch, người có công trình năm 1946 về spin hạt nhân quay trong từ trường góp phần khai sinh cộng hưởng từ hạt nhân và mang lại cho ông một phần giải Nobel Vật lý năm 1952 cùng Edward Purcell. Mọi máy chụp MRI đều dùng phần vật lý đó. Các xung sóng radio làm nghiêng spin của hạt nhân hydro trong cơ thể, và người vận hành máy nói về "xung 90°" và "xung 180°", tức các phép quay của chính mặt cầu này. Năm 1950, Erwin Hahn cho thấy một xung 180° có thể hoàn tác sự trôi của các spin đã tản ra, gọi là tiếng vọng spin (spin echo). Máy tính lượng tử ngày nay dùng cùng mẹo này, dưới tên tách cặp động (dynamical decoupling), để bảo vệ các qubit đang chờ.

Trong máy tính lượng tử hiện nay, một cổng một qubit là một xung vi sóng hoặc xung laser. Độ dài của xung quyết định góc quay, còn pha của xung quyết định một trục trên xích đạo. Các phép quay quanh $z$ thường không tốn gì: phần mềm điều khiển chỉ cần dịch pha của mọi xung về sau. Phần 5 cho thấy mỗi loại phần cứng làm việc này ra sao.
:::

## Tóm tắt

- Trạng thái của qubit, sai khác pha toàn cục, được xác định bởi hai góc: $\ket{\psi} = \cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}$.
- Mặt cầu Bloch đặt trạng thái đó tại điểm $\left(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta\right)$. $\ket{0}$ và $\ket{1}$ là hai cực; $\ket{\pm}$ và $\ket{\pm i}$ nằm trên xích đạo.
- Độ cao của mũi tên là $z = P(0) - P(1)$.
- Góc trên mặt cầu gấp đôi góc giữa các biên độ. Hai điểm đối nhau là hai trạng thái vuông góc, mà một phép đo luôn phân biệt được, và hai trạng thái cách nhau một góc $\Theta$ cho cùng đáp án với xác suất $\cos^2\frac{\Theta}{2}$.
- Mọi cổng một qubit là một phép quay mặt cầu: X, Y, Z là nửa vòng quay quanh các trục, H là nửa vòng quay quanh trục nằm giữa $x$ và $z$, S và T là các phép quay 90° và 45° quanh $z$.
- Quay mũi tên một góc $\alpha$ thì biên độ quay $\frac{\alpha}{2}$. Một vòng quay trọn nhân trạng thái với $-1$, điều không thấy được khi đứng riêng nhưng thấy được khi so với một mốc không bị quay. Kim la bàn cần một vòng để trở về; spin cần hai vòng.

## Bài tập

::: exercise 1 · Khởi động
Tìm $\theta$, $\varphi$ và vectơ Bloch của $\frac{\sqrt3}{2}\ket{0} + \frac{i}{2}\ket{1}$. Kiểm tra rằng độ cao cho đúng $P(0)$.

::: solution
$\cos\frac{\theta}{2} = \frac{\sqrt3}{2}$ cho $\theta = 60°$, và $\frac{i}{2} = e^{i\,90°}\cdot\frac12$ cho $\varphi = 90°$. Vectơ Bloch là $\left(\sin 60°\cos 90°,\ \sin 60°\sin 90°,\ \cos 60°\right) = \left(0,\ \frac{\sqrt3}{2},\ \frac12\right)$. Độ cao $\frac12$ cho $P(0) = \frac{1 + 1/2}{2} = \frac34$, khớp với $\left(\frac{\sqrt3}{2}\right)^2$.
:::
:::

::: exercise 2 · Khởi động
Các trạng thái $-\ket{0}$, $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right)$ và $\frac{1}{\sqrt2}\left(i\ket{0} + \ket{1}\right)$ nằm ở đâu trên mặt cầu?

::: solution
$-\ket{0}$ khác $\ket{0}$ một pha toàn cục, nên nó là cực bắc. $\frac{1}{\sqrt2}\left(\ket{0} - \ket{1}\right) = \ket{-}$ là đầu trục $-x$. Với trạng thái cuối, rút pha toàn cục $i$ ra: $\frac{i}{\sqrt2}\left(\ket{0} - i\ket{1}\right)$, tức $\ket{-i}$, đầu trục $-y$.
:::
:::

::: exercise 3 · Cốt lõi
Một phép đo phân biệt $\ket{0}$ với $\ket{1}$. Mũi tên của một trạng thái tạo góc 120° với cực bắc. Tìm $P(0)$ hai lần, một lần bằng quy tắc $\cos^2\frac{\Theta}{2}$ và một lần từ độ cao của mũi tên.

::: solution
Với $\Theta = 120°$: $\cos^2 60° = \frac14$. Độ cao là $z = \cos 120° = -\frac12$, nên $P(0) = \frac{1 - 1/2}{2} = \frac14$. Hai cách cho cùng kết quả, đúng như phải thế.
:::
:::

::: exercise 4 · Cốt lõi
Chỉ dùng hình vẽ, dự đoán H làm gì với $\ket{+i}$. Sau đó kiểm tra bằng biên độ, dùng $H\ket{0} = \ket{+}$ và $H\ket{1} = \ket{-}$.

::: solution
H là nửa vòng quay quanh trục nằm giữa $x$ và $z$. Trục $y$ vuông góc với trục đó, nên nửa vòng quay đảo ngược nó: $\ket{+i}$ chuyển thành $\ket{-i}$. Bằng biên độ, $H\frac{1}{\sqrt2}\left(\ket{0} + i\ket{1}\right) = \frac{1}{\sqrt2}\left(\ket{+} + i\ket{-}\right) = \frac{1+i}{2}\ket{0} + \frac{1-i}{2}\ket{1}$. Rút thừa số $\frac{1+i}{\sqrt2} = e^{i\,45°}$ ra, còn lại $\frac{1}{\sqrt2}\left(\ket{0} - i\ket{1}\right) = \ket{-i}$, sai khác một pha toàn cục.
:::
:::

::: exercise 5 · Cốt lõi
Chứng minh rằng $R_z(\alpha)$ quay vectơ Bloch của mọi trạng thái một góc $\alpha$ quanh trục $z$. $R_z(360°)$ làm gì với các biên độ của mọi trạng thái?

::: solution
$R_z(\alpha)$ nhân biên độ của $\ket{0}$ với $e^{-i\alpha/2}$ và biên độ của $\ket{1}$ với $e^{i\alpha/2}$. Rút pha toàn cục $e^{-i\alpha/2}$ ra, còn lại $\cos\frac{\theta}{2}\ket{0} + e^{i(\varphi+\alpha)}\sin\frac{\theta}{2}\ket{1}$: cùng $\theta$, còn $\varphi$ tăng thêm $\alpha$. Đó là phép quay một góc $\alpha$ quanh $z$. Tại $\alpha = 360°$, cả hai thừa số đều bằng $e^{\mp i\,180°} = -1$, nên $R_z(360°) = -I$: mọi trạng thái đều bị nhân với $-1$.
:::
:::

::: exercise 6 · Thử thách
Cổng T là $\ket{0} \mapsto \ket{0}$, $\ket{1} \mapsto e^{i\,45°}\ket{1}$, và nó quay mũi tên 45° quanh $z$. Tám cổng T tạo thành một vòng quay trọn của mũi tên, và tám bản sao của $R_z(45°)$ cũng vậy. Hai chuỗi này có tác động giống nhau lên các biên độ không?

::: solution
Không. $T^8$ nhân $\ket{1}$ với $e^{i\,360°} = 1$, nên $T^8 = I$ chính xác. Tám bản sao của $R_z(45°)$ tạo thành $R_z(360°) = -I$. Khác biệt đến từ $T = e^{i\,22.5°}R_z(45°)$: các pha toàn cục của tám cổng T cộng lại thành $e^{i\,180°} = -1$, triệt tiêu dấu $-1$ của vòng quay trọn. Trên một qubit đứng riêng, hai chuỗi không phân biệt được. Bên trong một mạch lớn hơn, nơi một cổng có thể được điều khiển bởi qubit khác, việc chọn chuỗi nào trở nên quan trọng, như phần lỗi thường gặp ở trên đã cảnh báo.
:::
:::

::: exercise 7 · Thử thách
Trong giao thoa kế spin, spin trên đường dưới bị quay bởi $R_z(\alpha)$. (a) Với spin dọc theo từ trường, $\ket{0}$, hãy suy ra $P(\text{D0}) = \cos^2\frac{\alpha}{4}$. (b) Làm lại với spin vuông góc với từ trường, $\ket{+}$. Vì sao nhóm ở Vienna có thể dùng neutron không phân cực?

::: solution
(a) Sau bộ tách chùm thứ nhất, mỗi đường có biên độ $\frac{1}{\sqrt2}$. Đường dưới nhận thêm $e^{-i\alpha/2}$. Tại D0, hai cách cộng lại: $\frac12\left(1 + e^{-i\alpha/2}\right)$. Vậy $P(\text{D0}) = \frac14\left|1 + e^{-i\alpha/2}\right|^2 = \frac14\left(2 + 2\cos\frac{\alpha}{2}\right) = \cos^2\frac{\alpha}{4}$.

(b) Giờ bản thân spin có hai phần. Phần $\ket{0}$ có biên độ $\frac{1}{\sqrt2}$ và nhận thêm $e^{-i\alpha/2}$ trên đường dưới; phần $\ket{1}$ có biên độ $\frac{1}{\sqrt2}$ và nhận thêm $e^{+i\alpha/2}$. Một neutron tới D0 với spin 0 và một neutron tới D0 với spin 1 là hai kết quả phân biệt được, nên xác suất của chúng cộng lại:

$$ P(\text{D0}) = \tfrac12\cdot\tfrac14\left|1 + e^{-i\alpha/2}\right|^2 + \tfrac12\cdot\tfrac14\left|1 + e^{i\alpha/2}\right|^2 = \cos^2\frac{\alpha}{4}. $$

Các bước tương tự cho $\cos^2\frac{\alpha}{4}$ với mọi spin ban đầu, vì cả hai biên độ của bất kỳ spin nào cũng quay một nửa góc. Một chùm có spin theo mọi hướng là hỗn hợp của những spin như vậy, và spin nào cũng theo cùng một đường cong, nên cả chùm cũng vậy.
:::
:::
