---
title: Định lý không sao chép
dek: "Năm 1982, một tạp chí vật lý đăng thiết kế gửi thông điệp nhanh hơn ánh sáng bằng photon rối và một bộ khuếch đại laser. Một trong các người phản biện đã đồng ý cho đăng dù biết nó sai. Chỗ sai hoá ra là một định lý: không cỗ máy nào sao chép được một trạng thái lượng tử chưa biết. Bài này chứng minh định lý trong hai dòng, đo xem cỗ máy sao chép tốt nhất làm được tới đâu, và cho thấy vì sao định lý bảo vệ mật mã lượng tử và định hình cách sửa lỗi lượng tử."
keywords: ["định lý không sao chép", "sao chép", "sao chép lượng tử", "tính tuyến tính", "tích trong", "FLASH", "truyền tín hiệu siêu quang", "máy sao chép phổ quát", "độ trung thực", "Wootters-Zurek", "Dieks", "Bužek-Hillery", "tiền lượng tử"]
before: "Bài 1.5 cho CNOT, và Bài 1.6 cho các cặp Bell và lý do một đầu của cặp không thể gửi tín hiệu tới đầu kia."
objectives:
  - Phát biểu định lý không sao chép và chứng minh nó từ tính tuyến tính hoặc từ tích trong
  - Giải thích vì sao một máy sao chép hoàn hảo sẽ cho phép truyền tín hiệu nhanh hơn ánh sáng bằng một cặp Bell
  - Nói được những tập trạng thái nào sao chép được, và tính chất lượng bản sao của các máy sao chép không hoàn hảo
  - Nhận ra định lý quan trọng ở đâu trong mật mã và sửa lỗi, và nó vẫn cho phép những gì
reading:
  - ref: peres-2003
    where: "Toàn bộ bài luận, ba trang"
    why: "Asher Peres tự kể lại việc phản biện bài báo của Herbert, và cách định lý cùng tên gọi của nó ra đời."
  - ref: wootters-zurek-1982
    where: "Bài báo, một trang"
    why: "Chứng minh bằng tính tuyến tính, trong bài báo mà nhan đề, do John Wheeler gợi ý, đã đặt tên cho định lý."
  - ref: dieks-1982
    where: "Bài báo"
    why: "Chứng minh độc lập công bố cùng năm, được trình bày trực tiếp như câu trả lời cho đề xuất truyền tín hiệu."
  - ref: herbert-1982
    where: "Bài báo"
    why: "Chính đề xuất FLASH. Hãy đọc sau bài này và tìm bước bị sai."
  - ref: buzek-hillery-1996
    where: "Các mục I đến III"
    why: "Máy sao chép phổ quát tốt nhất, với mỗi bản sao có độ trung thực 5/6."
quiz:
  - q: "Định lý không sao chép cấm điều gì?"
    options: ["Một cỗ máy duy nhất sao chép được mọi trạng thái nó có thể nhận", "Sao chép bất kỳ trạng thái lượng tử nào", "Chuẩn bị hai qubit ở cùng một trạng thái đã biết", "Sao chép kết quả của một phép đo"]
    answer: 0
    why: "Một cỗ máy có thể sao chép các trạng thái của một cơ sở, và ai biết một trạng thái thì có thể chuẩn bị nó hai lần. Điều bất khả là một cỗ máy sao chép mọi trạng thái chưa biết được đưa tới."
  - q: "Một CNOT từ đầu vào $\\alpha\\ket{0} + \\beta\\ket{1}$ lên một qubit trắng $\\ket{0}$ cho ra gì?"
    options: ["Hai bản sao của đầu vào", "$\\alpha\\ket{00} + \\beta\\ket{11}$", "$\\ket{0}\\ket{0}$", "Hai qubit ở $\\ket{+}$"]
    answer: 1
    why: "CNOT sao chép từng số hạng cơ sở, và theo tính tuyến tính cho ra $\\alpha\\ket{00} + \\beta\\ket{11}$. Hai bản sao sẽ là $(\\alpha\\ket{0} + \\beta\\ket{1})\\otimes(\\alpha\\ket{0} + \\beta\\ket{1})$, có bốn số hạng."
  - q: "Cặp trạng thái nào có thể được một cỗ máy sao chép hoàn hảo?"
    options: ["$\\ket{0}$ và $\\ket{+}$", "$\\ket{0}$ và $\\ket{+i}$", "$\\ket{+}$ và $\\ket{-}$", "Hai trạng thái bất kỳ"]
    answer: 2
    why: "Một phép unita giữ nguyên tích trong, còn sao chép thì bình phương nó, nên chỉ những trạng thái có độ chồng lấn 0 hoặc 1 mới sao chép cùng nhau được. $\\ket{+}$ và $\\ket{-}$ vuông góc với nhau."
  - q: "Một máy sao chép hoàn hảo sẽ giúp Alice gửi tín hiệu cho Bob qua một cặp Bell như thế nào?"
    options: ["Bob có thể sao chép qubit của mình nhiều lần và đo các bản sao để biết Alice đã đo theo trục nào", "Nó sẽ làm tương quan của cặp mạnh hơn", "Nó sẽ giúp Alice sao chép qubit của cô và gửi bản sao đi", "Không thể; dù sao thì truyền tín hiệu cũng bất khả"]
    answer: 0
    why: "Sau khi Alice đo theo $z$, qubit của Bob là $\\ket{0}$ hoặc $\\ket{1}$; sau khi đo theo $x$, nó là $\\ket{+}$ hoặc $\\ket{-}$. Với nhiều bản sao, Bob có thể phân biệt hai trường hợp này, và do đó đọc được lựa chọn của Alice."
  - q: "Cỗ máy tốt nhất để sao chép các qubit chưa biết cho ra bản sao có độ trung thực 5/6. Độ trung thực ở đây nghĩa là gì?"
    options: ["Phần của qubit đã được sao chép", "Độ dài mũi tên của bản gốc", "Xác suất cỗ máy hoạt động", "Khả năng một bản sao vượt qua phép kiểm tra trạng thái gốc"]
    answer: 3
    why: "Độ trung thực là khả năng bản sao cho ra đáp án mà bản gốc chắc chắn sẽ cho, khi được đo dọc theo chính mũi tên của bản gốc."
---

Đầu năm 1981, biên tập viên tạp chí *Foundations of Physics* gửi cho Asher Peres, một nhà vật lý ở Technion tại Haifa, một bản thảo để phản biện. Tác giả của nó, Nick Herbert, đề xuất một cách gửi thông điệp nhanh hơn ánh sáng và gọi nó là FLASH, viết tắt của First Laser-Amplified Superluminal Hookup. Alice và Bob sẽ dùng chung các cặp photon rối. Alice đo phân cực photon của mình theo một trong hai cách, còn Bob cho photon của anh đi qua một bộ khuếch đại laser, thứ sẽ biến nó thành nhiều photon có cùng phân cực. Bằng cách đo nhiều bản sao, Bob sẽ biết Alice đã đo theo cách nào, ngay lập tức, dù cô ở xa đến đâu.
{: .lead-in }

Peres chắc chắn sơ đồ này sai, vì nó mâu thuẫn với thuyết tương đối. Dù vậy ông vẫn đề nghị cho đăng, vì cho rằng cuộc săn tìm chỗ sai sẽ khơi dậy sự quan tâm có ích, một quyết định ông bảo vệ trong một bài luận hai mươi năm sau. Người phản biện còn lại, GianCarlo Ghirardi, đề nghị từ chối, và bản nhận xét của ông chứa một lập luận giải quyết một trường hợp riêng. Bài báo ra mắt năm 1982. Chỉ trong vài tháng, William Wootters và Wojciech Zurek, cùng Dennis Dieks một cách độc lập, công bố câu trả lời tổng quát. Bài của Wootters và Zurek lấy nhan đề theo gợi ý của John Wheeler: "A single quantum cannot be cloned" (một lượng tử đơn lẻ không thể bị nhân bản).

Câu trả lời là một định lý với chứng minh dài hai dòng. Nó là một trong những ràng buộc mạnh nhất của tính toán lượng tử, và bài này cho thấy nó có hiệu lực ở đâu và không có hiệu lực ở đâu.

## Một máy sao chép hoàn hảo sẽ là chiếc điện thoại nhanh hơn ánh sáng

Bài 1.6 đã cho thấy vì sao tự một cặp Bell không thể truyền tín hiệu. Giả sử Alice và Bob dùng chung $\ket{\Phi^+}$. Nếu Alice đo theo $z$, qubit của Bob nằm lại ở $\ket{0}$ hoặc $\ket{1}$; nếu cô đo theo $x$, nó ở $\ket{+}$ hoặc $\ket{-}$. Chỉ với một qubit, Bob không thể phân biệt hai trường hợp này: mỗi trường hợp là một hỗn hợp đều của hai điểm đối nhau, và cho anh một đồng xu công bằng theo mọi trục.

Giờ hãy đưa cho Bob một máy sao chép. Anh tạo một nghìn bản sao của qubit mình và đo tất cả theo $z$. Nếu Alice đã đo theo $z$, qubit của anh là $\ket{0}$ hoặc $\ket{1}$, và cả nghìn bản sao đều khớp nhau. Nếu Alice đã đo theo $x$, qubit của anh là $\ket{+}$ hoặc $\ket{-}$, và nghìn kết quả trông như những lần tung đồng xu. Bob đọc ra lựa chọn của Alice: một bit, gửi đi tức thì. Đó là FLASH, với bộ khuếch đại laser đóng vai máy sao chép.

Hoặc máy sao chép là bất khả, hoặc thuyết tương đối có lỗ hổng. Chính máy sao chép mới là thứ bất khả.

## Không cỗ máy nào sao chép được một trạng thái chưa biết

Một máy sao chép sẽ nhận một trạng thái chưa biết $\ket{\psi}$ và một qubit trắng ở một trạng thái cố định, chẳng hạn $\ket{0}$, rồi biến chúng thành hai qubit ở $\ket{\psi}$. Cho phép nó dùng bất kỳ thiết bị phụ nào, và là bất kỳ quá trình vật lý nào, dạng tổng quát nhất là một phép unita tác động lên đầu vào, qubit trắng và các bộ phận của chính cỗ máy:

$$ U\,\ket{\psi}\ket{0}\ket{M} = \ket{\psi}\ket{\psi}\ket{M_\psi}, $$

trong đó cỗ máy có thể kết thúc ở một trạng thái $\ket{M_\psi}$ phụ thuộc vào thứ nó đã sao chép.

::: result Định lý không sao chép
Không $U$ nào như vậy hoạt động được cho hai trạng thái $\ket{\psi}$ và $\ket{\phi}$, trừ khi chúng trùng nhau hoặc vuông góc với nhau. Nói riêng, không cỗ máy nào sao chép được mọi trạng thái của một qubit.
:::

**Chứng minh từ tích trong.** Các phép unita giữ nguyên tích trong. Tích trong của hai đầu vào là $\langle\phi|\psi\rangle\,\langle 0|0\rangle\,\langle M|M\rangle = \langle\phi|\psi\rangle$. Tích trong của hai đầu ra là $\langle\phi|\psi\rangle^2\,\langle M_\phi|M_\psi\rangle$. Cho chúng bằng nhau và lấy độ lớn,

$$ \abs{\langle\phi|\psi\rangle} = \abs{\langle\phi|\psi\rangle}^2\,\abs{\langle M_\phi|M_\psi\rangle} \le \abs{\langle\phi|\psi\rangle}^2. $$

Một số nằm giữa 0 và 1 mà không lớn hơn bình phương của chính nó thì bằng 0 hoặc 1. Vậy hai trạng thái vuông góc, hoặc là cùng một trạng thái sai khác một pha.

**Chứng minh từ tính tuyến tính.** Đây là phiên bản của Wootters và Zurek. Giả sử cỗ máy sao chép được $\ket{0}$ và $\ket{1}$. Khi đó, vì mọi cổng đều tuyến tính, trên $\ket{+}$ nó phải cho

$$ \frac{1}{\sqrt2}\left(\ket{0}\ket{0} + \ket{1}\ket{1}\right), $$

tức trạng thái Bell, tạm bỏ qua cỗ máy. Hai bản sao của $\ket{+}$ sẽ là

$$ \ket{+}\ket{+} = \frac12\left(\ket{00} + \ket{01} + \ket{10} + \ket{11}\right). $$

Hai trạng thái này khác nhau. Một cỗ máy sao chép được các trạng thái cơ sở thì không thể đồng thời sao chép được các chồng chập của chúng.

Các chứng minh không dùng điều gì về vật lý ngoài việc tiến hoá lượng tử là tuyến tính và giữ nguyên độ dài. Đó là lý do định lý đúng với photon, ion, mạch siêu dẫn và mọi thứ khác mang một qubit, kể cả bộ khuếch đại laser của Herbert. Bộ khuếch đại thất bại vì một lý do vật lý khớp với đại số: một môi trường sao chép photon bằng phát xạ kích thích cũng phát xạ photon một cách tự phát, với phân cực ngẫu nhiên, và nhiễu đó vừa đủ để làm hỏng các bản sao.

## Máy sao chép làm được gì

Định lý vẫn cho phép rất nhiều điều, và các ngoại lệ cũng quan trọng như chính quy tắc.

**Các trạng thái cơ sở sao chép được.** Một CNOT lên qubit trắng $\ket{0}$ sao chép hoàn hảo $\ket{0}$ và $\ket{1}$. Bất kỳ cặp trạng thái vuông góc nào cũng sao chép được, bằng cách trước hết biến chúng thành $\ket{0}$ và $\ket{1}$. Sao chép trạng thái cơ sở là sao chép bit cổ điển, và máy tính lượng tử làm điều này liên tục.

**Các trạng thái đã biết có thể được chuẩn bị lại.** Nếu bạn biết một trạng thái, bạn biết các cổng tạo ra nó, và bạn có thể tạo nó bao nhiêu lần tuỳ thích. Định lý nói về các trạng thái chưa biết.

**Có thể tạo bản sao không hoàn hảo.** Một máy sao chép có thể tạo ra hai bản sao gần đúng. Hình tương tác so sánh ba cỗ máy. Để chấm điểm, hãy kiểm tra mỗi bản sao xem có phải bản gốc không: đo nó dọc theo chính mũi tên của bản gốc, nơi bản gốc chắc chắn sẽ trả lời $+$. Khả năng bản sao vượt qua phép kiểm tra là **độ trung thực** (fidelity) của nó. Một bản sao có mũi tên $\vec s$ ngắn hơn hoặc nghiêng đi có độ trung thực

$$ F = \frac{1 + \vec r\cdot\vec s}{2}, $$

theo quy tắc đo của Bài 1.3, vốn cũng đúng với các mũi tên nằm bên trong khối cầu.

<figure class="wg-fig">
<div class="wg" data-widget="clone"><p class="wg-alt">So sánh tương tác các máy sao chép. Một mặt cầu Bloch lớn cho thấy trạng thái đầu vào; hai mặt cầu nhỏ cho thấy hai đầu ra, mỗi đầu ra là một mũi tên bên trong khối cầu của nó, với mũi tên của đầu vào vẽ mờ để so sánh. Các nút chọn cỗ máy: một CNOT lên một qubit trắng, một phép đo theo z rồi chuẩn bị hai qubit ở kết quả đó, hoặc máy sao chép phổ quát tốt nhất có thể. Các thanh trượt đặt đầu vào. Các ô hiển thị độ trung thực của mỗi bản sao so với đầu vào và độ trung thực trung bình của cỗ máy trên mọi đầu vào: hai phần ba cho hai cỗ máy đầu và năm phần sáu cho cỗ máy tốt nhất.</p></div>
<figcaption><b>Tự thử.</b> Với máy sao chép CNOT, bắt đầu từ |0⟩, rồi nghiêng đầu vào xuống xích đạo: các bản sao co lại về tâm. Chuyển sang <i>Đo, rồi chuẩn bị hai</i> và so sánh các con số. Sau đó chuyển sang <i>Tốt nhất có thể</i> và quét đầu vào một vòng: các bản sao vẫn dài hai phần ba dù bạn làm gì.</figcaption>
</figure>

Máy sao chép CNOT biến $\alpha\ket{0} + \beta\ket{1}$ thành $\alpha\ket{00} + \beta\ket{11}$. Mỗi đầu ra đứng riêng giữ nguyên độ cao của mũi tên gốc và mất đi góc xoay quanh $z$, nên mũi tên của nó là $(0, 0, \cos\theta)$ và độ trung thực là $\frac{1 + \cos^2\theta}{2}$: bằng 1 ở hai cực và $\frac12$ trên xích đạo. Lấy trung bình trên mọi đầu vào có thể, giá trị đó là $\frac23$. Đo theo $z$ rồi chuẩn bị hai qubit ở đáp án cho ra đúng những bản sao như vậy, nên máy sao chép CNOT không tốt hơn việc đo.

Máy sao chép phổ quát tốt nhất được Vladimír Bužek và Mark Hillery tìm ra năm 1996. Các bản sao của nó chỉ đúng hướng, với mũi tên co lại còn $\frac23$ độ dài đầy đủ, nên mọi bản sao của mọi đầu vào đều có độ trung thực $\frac{1 + 2/3}{2} = \frac56$. Các công trình về sau chứng minh rằng không cỗ máy nào làm tốt hơn. Khoảng cách giữa $\frac56$ và 1 là định lý được biểu diễn thành một con số.

## Vì sao định lý hữu ích

**Nó bảo vệ mật mã lượng tử.** Trong các sơ đồ phân phối khoá của Phần 7, Alice gửi các qubit được chuẩn bị theo $z$ hoặc theo $x$, và một kẻ nghe lén chặn được chúng sẽ muốn giữ lại một bản sao rồi chuyển bản gốc đi tiếp. Định lý nói rằng cô ta không làm được. Mọi nỗ lực tìm hiểu các trạng thái đều làm xáo trộn chúng, và Alice và Bob có thể phát hiện sự xáo trộn đó. Ý tưởng của Stephen Wiesner về những tờ tiền lượng tử không thể làm giả, viết khoảng năm 1970 và công bố năm 1983, dựa trên cùng sự thật này.

**Nó định hình việc sửa lỗi.** Máy tính cổ điển bảo vệ một bit bằng cách chép nó ba lần rồi lấy biểu quyết. Một qubit không thể sao chép, nên các mã lượng tử làm một việc tinh tế hơn. Mã ba qubit của Phần 4 biến $\alpha\ket{0} + \beta\ket{1}$ thành $\alpha\ket{000} + \beta\ket{111}$, tức đầu ra rối của máy sao chép CNOT thêm một qubit nữa. Nó không phải ba bản sao, và khả năng bảo vệ của nó đến từ việc kiểm tra tính chẵn lẻ của từng cặp qubit mà không bao giờ đọc ra $\alpha$ hay $\beta$.

**Nó buộc phép dịch chuyển lượng tử phải phá huỷ bản gốc.** Bài 1.8 chuyển một trạng thái chưa biết từ Alice sang Bob. Khi quá trình kết thúc, qubit của Alice đã bị đo và không còn giữ trạng thái đó. Nếu cả hai cùng giữ nó, đó sẽ là một bản sao.

::: pitfall "Thông tin lượng tử không bao giờ sao chép được"
Các trạng thái cơ sở sao chép được, và bất kỳ tập trạng thái vuông góc nào cũng vậy. Các trạng thái đã biết có thể được chuẩn bị bao nhiêu lần tuỳ thích. Định lý cấm một cỗ máy duy nhất sao chép mọi trạng thái chưa biết.
:::

::: pitfall "Máy sao chép CNOT thất bại chỉ vì cổng thật có nhiễu"
Một CNOT hoàn hảo cho ra $\alpha\ket{00} + \beta\ket{11}$, một cặp rối, theo tính tuyến tính. Không cải tiến phần cứng nào thay đổi được điều đó.
:::

::: pitfall "Dịch chuyển lượng tử là cách lách định lý"
Dịch chuyển lượng tử di chuyển một trạng thái. Bản gốc bị tiêu thụ bởi một phép đo trước khi trạng thái xuất hiện ở đầu kia, nên không lúc nào tồn tại hai bản sao.
:::

::: lab Ý tưởng này xuất hiện ở đâu
Mọi hệ thống phân phối khoá lượng tử trên thị trường đều dựa vào định lý này cho lập luận an toàn của mình: kẻ nghe lén không thể giữ bản sao của các qubit cô ta chặn được, nên việc nghe lén để lại dấu vết trong tỉ lệ lỗi mà Alice và Bob đo.

Trong máy tính lượng tử, định lý thay đổi cách viết chương trình. Một chương trình cổ điển chép biến tự do; một chương trình lượng tử không thể chép một trạng thái trung gian để xem xét, để dùng lại, hay để giữ một bản dự phòng. Gỡ lỗi khó hơn cũng vì lý do đó: in ra giá trị của một qubit nghĩa là đo nó, và phép đo phá huỷ chính thứ đang được gỡ lỗi. Sửa lỗi, Phần 4, là câu trả lời dài cho câu hỏi làm sao bảo vệ thông tin không thể sao lưu.
:::

## Tóm tắt

- Không cỗ máy nào có thể nhận một trạng thái chưa biết $\ket{\psi}$ và một qubit trắng rồi cho ra $\ket{\psi}\ket{\psi}$ với mọi $\ket{\psi}$.
- Chứng minh từ tích trong: sao chép đòi hỏi $\abs{\langle\phi|\psi\rangle} \le \abs{\langle\phi|\psi\rangle}^2$, nên các trạng thái phải vuông góc hoặc trùng nhau. Chứng minh từ tính tuyến tính: một máy sao chép $\ket{0}$ và $\ket{1}$ biến $\ket{+}$ thành một trạng thái Bell.
- Một máy sao chép hoàn hảo sẽ cho phép một đầu của cặp Bell gửi tín hiệu tới đầu kia nhanh hơn ánh sáng, đúng như đề xuất FLASH của Herbert giả định.
- Các trạng thái cơ sở và trạng thái đã biết sao chép được. Máy sao chép CNOT và cách đo rồi chuẩn bị cho bản sao có độ trung thực trung bình $\frac23$; máy sao chép phổ quát tốt nhất cho $\frac56$.
- Định lý là nền tảng của mật mã lượng tử, buộc việc sửa lỗi phải tránh sao chép, và buộc phép dịch chuyển lượng tử phải tiêu thụ bản gốc.

## Bài tập

::: exercise 1 · Khởi động
Tác động máy sao chép CNOT lên $\ket{+}$ và một qubit trắng $\ket{0}$. Khả năng đầu ra vượt qua một phép kiểm tra $\ket{+}\ket{+}$ là bao nhiêu? Dùng $\abs{\langle ++|\Phi^+\rangle}^2$.

::: solution
Đầu ra là $\ket{\Phi^+} = \frac{1}{\sqrt2}(\ket{00} + \ket{11})$. Với $\ket{++} = \frac12(\ket{00} + \ket{01} + \ket{10} + \ket{11})$, ta có $\langle ++|\Phi^+\rangle = \frac{1}{2\sqrt2}(1 + 1) = \frac{1}{\sqrt2}$, và khả năng là $\frac12$.
:::
:::

::: exercise 2 · Khởi động
Tập nào sau đây có thể được một cỗ máy sao chép hoàn hảo? (a) $\{\ket{0}, \ket{1}\}$; (b) $\{\ket{+i}, \ket{-i}\}$; (c) $\{\ket{0}, \ket{+}\}$; (d) $\{\ket{1}, -\ket{1}\}$.

::: solution
(a) Được, vuông góc. (b) Được, vuông góc. (c) Không: $\abs{\langle 0|+\rangle} = \frac{1}{\sqrt2}$, không phải 0 cũng không phải 1. (d) Được: đây là cùng một trạng thái vật lý, độ chồng lấn có độ lớn 1, và một máy sao chép $\ket{1}$ sao chép được nó.
:::
:::

::: exercise 3 · Cốt lõi
Dựng một mạch sao chép hoàn hảo $\ket{+}$ và $\ket{-}$ lên một qubit trắng $\ket{0}$. Kiểm tra trên cả hai đầu vào.

::: solution
Chuyển cơ sở X thành cơ sở Z, sao chép, rồi chuyển cả hai qubit trở lại: H trên đầu vào, CNOT từ đầu vào sang qubit trắng, rồi H trên cả hai. Với $\ket{+}\ket{0}$: H cho $\ket{0}\ket{0}$, CNOT giữ nguyên $\ket{00}$, và các cổng H cho $\ket{+}\ket{+}$. Với $\ket{-}\ket{0}$: H cho $\ket{1}\ket{0}$, CNOT cho $\ket{11}$, và các cổng H cho $\ket{-}\ket{-}$.
:::
:::

::: exercise 4 · Cốt lõi
Chứng minh rằng mỗi đầu ra của máy sao chép CNOT, với đầu vào $\cos\frac{\theta}{2}\ket{0} + e^{i\varphi}\sin\frac{\theta}{2}\ket{1}$, có mũi tên $(0, 0, \cos\theta)$, và độ trung thực của nó so với đầu vào là $\frac{1 + \cos^2\theta}{2}$.

::: solution
Đầu ra là $\cos\frac{\theta}{2}\ket{00} + e^{i\varphi}\sin\frac{\theta}{2}\ket{11}$. Với qubit nào cũng vậy, $\langle Z\rangle = \cos^2\frac{\theta}{2} - \sin^2\frac{\theta}{2} = \cos\theta$. Đo một trong hai qubit theo $x$ hoặc $y$ cho một đồng xu công bằng, vì giá trị của qubit kia ghi lại mỗi lần chạy đến từ số hạng nào và hai số hạng không thể giao thoa; nên $\langle X\rangle = \langle Y\rangle = 0$. Mũi tên là $(0, 0, \cos\theta)$. Mũi tên đầu vào có thành phần $z$ bằng $\cos\theta$, nên $\vec r\cdot\vec s = \cos^2\theta$ và $F = \frac{1 + \cos^2\theta}{2}$.
:::
:::

::: exercise 5 · Cốt lõi
Lấy trung bình trên các đầu vào phân bố đều trên mặt cầu, $\cos^2\theta$ có trung bình là $\frac13$. Dùng điều này để tìm độ trung thực trung bình của máy sao chép CNOT. Vì sao máy sao chép tốt nhất cho cùng một độ trung thực, $\frac56$, với mọi đầu vào?

::: solution
Trung bình là $\frac{1 + 1/3}{2} = \frac23$. Máy sao chép tốt nhất đối xử với mọi hướng như nhau: nó co mọi mũi tên theo cùng một hệ số $\frac23$ và giữ nguyên hướng, nên $\vec r\cdot\vec s = \frac23$ với mọi đầu vào và $F = \frac{1 + 2/3}{2} = \frac56$ trong mọi trường hợp.
:::
:::

::: exercise 6 · Thử thách
Trong FLASH với một máy sao chép hoàn hảo, Bob tạo $N$ bản sao và đo tất cả theo $z$. Anh kết luận "Alice đã đo theo $z$" nếu cả $N$ kết quả khớp nhau, và "theo $x$" nếu ngược lại. Nếu thực tế Alice đã đo theo $x$, khả năng Bob kết luận sai là bao nhiêu? Cần bao nhiêu bản sao để sai số nhỏ hơn một phần triệu?

::: solution
Nếu Alice đã đo theo $x$, các bản sao của Bob đều là $\ket{+}$ hoặc đều là $\ket{-}$, và mỗi bản sao cho một đồng xu công bằng theo $z$. Cả $N$ kết quả khớp nhau với xác suất $2\cdot 2^{-N} = 2^{1-N}$. Để giá trị này nhỏ hơn $10^{-6}$ cần $N - 1 \ge 20$, tức 21 bản sao. Nếu Alice đã đo theo $z$, Bob không bao giờ sai. Vậy một máy sao chép hoàn hảo sẽ khiến FLASH gần như không có lỗi, và đó là lý do máy sao chép phải là bất khả.
:::
:::

::: exercise 7 · Thử thách
Một máy sao chép có thể được phép thất bại đôi khi, miễn là nó thông báo khi thất bại. Dùng lập luận tích trong để chứng minh rằng ngay cả một cỗ máy như vậy, nếu nó sao chép hoàn hảo cả $\ket{0}$ lẫn $\ket{+}$ mỗi khi thành công, cũng phải thất bại với xác suất dương.

::: solution
Viết cỗ máy dưới dạng $U\ket{\psi}\ket{0}\ket{M} = \sqrt{p}\,\ket{\psi}\ket{\psi}\ket{M_s} + \sqrt{1-p}\,\ket{F_\psi}$, trong đó $\ket{M_s}$ đánh dấu thành công và $\ket{F_\psi}$ là một trạng thái thất bại vuông góc với mọi trạng thái thành công. Lấy tích trong với $\ket{\psi} = \ket{0}$ và $\ket{\phi} = \ket{+}$: các đầu vào cho $\langle +|0\rangle = \frac{1}{\sqrt2}$; các đầu ra cho $p\,\langle +|0\rangle^2 + (1-p)\langle F_+|F_0\rangle$, có độ lớn tối đa $\frac{p}{2} + (1 - p)$. Vậy $\frac{1}{\sqrt2} \le 1 - \frac{p}{2}$, cho $p \le 2 - \sqrt2 \approx 0.59$. Cỗ máy thất bại ít nhất 41% số lần. Những máy sao chép xác suất như vậy có tồn tại, và với hai trạng thái thì cận này đạt được chính xác.
:::
:::
