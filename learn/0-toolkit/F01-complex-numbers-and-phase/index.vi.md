---
title: Số phức và pha
dek: "Trong cuốn Algebra năm 1572, Rafael Bombelli đưa một phương trình bậc ba đi qua những con số không ai tin là có thật, và đi ra với đáp án giản dị là 4. Máy tính lượng tử làm điều tương tự mỗi lần chạy: các biên độ của nó là số phức, còn các đáp án nó in ra là số thực. Bài này là tài liệu tra cứu cho những con số đó, từ quy tắc đầu tiên tới các tổng đứng sau thuật toán Shor."
keywords: ["số phức", "số ảo", "dạng cực", "môđun", "acgumen", "atan2", "công thức Euler", "số phức liên hợp", "pha toàn cục", "pha tương đối", "giao thoa", "căn của đơn vị", "cổng Z", "cổng S", "cổng T", "Ramsey", "Z ảo", "hệ quy chiếu quay", "T2", "Bombelli", "Cardano"]
before: "Đại số phổ thông và kiến thức cơ bản về sin và cos. Mọi ý tưởng khác đều được xây dựng ngay trong bài."
objectives:
  - Cộng, nhân, chia và lấy liên hợp số phức, và chuyển qua lại giữa hai dạng $a + ib$ và $re^{i\varphi}$
  - Giải thích vì sao nhân với $e^{i\varphi}$ làm quay một mũi tên, và vì sao công thức Euler đúng
  - Dùng $|a + b|^2 = |a|^2 + |b|^2 + 2|a||b|\cos\Delta\varphi$ để dự đoán khi nào các biên độ tăng cường hay triệt tiêu nhau
  - Phân biệt pha toàn cục với pha tương đối, và nói được phép đo thấy được loại nào
  - Tính tổng các căn của đơn vị, phép tính đứng sau phép biến đổi Fourier lượng tử
reading:
  - ref: feynman-i-22
    where: "Chương 22, Algebra"
    why: "Feynman xây dựng hệ thống số từ phép đếm lên tới luỹ thừa phức, và đi tới công thức Euler bằng cách tính ra nó. Đây là phần trình bày ngắn hay nhất về lý do $e^{i\\varphi}$ phải là như vậy."
  - ref: needham-vca
    where: "Chương 1, Geometry and complex arithmetic"
    why: "Cả một cuốn sách coi số phức là những mũi tên quay và co giãn, đúng hình ảnh dùng trong bài này."
  - ref: nielsen-chuang
    where: "Mục 2.1, Linear algebra (bảng ký hiệu); Mục 5.1, The quantum Fourier transform"
    why: "Hệ ký hiệu dùng xuyên suốt khoá học, và nơi đầu tiên các tổng căn của đơn vị thực sự phát huy tác dụng."
  - ref: ramsey-1950
    where: "Bài báo"
    why: "Phương pháp trường tách rời của Norman Ramsey, đọc một pha tương đối qua giao thoa. Đồng hồ nguyên tử và việc hiệu chuẩn qubit vẫn dùng nó."
quiz:
  - q: "Bạn nhân một biên độ với $i$. Mũi tên của nó thay đổi thế nào?"
    options: ["Nó lật để chỉ theo chiều ngược lại", "Nó quay một phần tư vòng ngược chiều kim đồng hồ và giữ nguyên độ dài", "Độ dài của nó bị nhân với $i$, nên nó biến mất khỏi trục thực", "Không gì cả, vì $|i| = 1$"]
    answer: 1
    why: "$i = e^{i\\pi/2}$ có độ lớn 1 và góc 90°. Phép nhân nhân các độ lớn và cộng các góc, nên mũi tên giữ nguyên độ dài và quay 90°. Độ lớn không đổi, nên xác suất cũng không đổi; hướng thì đã thay đổi, và điều đó quan trọng ngay khi biên độ gặp một biên độ khác."
  - q: "$|3 - 4i|$ bằng bao nhiêu?"
    options: ["$-1$", "$5$", "$7$", "$25$"]
    answer: 1
    why: "$|a + ib| = \\sqrt{a^2 + b^2} = \\sqrt{9 + 16} = 5$. Bình phương độ lớn là 25. Dấu trừ chỉ quyết định hướng của mũi tên."
  - q: "Hai con đường tới cùng một kết quả có biên độ cùng độ lớn $s$ và pha tương đối 180°. Xác suất của kết quả là bao nhiêu?"
    options: ["$4s^2$", "$2s^2$", "$s^2$", "0"]
    answer: 3
    why: "$|a + b|^2 = s^2 + s^2 + 2s^2\\cos 180° = 0$. Hai mũi tên chỉ ngược chiều nhau và triệt tiêu. Ở 0° chúng sẽ cho $4s^2$, và ở 90° các xác suất chỉ đơn giản cộng lại thành $2s^2$."
  - q: "Biểu thức nào cho xác suất mà một biên độ phức $\\alpha$ mang theo?"
    options: ["$\\alpha^2$", "$2\\,\\mathrm{Re}\\,\\alpha$", "$\\alpha^*\\alpha$", "$\\alpha + \\alpha^*$"]
    answer: 2
    why: "$\\alpha^*\\alpha = |\\alpha|^2$, là số thực và không bao giờ âm. $\\alpha^2$ là một số khác: với $\\alpha = i/\\sqrt2$ nó bằng $-\\frac12$, trong khi $|\\alpha|^2 = \\frac12$."
  - q: "Tổng của năm căn bậc năm của đơn vị, $1 + \\omega + \\omega^2 + \\omega^3 + \\omega^4$ với $\\omega = e^{2\\pi i/5}$, bằng bao nhiêu?"
    options: ["5", "1", "0", "$\\omega$"]
    answer: 2
    why: "Năm mũi tên trải đều quanh vòng tròn. Quay cả tập một góc $\\omega$ cho lại chính tập đó, nên tổng $S$ thoả $\\omega S = S$, và vì $\\omega \\ne 1$ nên $S = 0$. Phép biến đổi Fourier lượng tử dựa đúng vào sự triệt tiêu này."
---

Năm 1545, Gerolamo Cardano công bố một công thức giải phương trình bậc ba. Với một phương trình dạng $x^3 = px + q$, công thức bảo ta tính
{: .lead-in }

$$ x = \sqrt[3]{\tfrac{q}{2} + \sqrt{\tfrac{q^2}{4} - \tfrac{p^3}{27}}} \; + \; \sqrt[3]{\tfrac{q}{2} - \sqrt{\tfrac{q^2}{4} - \tfrac{p^3}{27}}} . $$

Khoảng năm 1572, kỹ sư người Bologna Rafael Bombelli thử nó với $x^3 = 15x + 4$. Đáp án rõ ràng là $x = 4$, vì $4^3 = 64 = 15 \cdot 4 + 4$. Thế nhưng công thức lại đòi căn bậc hai của $\frac{16}{4} - \frac{3375}{27} = 4 - 125 = -121$, và không số nào bình phương lên thành số âm. Dù vậy Bombelli vẫn tiếp tục. Ông coi $\sqrt{-1}$ là một loại đại lượng mới với một quy tắc duy nhất, $\left(\sqrt{-1}\right)^2 = -1$, và tìm ra rằng $\left(2 + \sqrt{-1}\right)^3 = 2 + \sqrt{-121}$. Vậy hai căn bậc ba trong công thức là $2 + \sqrt{-1}$ và $2 - \sqrt{-1}$. Cộng chúng lại, các phần bất khả triệt tiêu nhau: $x = 4$.

Máy tính lượng tử vận hành theo đúng kế hoạch đó. Các biên độ của nó là số phức. Chúng được nhân dọc theo mỗi con đường của phép tính và được cộng ở nơi các con đường gặp nhau, và những phần cần biến mất sẽ triệt tiêu, như trong phép tính của Bombelli. Thứ đi tới đầu ra là một xác suất thực. Bài này xây dựng số phức từ nền móng, với mọi quy tắc mà phần còn lại của khoá học dùng tới, để bạn có thể quay lại tra cứu.

## Nhân với −1 là nửa vòng quay, và i là một phần tư vòng

Vẽ các số thông thường trên một đường thẳng, với 0 ở giữa. Nhân với 2 kéo mỗi mũi tên từ 0 dài gấp đôi. Nhân với $-1$ làm một việc khác: nó xoay mỗi mũi tên để chỉ theo hướng ngược lại. Hãy coi nó là nửa vòng quay, 180°, quanh 0.

Giờ hãy tìm một số $i$ với $i^2 = -1$. Nhân với $i$ hai lần phải cho nửa vòng quay, nên nhân với $i$ một lần phải là một phần tư vòng, 90°. Một phần tư vòng đưa số 1 ra khỏi đường thẳng, tới một điểm cách một đơn vị thẳng lên trên. Đó là tất cả những gì $i$ là: lệnh "quay một phần tư vòng", viết thành một con số. Đường thẳng các số thực trở thành một mặt phẳng, với số thực nằm dọc trục ngang và bội số của $i$ nằm dọc trục đứng.

::: definition Số phức
Một số phức (complex number) là $z = a + ib$, trong đó $a$ và $b$ là số thực và $i^2 = -1$. Số $a$ là **phần thực** (real part) của nó, $\mathrm{Re}\,z$, và $b$ là **phần ảo** (imaginary part), $\mathrm{Im}\,z$. Vẽ $z$ thành điểm $(a, b)$ trên một mặt phẳng, hoặc thành mũi tên từ gốc toạ độ tới điểm đó. Mặt phẳng này gọi là mặt phẳng phức.
:::

Các phép tính tuân theo quy tắc đại số thông thường, với $i^2 = -1$ ở mọi chỗ nó xuất hiện.

- **Phép cộng** làm từng phần một: $(a + ib) + (c + id) = (a + c) + i(b + d)$. Với mũi tên, đặt mũi tên này nối đuôi mũi tên kia. Đây là cách các biên độ từ hai con đường kết hợp.
- **Phép nhân** khai triển các ngoặc: $(a + ib)(c + id) = ac + iad + ibc + i^2 bd = (ac - bd) + i(ad + bc)$. Đây là cách các biên độ dọc theo một con đường kết hợp.

Chẳng hạn, $(2 + 3i)(1 - i) = 2 - 2i + 3i - 3i^2 = 5 + i$. Bước của Bombelli là một phép nhân cùng loại: $(2 + i)^2 = 4 + 4i + i^2 = 3 + 4i$, và $(3 + 4i)(2 + i) = 6 + 3i + 8i + 4i^2 = 2 + 11i$, chính là $2 + \sqrt{-121}$ vì $\sqrt{-121} = 11i$.

## Mỗi số phức là một độ dài và một góc

Một mũi tên có thể được mô tả bằng vị trí đầu mũi, $(a, b)$, hoặc bằng độ dài và hướng của nó. Cách mô tả thứ hai là cách cơ học lượng tử quan tâm.

::: definition Độ lớn và góc
**Độ lớn** (còn gọi là môđun hay giá trị tuyệt đối, modulus) của $z = a + ib$ là

$$ |z| = \sqrt{a^2 + b^2}. $$

**Góc** của nó (còn gọi là acgumen hay pha, argument), $\arg z$, là góc từ chiều dương của trục thực tới mũi tên, đo ngược chiều kim đồng hồ. Với $r = |z|$ và $\varphi = \arg z$,

$$ a = r\cos\varphi, \qquad b = r\sin\varphi, \qquad z = r\left(\cos\varphi + i\sin\varphi\right). $$
:::

Các góc trong công thức được đo bằng **radian**: độ dài cung mà góc cắt ra trên một đường tròn bán kính 1. Một vòng đầy đủ là $2\pi$ radian, nên $\pi$ radian là 180°, $\frac{\pi}{2}$ là 90° và $\frac{\pi}{4}$ là 45°. Để chuyển đổi, nhân số độ với $\frac{\pi}{180}$. Phần văn bản trong khoá học dùng độ ở những chỗ dễ đọc hơn; công thức dùng radian trừ khi có ký hiệu độ.

Một vài mũi tên đáng nhận ra ngay:

| Số | Độ lớn | Góc | Hướng của mũi tên |
|---|---|---|---|
| $1$ | 1 | 0 | sang phải |
| $i$ | 1 | $\frac{\pi}{2}$ (90°) | lên trên |
| $-1$ | 1 | $\pi$ (180°) | sang trái |
| $-i$ | 1 | $\frac{3\pi}{2}$ hoặc $-\frac{\pi}{2}$ | xuống dưới |
| $1 + i$ | $\sqrt2$ | $\frac{\pi}{4}$ (45°) | lên trên và sang phải |
| $\frac{1 + i}{\sqrt2}$ | 1 | $\frac{\pi}{4}$ | lên trên và sang phải, trên đường tròn đơn vị |
| $-1 + i\sqrt3$ | 2 | $\frac{2\pi}{3}$ (120°) | lên trên và sang trái |

Góc chỉ được xác định sai khác các vòng đầy đủ: $\varphi$ và $\varphi + 2\pi$ mô tả cùng một mũi tên. Số 0 có độ lớn 0 và hoàn toàn không có góc.

::: pitfall Tìm góc bằng máy tính
Công thức $\varphi = \arctan(b/a)$ chỉ đúng khi mũi tên chỉ sang phải ($a > 0$). Với $-1 - i$ nó cho $\arctan 1 = 45°$, nhưng mũi tên chỉ xuống dưới và sang trái, ở 225°. Hãy dùng hàm hai đối số `atan2(b, a)`, có sẵn trong mọi ngôn ngữ lập trình, hoặc vẽ mũi tên ra và nhìn.
:::

## Phép nhân nhân các độ dài và cộng các góc

Đây là sự thật khiến số phức hữu ích cho sóng, phép quay và cơ học lượng tử. Lấy hai số có độ lớn 1, ở các góc $\alpha$ và $\beta$, rồi nhân chúng:

$$ (\cos\alpha + i\sin\alpha)(\cos\beta + i\sin\beta) = (\cos\alpha\cos\beta - \sin\alpha\sin\beta) + i(\sin\alpha\cos\beta + \cos\alpha\sin\beta). $$

Hai ngoặc ở vế phải là các công thức cộng lượng giác, $\cos(\alpha + \beta)$ và $\sin(\alpha + \beta)$. Vậy tích là số có độ lớn 1 ở góc $\alpha + \beta$. Nhân với một số có độ lớn 1 làm quay một mũi tên, và quay một góc $\alpha$ rồi một góc $\beta$ là quay một góc $\alpha + \beta$. Khi tính cả độ lớn:

::: result Phép nhân ở dạng cực
$$ \left(r_1 e^{i\varphi_1}\right)\left(r_2 e^{i\varphi_2}\right) = r_1 r_2\, e^{i(\varphi_1 + \varphi_2)}, \qquad \frac{r_1 e^{i\varphi_1}}{r_2 e^{i\varphi_2}} = \frac{r_1}{r_2}\, e^{i(\varphi_1 - \varphi_2)}. $$

Các độ lớn nhân với nhau và các góc cộng với nhau. Nói riêng, $|zw| = |z|\,|w|$, và nhân với bất kỳ số nào có độ lớn 1 làm quay một mũi tên mà không thay đổi độ dài của nó.
:::

Cách viết tắt $e^{i\varphi}$ cho $\cos\varphi + i\sin\varphi$ được giải thích ở mục tiếp theo. Tạm thời hãy đọc nó là "mũi tên dài 1 ở góc $\varphi$".

Quy tắc này là lý do các pha trong một mạch lượng tử chỉ đơn giản cộng dồn. **Cổng pha** (phase gate) $P(\varphi)$ giữ nguyên biên độ của $\ket{0}$ và nhân biên độ của $\ket{1}$ với $e^{i\varphi}$. Ba cổng trong số đó có tên riêng:

| Cổng | Nhân biên độ của $\ket{1}$ với | Góc |
|---|---|---|
| $Z$ | $-1 = e^{i\pi}$ | 180° |
| $S$ | $i = e^{i\pi/2}$ | 90° |
| $T$ | $e^{i\pi/4} = \frac{1 + i}{\sqrt2}$ | 45° |

Tác động $T$ hai lần cộng 45° hai lần, nên $T^2 = S$. Tương tự $S^2 = Z$, $T^4 = Z$ và $T^8$ không làm gì cả. Trên mặt cầu Bloch của [Bài 1.2](/learn/the-bloch-sphere/), mỗi cổng này quay mũi tên quanh trục thẳng đứng một góc bằng góc của nó.

Phép chia suy ra từ cùng quy tắc: để chia cho $re^{i\varphi}$, chia cho $r$ và quay ngược lại một góc $\varphi$. Ở dạng $a + ib$, nhân cả tử và mẫu với số phức liên hợp, được giới thiệu dưới đây.

## Công thức Euler: vì sao hàm mũ lại quay

Viết $E(\varphi) = \cos\varphi + i\sin\varphi$ cho mũi tên dài 1 ở góc $\varphi$. Ta vừa chứng minh $E(\alpha)E(\beta) = E(\alpha + \beta)$ và $E(0) = 1$. Đó là những đặc tính định nghĩa của một hàm mũ, vì $e^{\alpha}e^{\beta} = e^{\alpha + \beta}$ và $e^0 = 1$. Điều đó gợi ý rằng $E(\varphi)$ là một hàm mũ nào đó. Leonhard Euler viết ra đó là hàm nào vào năm 1748.

::: result Công thức Euler
$$ e^{i\varphi} = \cos\varphi + i\sin\varphi. $$

Các giá trị đặc biệt: $e^{i0} = 1$, $e^{i\pi/2} = i$, $e^{i\pi} = -1$, $e^{3i\pi/2} = -i$, $e^{2\pi i} = 1$.
:::

Có một cách thấy điều này mà không cần chuỗi nào. Với một hằng số thực $k$, hàm $e^{kt}$ là hàm có tốc độ biến thiên bằng $k$ lần chính nó và có giá trị tại $t = 0$ bằng 1. Hãy đòi hỏi điều tương tự ở $z(t) = e^{it}$: vận tốc của nó bằng $i$ lần vị trí, $\frac{dz}{dt} = iz$, và nó bắt đầu tại $z(0) = 1$. Nhân với $i$ quay một mũi tên 90°, nên vận tốc luôn vuông góc với đường nối từ gốc toạ độ. Một điểm luôn chuyển động vuông góc với bán kính của nó sẽ đi quanh một đường tròn mà không lại gần hay ra xa. Tốc độ của nó là $|iz| = |z| = 1$, nên sau thời gian $t$ nó đã đi một cung dài $t$ quanh đường tròn đơn vị, và ở góc $t$. Đó là điểm $\cos t + i\sin t$.

Bạn cũng có thể kiểm tra công thức bằng chuỗi luỹ thừa $e^x = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \dots$. Đặt $x = i\varphi$; các luỹ thừa của $i$ lặp vòng qua $1, i, -1, -i$, và các số hạng thực gom lại thành chuỗi của $\cos\varphi$ trong khi các số hạng ảo gom lại thành $\sin\varphi$.

Hai hệ quả xuất hiện liên tục. Cộng và trừ công thức với $\varphi$ và với $-\varphi$ cho

$$ \cos\varphi = \frac{e^{i\varphi} + e^{-i\varphi}}{2}, \qquad \sin\varphi = \frac{e^{i\varphi} - e^{-i\varphi}}{2i}. $$

Và mọi số phức đều viết được dưới dạng $z = re^{i\varphi}$, gọi là **dạng cực** (polar form) của nó. Dùng $a + ib$ khi cộng và $re^{i\varphi}$ khi nhân.

<figure class="wg-fig">
<div class="wg" data-widget="phase-circle"><p class="wg-alt">Mặt phẳng phức tương tác. Hai mũi tên, z và w, có thể kéo tới bất kỳ đâu trên mặt phẳng, và một ô hiển thị mỗi mũi tên dưới dạng a + ib và dưới dạng độ lớn cùng góc. Ở chế độ Cộng, một mũi tên thứ ba cho thấy z + w đặt nối đuôi, với bình phương độ lớn của tổng so với bình phương độ lớn của z và w. Ở chế độ Nhân, nó cho thấy z nhân w, có độ dài bằng tích các độ dài và góc bằng tổng các góc. Ở chế độ Căn, một thanh trượt chọn N và mặt phẳng cho thấy N căn của đơn vị cùng tổng của chúng, bằng không.</p></div>
<figcaption><b>Tự thử.</b> Ở chế độ Cộng, cho z và w cùng độ dài và quay w cho tới khi tổng biến mất: hai mũi tên cách nhau góc bao nhiêu? Ở chế độ Nhân, đặt w lên đường tròn đơn vị và kéo nó đi một vòng, và xem z·w quay mà không dài ra. Ở chế độ Căn, tăng dần N từ 2 trở lên và theo dõi tổng.</figcaption>
</figure>

## Số phức liên hợp và bình phương độ lớn

::: definition Số phức liên hợp
Số phức liên hợp (complex conjugate) của $z = a + ib$ là $z^* = a - ib$: ảnh đối xứng của $z$ qua trục thực. Ở dạng cực, $\left(re^{i\varphi}\right)^* = re^{-i\varphi}$. Các nhà toán học thường viết $\bar z$; vật lý và khoá học này viết $z^*$.
:::

Số phức liên hợp là cách một số phức cho ra một số thực:

$$ z z^* = (a + ib)(a - ib) = a^2 + b^2 = |z|^2. $$

Đây là công thức đứng sau mọi xác suất trong cơ học lượng tử. Quy tắc Born của [Bài 1.1](/learn/the-qubit/) nói rằng một biên độ $\alpha$ cho xác suất $|\alpha|^2 = \alpha^*\alpha$. Phép liên hợp cũng tương thích tốt với các phép tính:

$$ (z + w)^* = z^* + w^*, \qquad (zw)^* = z^* w^*, \qquad \left(z^*\right)^* = z, \qquad z + z^* = 2\,\mathrm{Re}\,z, \qquad z - z^* = 2i\,\mathrm{Im}\,z. $$

Phép chia dùng nó để khử mẫu của một phân số: $\frac{1}{z} = \frac{z^*}{|z|^2}$. Chẳng hạn, $\frac{1}{1 + i} = \frac{1 - i}{2}$.

::: pitfall Bình phương khác với bình phương độ lớn
Với số thực, $x^2 = |x|^2$. Với số phức, hai thứ này khác nhau. Lấy $\alpha = \frac{i}{\sqrt2}$: khi đó $\alpha^2 = -\frac12$, trong khi $|\alpha|^2 = \alpha^*\alpha = \frac12$. Một xác suất luôn là $|\alpha|^2$. Nếu một phép tính cho bạn một "xác suất" âm hoặc phức, thì một phép liên hợp đã bị bỏ sót.
:::

## Pha: phần mà xác suất không thấy được

Viết một biên độ ở dạng cực, $\alpha = |\alpha|e^{i\varphi}$. Xác suất của nó là $|\alpha|^2$, và góc $\varphi$ đã biến mất, vì $|e^{i\varphi}| = 1$. Đứng riêng, pha của một biên độ là vô hình.

Nó trở nên thấy được khi hai biên độ được cộng lại. Khai triển bình phương độ lớn của một tổng bằng số phức liên hợp:

$$ |a + b|^2 = (a + b)(a + b)^* = |a|^2 + |b|^2 + ab^* + a^*b = |a|^2 + |b|^2 + 2\,\mathrm{Re}\left(a^*b\right). $$

Với $a = |a|e^{i\varphi_a}$ và $b = |b|e^{i\varphi_b}$, số hạng cuối là $2|a||b|\cos(\varphi_b - \varphi_a)$.

::: result Công thức giao thoa
$$ |a + b|^2 = |a|^2 + |b|^2 + 2|a|\,|b|\cos\Delta\varphi, \qquad \Delta\varphi = \varphi_b - \varphi_a . $$

- $\Delta\varphi = 0$: hai mũi tên thẳng hàng và kết quả là $\left(|a| + |b|\right)^2$, lớn hơn tổng hai xác suất.
- $\Delta\varphi = 180°$: hai mũi tên ngược chiều và kết quả là $\left(|a| - |b|\right)^2$, bằng không khi hai độ lớn bằng nhau.
- $\Delta\varphi = 90°$: số hạng chéo biến mất và các xác suất chỉ cộng lại, như với một đồng xu.
:::

Cặp số hạng đầu là điều xác suất cổ điển sẽ dự đoán. Số hạng chéo, $2|a||b|\cos\Delta\varphi$, là giao thoa, và nó chỉ phụ thuộc vào hiệu của hai pha. Đó là toàn bộ câu chuyện về pha toàn cục và pha tương đối trong một dòng:

- Một **pha toàn cục** (global phase) nhân mọi biên độ với cùng một $e^{i\gamma}$. Mọi $\varphi$ dịch đi $\gamma$, mọi hiệu $\Delta\varphi$ giữ nguyên, và không xác suất nào ở đâu thay đổi. Các trạng thái chỉ khác nhau một pha toàn cục là cùng một trạng thái vật lý.
- Một **pha tương đối** (relative phase) thay đổi góc của một biên độ so với một biên độ khác. Ngay khi các biên độ đó gặp nhau, $\cos\Delta\varphi$ thay đổi và các xác suất cũng vậy.

Giao thoa kế của Bài 1.1 là công thức này với $|a| = |b| = \frac12$: $P = \frac14 + \frac14 + \frac12\cos\varphi = \cos^2\frac{\varphi}{2}$.

## Căn của đơn vị: đường tròn cắt thành những lát bằng nhau

Một số mũi tên quay về 1 sau một số nguyên bước. Lấy $\omega = e^{2\pi i/N}$, mũi tên dài 1 ở góc bằng $\frac{1}{N}$ vòng. Các luỹ thừa của nó $1, \omega, \omega^2, \dots, \omega^{N-1}$ nằm đều quanh đường tròn đơn vị, và $\omega^N = e^{2\pi i} = 1$.

::: definition Căn của đơn vị
$N$ số $\omega^k = e^{2\pi i k/N}$, với $k = 0, 1, \dots, N - 1$, là các **căn bậc $N$ của đơn vị** (roots of unity): các nghiệm của $z^N = 1$. Với $N = 2$ chúng là $1$ và $-1$. Với $N = 4$ chúng là $1, i, -1, -i$.
:::

Tổng của chúng bằng không. Quay mỗi mũi tên một lát, tức nhân tổng $S$ với $\omega$, đưa tập đó về chính nó, nên $\omega S = S$. Vì $\omega \ne 1$, $S$ phải bằng 0. Phiên bản tổng quát là tổng được dùng nhiều nhất trong các thuật toán lượng tử.

::: result Tổng các căn của đơn vị
$$ \sum_{k=0}^{N-1} \omega^{jk} = \begin{cases} N & \text{nếu } j \text{ là bội của } N, \\ 0 & \text{trong trường hợp còn lại.} \end{cases} $$

Chứng minh: nếu $j$ là bội của $N$, mọi số hạng đều bằng 1. Ngược lại $r = \omega^j \ne 1$, và chuỗi cấp số nhân cho $\sum_k r^k = \frac{1 - r^N}{1 - r} = 0$, vì $r^N = \left(\omega^N\right)^j = 1$.
:::

Với $N = 2$, tổng là $1 + (-1)^j$: bằng 2 với $j$ chẵn và 0 với $j$ lẻ. Đó là bộ tách chùm của Bài 1.1, còn gọi là cổng Hadamard, cộng hoặc triệt tiêu hai con đường. Phép biến đổi Fourier lượng tử của Bài 2.3 làm điều tương tự với $N$ con đường cùng lúc, và sự triệt tiêu dồn gần như toàn bộ xác suất vào những kết quả mang chu kỳ của một hàm. Thuật toán phân tích thừa số của Shor, Bài 2.5, đọc ra chu kỳ đó.

::: example Bốn mũi tên triệt tiêu nhau
Với $N = 4$ và $j = 1$, tổng là $1 + i + (-1) + (-i) = 0$. Với $j = 2$, nó là $1 + (-1) + 1 + (-1) = 0$. Với $j = 4$, mọi số hạng là $i^{4k} = 1$ và tổng bằng 4. Nếu bốn số hạng này là biên độ của một kết quả, đến từ bốn con đường, thì kết quả đó là bất khả với $j = 1, 2, 3$, còn với $j = 0$ hoặc 4 thì cả bốn mũi tên thẳng hàng và tăng cường nhau.
:::

## Pha quay theo thời gian: vì sao qubit là một chiếc đồng hồ

Mỗi mức năng lượng của một hệ lượng tử cô lập quay biên độ của nó với tốc độ đều. Một biên độ gắn với năng lượng $E$ nhận thêm thừa số $e^{-iEt/\hbar}$ sau thời gian $t$, trong đó $\hbar$ là hằng số Planck rút gọn. Một qubit có hai mức, $E_0$ và $E_1$, nên sau thời gian $t$

$$ \alpha\ket{0} + \beta\ket{1} \;\longrightarrow\; \alpha e^{-iE_0t/\hbar}\ket{0} + \beta e^{-iE_1t/\hbar}\ket{1} = e^{-iE_0t/\hbar}\left(\alpha\ket{0} + \beta e^{-i\omega t}\ket{1}\right), \qquad \omega = \frac{E_1 - E_0}{\hbar}. $$

Thừa số phía trước là một pha toàn cục và có thể bỏ đi. Phần còn lại là một pha tương đối quay đều với tần số góc $\omega$: trên mặt cầu Bloch, mũi tên đi vòng quanh trục thẳng đứng $\frac{\omega}{2\pi}$ lần mỗi giây. Với qubit siêu dẫn, con số đó là vài tỉ lần mỗi giây.

Các trạng thái viết trong khoá học này không quay giữa các cổng, vì chúng được viết trong một **hệ quy chiếu quay** (rotating frame), quay cùng với qubit, giống như một bức ảnh vòng quay ngựa gỗ chụp từ trên chính vòng quay cho thấy những con ngựa đứng yên. Thiết bị điện tử điều khiển theo dõi hệ quy chiếu đó. Một cổng chỉ dịch pha tương đối, như $Z$, $S$ hoặc $T$, khi đó có thể được thực hiện bằng cách dịch hệ quy chiếu thay vì động vào qubit, tức cổng "Z ảo" của Bài 1.2.

## Các đồng nhất thức dùng xuyên suốt khoá học

Mỗi đồng nhất thức dưới đây đều suy ra từ công thức Euler và các quy tắc ở trên.

| Đồng nhất thức | Nơi xuất hiện |
|---|---|
| $\cos^2\frac{\theta}{2} = \frac{1 + \cos\theta}{2}$, $\ \sin^2\frac{\theta}{2} = \frac{1 - \cos\theta}{2}$ | Xác suất trên mặt cầu Bloch |
| $\cos\theta = \cos^2\frac{\theta}{2} - \sin^2\frac{\theta}{2}$, $\ \sin\theta = 2\sin\frac{\theta}{2}\cos\frac{\theta}{2}$ | Vectơ Bloch từ các biên độ |
| $1 + e^{i\varphi} = 2\cos\frac{\varphi}{2}\,e^{i\varphi/2}$ | Giao thoa kế, phản hồi pha |
| $1 - e^{i\varphi} = -2i\sin\frac{\varphi}{2}\,e^{i\varphi/2}$ | Cổng ra còn lại |
| $\left|1 \pm e^{i\varphi}\right|^2 = 2 \pm 2\cos\varphi$ | Xác suất với hai con đường |
| $e^{i\varepsilon} \approx 1 + i\varepsilon$, $\ \cos\varepsilon \approx 1 - \frac{\varepsilon^2}{2}$, $\ \sin\varepsilon \approx \varepsilon$ với $\varepsilon$ nhỏ | Sai số điều khiển nhỏ |
| $\left|e^{i\varphi}\right| = 1$, $\ \left(e^{i\varphi}\right)^* = e^{-i\varphi}$, $\ e^{i(\varphi + 2\pi)} = e^{i\varphi}$ | Ở khắp nơi |

Mẹo phân tích thừa số ở hàng thứ ba đáng học thuộc: để cộng hai mũi tên dài 1, hãy rút góc ở giữa ra, và tổng trở thành một số thực nhân với một pha. Nó biến phần lớn các phép tính giao thoa thành một dòng.

Hàng về góc nhỏ giải thích một sự thật về phần cứng thật. Nếu một cổng quay vượt góc dự định một lượng nhỏ $\varepsilon$, khả năng cho đáp án sai tăng như $\sin^2\frac{\varepsilon}{2} \approx \frac{\varepsilon^2}{4}$: giảm sai số điều khiển mười lần thì tỉ lệ thất bại giảm một trăm lần. Các lỗi loại này, gọi là lỗi kết hợp (coherent errors), được nghiên cứu trong Bài 3.4.

## Số phức trong mã nguồn

Mọi gói phần mềm lượng tử đều lưu biên độ thành các cặp số thực dấu phẩy động. Trong Python:

| Toán học | Python | NumPy |
|---|---|---|
| $3 + 4i$ | `3 + 4j` | `np.complex128(3 + 4j)` |
| $\lvert z \rvert$ | `abs(z)` | `np.abs(z)` |
| $\arg z$ | `cmath.phase(z)` | `np.angle(z)` |
| $z^*$ | `z.conjugate()` | `np.conj(z)` |
| $e^{i\varphi}$ | `cmath.exp(1j * phi)` | `np.exp(1j * phi)` |
| $\lvert z \rvert^2$ | `abs(z)**2` | `np.abs(z)**2` |

Một số phức ở độ chính xác kép chiếm 16 byte. Con số nhỏ đó trở thành một con số lớn ở Bài 0.4, nơi một trạng thái $n$ qubit cần $2^n$ số như vậy.

::: pitfall "Số ảo không có thật về mặt vật lý"
Cái tên chỉ là một tai nạn lịch sử. Không đầu dò nào đọc ra một biên độ, nhưng pha tương đối được đo hằng ngày, bởi mọi giao thoa kế và mọi đồng hồ nguyên tử, và một cổng pha trên máy thật làm thay đổi những kết quả thật. Số phức là cách ghi chép rẻ nhất cho những đại lượng có cả độ lớn lẫn chiều quay.
:::

::: pitfall "Có thể đo pha của một biên độ"
Chỉ đo được hiệu các pha. Nhân mọi biên độ với cùng một $e^{i\gamma}$ thì không gì quan sát được thay đổi. Khi một bài học nói "pha của $\beta$", nó muốn nói pha của $\beta$ so với $\alpha$, với $\alpha$ được chọn là số thực.
:::

::: pitfall Lẫn lộn độ và radian
$e^{i\pi/4}$ là mũi tên 45°. Gõ `exp(1j*45)` vào một chương trình cho mũi tên ở 45 radian, khoảng 2578°, là một con số khác. Hãy chuyển đổi trước.
:::

::: lab Đọc một pha bằng hai xung
Năm 1949, Norman Ramsey ở Harvard tìm ra cách đo tần số của nguyên tử rất chính xác: cho nguyên tử một xung ngắn, để chúng tiến hoá tự do, rồi cho một xung thứ hai và đếm. Xung thứ nhất đưa mỗi nguyên tử vào một chồng chập đều, quá trình tiến hoá tự do để pha tương đối quay với tốc độ riêng của nguyên tử, và xung thứ hai khiến hai biên độ giao thoa, đúng như bộ tách chùm thứ hai làm trong Bài 1.1. Số đếm dao động theo $\cos^2\frac{\Delta t}{2}$, trong đó $\Delta$ là độ lệch giữa tần số của nguyên tử và tần số của các xung. Ramsey công bố phương pháp năm 1950 và nhờ nó chia giải Nobel Vật lý năm 1989.

Đồng hồ nguyên tử vẫn hoạt động theo cách này. Từ năm 1967, giây được định nghĩa bằng một tần số của nguyên tử xêsi-133, 9,192,631,770 chu kỳ mỗi giây, và các đồng hồ xêsi tốt nhất đọc tần số đó bằng hai xung của Ramsey. Mọi máy tính lượng tử đều chạy cùng thí nghiệm này trên các qubit của mình để hiệu chuẩn chúng: một chuỗi Ramsey tìm ra tần số của mỗi qubit, và cách các vân giao thoa mờ dần đo xem qubit giữ được pha bao lâu, đại lượng gọi là $T_2^*$ trong Bài 3.4.
:::

## Tóm tắt

- Một số phức $z = a + ib$ là một mũi tên trên mặt phẳng. Độ lớn của nó là $|z| = \sqrt{a^2 + b^2}$ và góc của nó là $\arg z$; gộp lại, $z = |z|e^{i\arg z}$.
- Phép cộng đặt các mũi tên nối đuôi nhau. Phép nhân nhân các độ lớn và cộng các góc, nên nhân với $e^{i\varphi}$ quay một mũi tên một góc $\varphi$.
- Công thức Euler, $e^{i\varphi} = \cos\varphi + i\sin\varphi$, suy ra từ việc đòi hỏi một chuyển động có vận tốc luôn vuông góc với vị trí.
- Số phức liên hợp $z^* = a - ib$ cho bình phương độ lớn, $zz^* = |z|^2$, và đó là cách biên độ trở thành xác suất.
- $|a + b|^2 = |a|^2 + |b|^2 + 2|a||b|\cos\Delta\varphi$: chỉ hiệu các pha là quan trọng, và đó là lý do pha toàn cục không quan sát được còn pha tương đối là có thật về mặt vật lý.
- Các căn bậc $N$ của đơn vị có tổng bằng không, và $\sum_k \omega^{jk}$ bằng $N$ hoặc 0. Lấy mẫu Fourier lượng tử được xây dựng trên điều này.

## Tra cứu nhanh

| Khái niệm | Công thức |
|---|---|
| Số phức | $z = a + ib = re^{i\varphi}$, $\ i^2 = -1$ |
| Độ lớn, góc | $r = \lvert z\rvert = \sqrt{a^2 + b^2}$, $\ \varphi = \operatorname{atan2}(b, a)$ |
| Trở lại các phần | $a = r\cos\varphi$, $\ b = r\sin\varphi$ |
| Euler | $e^{i\varphi} = \cos\varphi + i\sin\varphi$ |
| Tích, thương | $r_1e^{i\varphi_1}\cdot r_2e^{i\varphi_2} = r_1r_2e^{i(\varphi_1+\varphi_2)}$ |
| Liên hợp | $z^* = a - ib = re^{-i\varphi}$ |
| Bình phương độ lớn | $\lvert z\rvert^2 = zz^*$ |
| Nghịch đảo | $1/z = z^*/\lvert z\rvert^2$ |
| Giao thoa | $\lvert a + b\rvert^2 = \lvert a\rvert^2 + \lvert b\rvert^2 + 2\,\mathrm{Re}(a^*b)$ |
| Căn của đơn vị | $\omega = e^{2\pi i/N}$, $\ \sum_{k=0}^{N-1}\omega^{jk} = N$ nếu $N \mid j$, ngược lại bằng 0 |
| Cổng pha | $Z$: $e^{i\pi}$, $\ S$: $e^{i\pi/2}$, $\ T$: $e^{i\pi/4}$ trên $\ket{1}$ |
| Tiến hoá tự do | $\beta \to \beta e^{-i\omega t}$, $\ \omega = (E_1 - E_0)/\hbar$ |

## Bài tập

::: exercise 1 · Khởi động
Với $z = 2 + 3i$ và $w = 1 - i$, tính $z + w$, $zw$, $z^*$, $|z|^2$ và $z/w$.

::: solution
$z + w = 3 + 2i$. $zw = 2 - 2i + 3i - 3i^2 = 5 + i$. $z^* = 2 - 3i$. $|z|^2 = 4 + 9 = 13$. Với thương, nhân cả tử và mẫu với $w^* = 1 + i$: $\frac{(2 + 3i)(1 + i)}{|1 - i|^2} = \frac{2 + 2i + 3i - 3}{2} = \frac{-1 + 5i}{2}$.
:::
:::

::: exercise 2 · Khởi động
Viết $-1 + i\sqrt3$ ở dạng cực, rồi tính $\left(-1 + i\sqrt3\right)^3$ mà không khai triển ngoặc.

::: solution
Độ lớn của nó là $\sqrt{1 + 3} = 2$ và nó chỉ lên trên, sang trái ở 120°, nên $-1 + i\sqrt3 = 2e^{2\pi i/3}$. Lập phương thì độ lớn lên luỹ thừa ba và góc gấp ba: $8e^{2\pi i} = 8$.
:::
:::

::: exercise 3 · Khởi động
Kiểm tra khẳng định của Bombelli rằng $(2 + i)^3 = 2 + 11i$, và rằng $(2 - i)^3 = 2 - 11i$. Vì sao hai căn bậc ba trong công thức của Cardano cộng lại thành một số thực?

::: solution
$(2 + i)^2 = 3 + 4i$ và $(3 + 4i)(2 + i) = 6 + 3i + 8i - 4 = 2 + 11i$. Đẳng thức thứ hai suy ra bằng cách lấy liên hợp đẳng thức đầu, vì $(z^3)^* = (z^*)^3$. Hai căn bậc ba là liên hợp của nhau, $2 + i$ và $2 - i$, và $z + z^* = 2\,\mathrm{Re}\,z$ luôn là số thực: ở đây là 4.
:::
:::

::: exercise 4 · Cốt lõi
Cho $\alpha = \frac{1 + i}{2}$. Tìm $|\alpha|^2$ và $\alpha^2$. $\alpha$ có thể là biên độ của $\ket{0}$ trong một trạng thái qubit không, và nếu có, độ lớn lớn nhất có thể của biên độ của $\ket{1}$ là bao nhiêu?

::: solution
$|\alpha|^2 = \frac{1 + 1}{4} = \frac12$, trong khi $\alpha^2 = \frac{(1 + i)^2}{4} = \frac{2i}{4} = \frac{i}{2}$. Có: mọi biên độ với $|\alpha|^2 \le 1$ đều được. Điều kiện chuẩn hoá cần $|\beta|^2 = 1 - \frac12 = \frac12$, nên $|\beta| = \frac{1}{\sqrt2}$ chính xác, với pha bất kỳ.
:::
:::

::: exercise 5 · Cốt lõi
Hai con đường tới một đầu dò với biên độ $\frac12$ và $\frac12 e^{i\varphi}$. Tìm xác suất như một hàm của $\varphi$. Với $\varphi$ nào thì đầu dò kêu một phần tư số lần?

::: solution
Theo công thức giao thoa, $P = \frac14 + \frac14 + \frac12\cos\varphi = \frac{1 + \cos\varphi}{2} = \cos^2\frac{\varphi}{2}$. Đặt $P = \frac14$ cho $\cos\varphi = -\frac12$, nên $\varphi = 120°$ hoặc $240°$.
:::
:::

::: exercise 6 · Cốt lõi
Dùng quy tắc cộng góc để chứng minh $T^2 = S$, $S^2 = Z$ và $T^8 = I$, trong đó mỗi cổng nhân biên độ của $\ket{1}$ với số trong bảng ở trên. $S\,T$ là cổng pha đơn lẻ nào?

::: solution
Mỗi cổng cộng góc của nó vào pha của biên độ $\ket{1}$. $T^2$ cộng $2 \times 45° = 90°$, tức $S$. $S^2$ cộng $180°$, tức $Z$. $T^8$ cộng $360°$, một vòng đầy đủ, nên nó nhân với $e^{2\pi i} = 1$ và không làm gì. $ST$ cộng $90° + 45° = 135°$: nó là $P\left(\frac{3\pi}{4}\right)$.
:::
:::

::: exercise 7 · Thử thách
Cho $\omega = e^{2\pi i/8}$. Tính $\sum_{k=0}^{7}\omega^{jk}$ với $j = 0, 1, 4, 8$ và 12. Sau đó giải thích, mỗi ý một câu, vì sao tổng với $j = 4$ triệt tiêu dù mọi số hạng đều là số thực.

::: solution
Với $j = 0$ và $j = 8$, mọi số hạng bằng 1, nên tổng là 8. Với $j = 1$, $j = 4$ và $j = 12$, tổng bằng 0, vì không số nào là bội của 8. Với $j = 4$, các số hạng là $\omega^{4k} = e^{i\pi k} = (-1)^k$, nên tổng là $1 - 1 + 1 - 1 + \dots = 0$: bốn mũi tên $+1$ và bốn mũi tên $-1$ triệt tiêu theo từng cặp. Với $j = 12$, các số hạng lại là $(-1)^{3k} = (-1)^k$.
:::
:::

::: exercise 8 · Thử thách
Một qubit lẽ ra nằm ở $\ket{+} = \frac{1}{\sqrt2}\left(\ket{0} + \ket{1}\right)$, nhưng một trường lạc thêm một pha nhỏ $\varepsilon$ vào biên độ $\ket{1}$ của nó. Một cổng Hadamard và một phép đo sau đó kiểm tra nó, với kết quả 0 nghĩa là "vẫn là $\ket{+}$". Chứng minh rằng khả năng ra kết quả 1 là $\sin^2\frac{\varepsilon}{2}$, và ước lượng nó với $\varepsilon = 0.01$ và $\varepsilon = 0.1$ radian.

::: solution
Sau cổng Hadamard, biên độ cho 1 là $\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt2}\left(1 - e^{i\varepsilon}\right) = \frac{1 - e^{i\varepsilon}}{2}$. Bình phương độ lớn của nó là $\frac{2 - 2\cos\varepsilon}{4} = \frac{1 - \cos\varepsilon}{2} = \sin^2\frac{\varepsilon}{2}$. Với $\varepsilon$ nhỏ, giá trị này xấp xỉ $\frac{\varepsilon^2}{4}$: $2.5 \times 10^{-5}$ với $\varepsilon = 0.01$ và $2.5 \times 10^{-3}$ với $\varepsilon = 0.1$. Sai số pha gấp mười lần cho tỉ lệ thất bại gấp một trăm lần.
:::
:::
