window.STUDY_PDFS = [
        {
          id: 'pdf-1',
          title: 'Tuyển tập 10 bài cực trị hàm hợp (Tự giải chi tiết)',
          tag: 'Giải tích 12',
          chapter: 'Chương 1',
          date: '20/11/2026',
          size: '2.4 MB',
          mode: 'mock', // 'mock' hoặc 'gdrive'
          driveId: null,
          pages: [
            {
              pageNum: 1,
              header: 'SỔ TAY HỌC TẬP — BỘ BÀI GIẢI CUSTOM (PDF)',
              title: 'CHUYÊN ĐỀ: CỰC TRỊ HÀM HỢP & GHÉP TRỤC',
              body: `
                <p class="text-xs text-slate-500 mb-4 italic">Biên soạn & giải chi tiết bởi tác giả • Lưu trữ đồng bộ từ Google Drive</p>
                <div class="mb-4 p-3 border border-slate-300 rounded bg-slate-50 text-slate-800">
                  <strong>Câu 1.</strong> Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = (x - 1)(x + 2)^2(x - 3)$. Tìm số điểm cực trị của hàm số $g(x) = f(x^2 - 2x)$.
                </div>
                <p class="font-bold text-blue-800 mb-1">Lời giải chi tiết:</p>
                <p class="mb-2">Ta tính đạo hàm của hàm hợp $g(x)$:</p>
                <p class="pl-4 mb-2">$g'(x) = (2x - 2) \\cdot f'(x^2 - 2x)$</p>
                <p class="mb-2">Cho $g'(x) = 0 \\Leftrightarrow \\begin{cases} 2x - 2 = 0 \\\\ f'(x^2 - 2x) = 0 \\end{cases}$</p>
                <p class="mb-2">Lưu ý rằng $x = -2$ là nghiệm bội chẵn của $f'(x)$ nên không làm đổi dấu đạo hàm, ta chỉ xét các nghiệm đơn $u = 1$ và $u = 3$:</p>
                <ul class="list-disc pl-6 space-y-1 mb-3">
                  <li>$2x - 2 = 0 \\Leftrightarrow x = 1$ (nghiệm đơn).</li>
                  <li>$x^2 - 2x = 1 \\Leftrightarrow x = 1 \\pm \\sqrt{2}$ (2 nghiệm đơn).</li>
                  <li>$x^2 - 2x = 3 \\Leftrightarrow x = -1$ hoặc $x = 3$ (2 nghiệm đơn).</li>
                </ul>
                <p><strong>Kết luận:</strong> Tất cả 5 nghiệm trên đều phân biệt và là nghiệm đơn. Vậy hàm số $g(x)$ có <strong>5 điểm cực trị</strong>.</p>
              `
            },
            {
              pageNum: 2,
              header: 'SỔ TAY HỌC TẬP — BỘ BÀI GIẢI CUSTOM (PDF)',
              title: 'BÀI TẬP MỞ RỘNG & MẸO TƯ DUY NHANH',
              body: `
                <div class="mb-4 p-3 border border-slate-300 rounded bg-slate-50 text-slate-800">
                  <strong>Câu 2.</strong> Tìm số điểm cực trị của hàm số $h(x) = f(|x|)$ biết đồ thị $f(x)$ có 2 điểm cực trị dương là $x = 1$ và $x = 4$.
                </div>
                <p class="font-bold text-blue-800 mb-1">Phương pháp đối xứng trục tung:</p>
                <p class="mb-2">Gọi $a$ là số điểm cực trị dương của hàm số $y = f(x)$. Khi lấy đối xứng phần đồ thị bên phải trục $Oy$ sang bên trái, số điểm cực trị của $y = f(|x|)$ luôn được tính nhanh theo công thức:</p>
                <div class="my-3 p-3 text-center font-bold border border-blue-200 bg-blue-50 text-blue-900 rounded">
                  $S = 2a + 1 = 2(2) + 1 = 5$ (điểm cực trị)
                </div>
                <p class="text-sm text-slate-600 mt-4">Ghi chú: Đây là bản xem trước mô phỏng trang PDF A4. Bạn có thể bấm nút <strong>"+ Thử nhúng link Google Drive"</strong> ở cột bên trái để nạp thử một file PDF thật từ Drive của bạn.</p>
              `
            }
          ]
        },
        {
          id: 'pdf-2',
          title: 'Tổng hợp công thức Hình học Oxyz (Bản in 1 trang)',
          tag: 'Hình học 12',
          chapter: 'Chương 2',
          date: '15/11/2026',
          size: '1.1 MB',
          mode: 'mock',
          driveId: null,
          pages: [
            {
              pageNum: 1,
              header: 'SỔ TAY HỌC TẬP — CHEATSHEET OXYZ',
              title: 'TÓM TẮT CÔNG THỨC KHOẢNG CÁCH & GÓC TRONG OXYZ',
              body: `
                <p class="mb-3"><strong>1. Khoảng cách từ điểm $M(x_0; y_0; z_0)$ đến mặt phẳng $(P): Ax + By + Cz + D = 0$:</strong></p>
                <p class="pl-4 mb-4">$d(M, (P)) = \\dfrac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}$</p>
                <p class="mb-3"><strong>2. Khoảng cách từ điểm $M$ đến đường thẳng $d$ đi qua $A$ có VTCP $\\vec{u}$:</strong></p>
                <p class="pl-4 mb-4">$d(M, d) = \\dfrac{|[\\overrightarrow{AM}, \\vec{u}]|}{|\\vec{u}|}$</p>
                <p class="mb-3"><strong>3. Khoảng cách giữa hai đường thẳng chéo nhau $d_1, d_2$:</strong></p>
                <p class="pl-4 mb-4">$d(d_1, d_2) = \\dfrac{|[\\vec{u}_1, \\vec{u}_2] \\cdot \\overrightarrow{M_1M_2}|}{|[\\vec{u}_1, \\vec{u}_2]|}$</p>
                <div class="mt-6 p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
                  <strong>Mẹo ghi nhớ:</strong> Các công thức khoảng cách trong Oxyz đều có mẫu số là độ dài của vectơ pháp tuyến hoặc tích có hướng tương ứng.
                </div>
              `
            }
          ]
      ]
      ];


