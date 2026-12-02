function loadUserPdfs() { try { return JSON.parse(localStorage.getItem('sb_user_pdfs') || '[]'); } catch (_) { return []; } }
function saveUserPdfs(items) { try { localStorage.setItem('sb_user_pdfs', JSON.stringify(items)); } catch (_) {} }
const userPdfs = loadUserPdfs();
const STUDY_DATA = { theory: window.STUDY_THEORY || [], practice: window.STUDY_PRACTICE || [], customPdfs: [...(window.STUDY_PDFS || []), ...userPdfs] };
const initialSettings = window.SBSettings.load();
const state = { activeTab: 'theory', selectedTheoryId: STUDY_DATA.theory.flatMap(c => c.lessons)[0]?.id, selectedPracticeId: STUDY_DATA.practice.flatMap(c => c.lessons.flatMap(l => l.types))[0]?.id, selectedPdfId: STUDY_DATA.customPdfs[0]?.id, customTag: 'all', customChapter: 'all', pdfPage: 1, pdfZoom: 100, fontSize: initialSettings.fontSize, pageWidth: initialSettings.pageWidth, theme: initialSettings.theme, sidebar: initialSettings.sidebar || 'expanded', expandedNodes: {...initialSettings.expandedNodes} };
const normalizeSearch = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const saveSettings = patch => window.SBSettings.save(patch);
function applySettings() { const dark = state.theme === 'dark' || (state.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.classList.toggle('dark', dark); document.documentElement.dataset.fontSize = state.fontSize; document.documentElement.dataset.pageWidth = state.pageWidth; updateThemeControls(); updateThemeIcon(dark); }
function routeFromHash() { const m = location.hash.match(/^#\/(theory|practice|pdf)\/([^/]+)/); if (m) { const id = decodeURIComponent(m[2]); if (m[1] === 'theory') { state.activeTab='theory'; state.selectedTheoryId=findTheoryById(id)?.lesson.id || STUDY_DATA.theory[0]?.lessons[0]?.id; } else if (m[1] === 'practice') { state.activeTab='practice'; state.selectedPracticeId=findPracticeById(id)?.type.id || STUDY_DATA.practice[0]?.lessons[0]?.types[0]?.id; } else { state.activeTab='custom'; state.selectedPdfId=STUDY_DATA.customPdfs.some(p => p.id === id) ? id : STUDY_DATA.customPdfs[0]?.id; } } updateTabButtons(); renderSidebar(); renderMainContent(); }
function setRoute(kind, id) { const hash = `#/${kind}/${encodeURIComponent(id)}`; if (location.hash !== hash) history.pushState({}, '', hash); routeFromHash(); }
window.normalizeSearch = normalizeSearch;
window.addEventListener('hashchange', routeFromHash); window.addEventListener('popstate', routeFromHash);
function renderMath(container) {
      if (typeof renderMathInElement === 'function') {
        try {
          renderMathInElement(container || document.body, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }, { left: '\\ce{', right: '}', display: false }, { left: '$', right: '$', display: false }
            ],
            throwOnError: false
          });
        } catch (err) {
          console.warn('KaTeX render warning:', err);
        }
      }
    }

    /* ---------------------------------------------------------
       CHUYỂN ĐỔI 3 TAB CHÍNH
    ---------------------------------------------------------- */
    function switchTab(tabName) {
      state.activeTab = tabName;
      updateTabButtons();
      renderSidebar();
      renderMainContent();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateTabButtons() {
      const tabs = ['theory', 'practice', 'custom'];
      tabs.forEach(t => {
        const desktopBtn = document.getElementById(`tab-btn-${t}`);
        const mobileBtn = document.getElementById(`m-tab-btn-${t}`);
        const isActive = state.activeTab === t;

        if (desktopBtn) {
          desktopBtn.className = isActive
            ? 'tab-btn px-3.5 py-1.5 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
            : 'tab-btn px-3.5 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
        }
        if (mobileBtn) {
          mobileBtn.className = isActive
            ? 'm-tab-btn flex-1 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold transition bg-brand-600 text-white shadow-xs'
            : 'm-tab-btn flex-1 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700';
        }
      });
    }

    /* ---------------------------------------------------------
       RENDER CỘT TRÁI (MENU PHÂN CẤP ĐỘNG)
    ---------------------------------------------------------- */
    function renderSidebar() {
      const container = document.getElementById('sidebarContent');

      if (state.activeTab === 'theory') {
        let html = `
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Phần 1 • Lý thuyết</span>
            <span class="text-[11px] px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-medium">3 bài</span>
          </div>
        `;

        STUDY_DATA.theory.forEach(ch => {
          const isOpen = state.expandedNodes[ch.chapterId] !== false;
          html += `
            <div class="space-y-1">
              <button aria-expanded="${isOpen}" onclick="toggleTreeNode('${ch.chapterId}')" class="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition">
                <span>${ch.chapterTitle}</span>
                <svg class="w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <div class="${isOpen ? 'block' : 'hidden'} pl-2 space-y-1">
                ${ch.lessons.map(lesson => {
                  const active = lesson.id === state.selectedTheoryId;
                  return `
                    <button onclick="selectTheory('${lesson.id}')" class="w-full text-left px-3 py-2 rounded-xl text-sm transition flex items-start gap-2 ${
                      active
                        ? 'bg-brand-50 dark:bg-brand-600/20 text-brand-700 dark:text-brand-200 font-semibold border border-brand-200/80 dark:border-brand-500/30'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                    }">
                      <span class="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${active ? 'bg-brand-600 dark:bg-brand-400' : 'bg-slate-300 dark:bg-slate-600'}"></span>
                      <span>${lesson.title}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        });
        container.innerHTML = html;
      }

      else if (state.activeTab === 'practice') {
        let html = `
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Phần 2 • Bài tập mẫu</span>
            <span class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-medium">4 dạng bài</span>
          </div>
        `;

        STUDY_DATA.practice.forEach(ch => {
          const chOpen = state.expandedNodes[ch.chapterId] !== false;
          html += `
            <div class="space-y-1">
              <button aria-expanded="${chOpen}" onclick="toggleTreeNode('${ch.chapterId}')" class="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition">
                <span>${ch.chapterTitle}</span>
                <svg class="w-4 h-4 shrink-0 transition-transform ${chOpen ? 'rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <div class="${chOpen ? 'block' : 'hidden'} pl-2.5 space-y-2 border-l border-slate-200 dark:border-slate-800 ml-3">
                ${ch.lessons.map(ls => {
                  const lsOpen = state.expandedNodes[ls.lessonId] !== false;
                  return `
                    <div>
                      <button aria-expanded="${lsOpen}" onclick="toggleTreeNode('${ls.lessonId}')" class="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition">
                        <span>${ls.lessonTitle}</span>
                        <svg class="w-3.5 h-3.5 shrink-0 transition-transform ${lsOpen ? 'rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      <div class="${lsOpen ? 'block' : 'hidden'} mt-1 pl-1.5 space-y-1">
                        ${ls.types.map(tp => {
                          const active = tp.id === state.selectedPracticeId;
                          return `
                            <button onclick="selectPractice('${tp.id}')" class="w-full text-left px-2.5 py-2 rounded-xl text-[13px] leading-snug transition ${
                              active
                                ? 'bg-emerald-50 dark:bg-emerald-600/20 text-emerald-800 dark:text-emerald-200 font-semibold border border-emerald-200 dark:border-emerald-500/30'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                            }">
                              ${tp.title}
                            </button>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        });
        container.innerHTML = html;
      }

      else if (state.activeTab === 'custom') {
        const tags = [...new Set(STUDY_DATA.customPdfs.map(pdf => pdf.tag).filter(Boolean))];
        const chapters = [...new Set(STUDY_DATA.customPdfs.map(pdf => pdf.chapter).filter(Boolean))];
        const filteredPdfs = STUDY_DATA.customPdfs.filter(pdf =>
          (state.customTag === 'all' || pdf.tag === state.customTag) &&
          (state.customChapter === 'all' || pdf.chapter === state.customChapter)
        );
        let html = `
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Phần 3 • Custom (PDF)</span>
            <span class="text-[11px] px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-medium">${filteredPdfs.length}/${STUDY_DATA.customPdfs.length} tài liệu</span>
          </div>
          <button onclick="openDriveModal()" class="w-full py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition flex items-center justify-center gap-2">
            <svg class="w-4 h-4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
            <span>Thử nhúng link Google Drive</span>
          </button>
          <div class="grid grid-cols-1 gap-2 pt-1">
            <label class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Lọc theo tag
              <select onchange="setCustomFilter('tag', this.value)" class="mt-1 w-full px-2.5 py-2 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <option value="all">Tất cả tag</option>${tags.map(tag => `<option value="${tag}" ${state.customTag === tag ? 'selected' : ''}>${tag}</option>`).join('')}
              </select>
            </label>
            <label class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Lọc theo chương
              <select onchange="setCustomFilter('chapter', this.value)" class="mt-1 w-full px-2.5 py-2 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <option value="all">Tất cả chương</option>${chapters.map(chapter => `<option value="${chapter}" ${state.customChapter === chapter ? 'selected' : ''}>${chapter}</option>`).join('')}
              </select>
            </label>
          </div>
          <div class="space-y-2 pt-1">
            ${filteredPdfs.map(pdf => {
              const active = pdf.id === state.selectedPdfId;
              return `<button onclick="selectPdf('${pdf.id}')" class="w-full text-left p-3 rounded-xl border transition ${active ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700/70 shadow-xs' : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}">
                <div class="flex items-center justify-between gap-2 mb-1"><span class="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">${pdf.mode === 'gdrive' ? 'Google Drive' : pdf.tag}</span><span class="text-[11px] text-slate-400">${pdf.size}</span></div>
                <div class="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">${pdf.title}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center justify-between"><span>${pdf.chapter}</span><span>${pdf.date}</span></div>
              </button>`;
            }).join('') || '<div class="p-3 text-xs text-slate-500 text-center">Không có tài liệu phù hợp.</div>'}
          </div>`;
        container.innerHTML = html;
      }
    }

    /* ---------------------------------------------------------
       RENDER CỘT GIỮA (NỘI DUNG CHÍNH) + CỘT PHẢI (MỤC LỤC TOC)
    ---------------------------------------------------------- */
    function renderMainContent() {
      const main = document.getElementById('mainContent');
      const toc = document.getElementById('tocList');

      if (state.activeTab === 'theory') {
        const found = findTheoryById(state.selectedTheoryId);
        if (!found) return;
        const { chapter, lesson } = found;

        // Render nội dung bài lý thuyết
        main.innerHTML = `
          <article class="space-y-6">
            <!-- Breadcrumb -->
            <div class="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>1. Lý thuyết</span>
              <span>›</span>
              <span>${chapter.chapterTitle}</span>
              <span>›</span>
              <span>${lesson.title}</span>
            </div>

            <!-- Tiêu đề -->
            <header class="pb-5 border-b border-slate-200 dark:border-slate-800">
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-serif">${lesson.title}</h1>
              <div class="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-500 dark:text-slate-400">
                <span class="px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-semibold">Lý thuyết trọng tâm</span>
                <span>${lesson.updatedAt}</span>
                <span>•</span>
                <span>${lesson.readTime}</span>
              </div>
            </header>

            <!-- Hộp tóm tắt kiến thức trọng tâm -->
            <div id="sec-tom-tat" class="p-5 rounded-2xl bg-gradient-to-br from-brand-50 to-indigo-50/60 dark:from-brand-950/40 dark:to-slate-900 border border-brand-200/80 dark:border-brand-800/60">
              <div class="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300 mb-1.5 flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Tóm tắt cốt lõi
              </div>
              <p class="text-slate-700 dark:text-slate-200">${lesson.summary}</p>
            </div>

            <!-- Các đề mục nội dung -->
            <div class="space-y-8">
              ${lesson.sections.map(sec => `
                <section id="${sec.id}" class="scroll-mt-24">
                  <h2 class="text-xl font-bold text-slate-900 dark:text-white pb-2 mb-3 border-b border-slate-200/70 dark:border-slate-800">${sec.heading}</h2>
                  <div class="text-slate-700 dark:text-slate-300">${sec.html}</div>
                </section>
              `).join('')}
            </div>

            ${(() => { const lessons = STUDY_DATA.theory.flatMap(ch => ch.lessons); const index = lessons.findIndex(item => item.id === lesson.id); const previous = lessons[index - 1]; const next = lessons[index + 1]; return `
            <!-- Gợi ý chuyển sang bài tập mẫu -->
            <div class="mt-8 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div class="text-sm font-bold text-slate-900 dark:text-white">Đã nắm vững lý thuyết bài này?</div>
                <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Chuyển sang mục Bài tập mẫu để xem các dạng thường gặp và lời giải chi tiết.</div>
              </div>
              <button onclick="switchTab('practice')" class="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">
                Luyện bài tập mẫu →
              </button>
            </div>
            <nav class="flex items-center justify-between gap-3" aria-label="Điều hướng bài lý thuyết">
              <button type="button" aria-label="Bài trước" ${previous ? `onclick="selectTheory('${previous.id}')"` : 'disabled'} class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-40 disabled:cursor-not-allowed">← Bài trước</button>
              <button type="button" aria-label="Bài sau" ${next ? `onclick="selectTheory('${next.id}')"` : 'disabled'} class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-40 disabled:cursor-not-allowed">Bài sau →</button>
            </nav>
            `; })()}
          </article>
        `;

        // Render Mục lục cột phải
        toc.innerHTML = `
          <a href="#sec-tom-tat" class="block py-1 text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition">Tóm tắt cốt lõi</a>
          ${lesson.sections.map(sec => `
            <a href="#${sec.id}" class="block py-1 text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition">${sec.heading}</a>
          `).join('')}
        `;
      }

      else if (state.activeTab === 'practice') {
        const found = findPracticeById(state.selectedPracticeId);
        if (!found) return;
        const { chapter, lesson, type } = found;

        main.innerHTML = `
          <article class="space-y-6">
            <!-- Breadcrumb 3 cấp -->
            <div class="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>2. Bài tập mẫu</span>
              <span>/</span>
              <span>${chapter.chapterTitle}</span>
              <span>/</span>
              <span>${lesson.lessonTitle}</span>
            </div>

            <header class="pb-5 border-b border-slate-200 dark:border-slate-800">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 mb-2.5">
                Mức độ: ${type.difficulty}
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-serif">${type.title}</h1>
            </header>

            <!-- Phương pháp nhận diện & Cách giải -->
            <section id="sec-phuong-phap" class="scroll-mt-24 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-800/60 shadow-xs">
              <h2 class="text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-3 flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Phương pháp nhận diện & Cách giải
              </h2>
              <div class="text-slate-700 dark:text-slate-300 text-[0.95em]">${type.method}</div>
            </section>

            <!-- Danh sách ví dụ mẫu -->
            <div class="space-y-5">
              ${type.examples.map((ex, idx) => `
                <section id="ex-block-${idx}" class="scroll-mt-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                  <div class="p-5">
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <span class="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">${ex.label}</span>
                    </div>
                    <p class="font-medium text-slate-900 dark:text-white">${ex.problem}</p>

                    <div class="mt-4">
                      <button
                        type="button"
                        aria-expanded="false" aria-controls="sol-${ex.id}" onclick="toggleSolution('sol-${ex.id}', this)"
                        class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/60 dark:hover:bg-brand-900/60 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-700/60 transition"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>Hiện lời giải chi tiết</span>
                      </button>
                    </div>
                  </div>

                  <!-- Phần lời giải ẩn/hiện -->
                  <div id="sol-${ex.id}" class="hidden border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/40 p-5 text-slate-700 dark:text-slate-200 space-y-2">
                    <div class="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-2">Lời giải chi tiết</div>
                    ${ex.solution}
                  </div>
                </section>
              `).join('')}
            </div>
            ${(() => { const types = STUDY_DATA.practice.flatMap(ch => ch.lessons.flatMap(ls => ls.types)); const index = types.findIndex(item => item.id === type.id); const previous = types[index - 1]; const next = types[index + 1]; return `
            <nav class="flex items-center justify-between gap-3" aria-label="Điều hướng bài tập mẫu">
              <button type="button" aria-label="Bài trước" ${previous ? `onclick="selectPractice('${previous.id}')"` : 'disabled'} class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-40 disabled:cursor-not-allowed">← Bài trước</button>
              <button type="button" aria-label="Bài sau" ${next ? `onclick="selectPractice('${next.id}')"` : 'disabled'} class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-40 disabled:cursor-not-allowed">Bài sau →</button>
            </nav>
            `; })()}
          </article>
        `;

        toc.innerHTML = `
          <a href="#sec-phuong-phap" class="block py-1 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition">Phương pháp giải</a>
          ${type.examples.map((ex, idx) => `
            <a href="#ex-block-${idx}" class="block py-1 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition">${ex.label}</a>
          `).join('')}
        `;
      }

      else if (state.activeTab === 'custom') {
        const pdf = STUDY_DATA.customPdfs.find(p => p.id === state.selectedPdfId) || STUDY_DATA.customPdfs[0];
        if (!pdf) return;

        // Thanh công cụ trên cùng của trình đọc PDF
        let viewerBody = '';
         const driveDownloadUrl = pdf.mode === 'gdrive' && pdf.driveId ? 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(pdf.driveId) : null;
        if (pdf.mode === 'gdrive' && pdf.driveId) {
          const previewUrl = `https://drive.google.com/file/d/${encodeURIComponent(pdf.driveId)}/preview`;
          viewerBody = `
            <div class="bg-slate-900 rounded-b-2xl overflow-hidden border-t border-slate-200 dark:border-slate-800">
              <p id="driveLoadHint" class="hidden px-4 py-3 text-xs text-amber-200 bg-amber-950/60" role="status">Khung Google Drive đang tải lâu. Hãy kiểm tra quyền chia sẻ hoặc mở tài liệu ở tab mới.</p>
               <iframe id="drivePdfFrame" src="${previewUrl}"
                class="w-full h-[72vh] min-h-[520px] border-0"
                allow="autoplay"
                title="${pdf.title}"
              ></iframe>
            </div>
          `;
        } else {
          // Trình xem PDF mô phỏng chân thực như giấy A4
          const totalPages = pdf.pages.length;
          if (state.pdfPage > totalPages) state.pdfPage = 1;
          const currentPage = pdf.pages[state.pdfPage - 1];

          viewerBody = `
            <!-- Thanh điều khiển trang & phóng to/thu nhỏ -->
            <div class="px-4 py-2.5 bg-slate-100 dark:bg-slate-800/90 border-y border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-1.5">
                <button onclick="changePdfPage(-1)" aria-label="Trang PDF trước" ${state.pdfPage <= 1 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 disabled:opacity-40 hover:bg-slate-50 transition font-medium">← Trang trước</button>
                <span class="px-2.5 font-semibold text-slate-700 dark:text-slate-200">Trang ${state.pdfPage} / ${totalPages}</span>
                <button onclick="changePdfPage(1)" aria-label="Trang PDF sau" ${state.pdfPage >= totalPages ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 disabled:opacity-40 hover:bg-slate-50 transition font-medium">Trang sau →</button>
              </div>
              <div class="flex items-center gap-1.5">
                <button onclick="changePdfZoom(-10)" aria-label="Thu nhỏ PDF" class="w-7 h-7 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-bold hover:bg-slate-50 transition">−</button>
                <span class="w-12 text-center font-semibold text-slate-700 dark:text-slate-200">${state.pdfZoom}%</span>
                <button onclick="changePdfZoom(10)" aria-label="Phóng to PDF" class="w-7 h-7 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-bold hover:bg-slate-50 transition">+</button>
              </div>
            </div>

            <!-- Khung giấy A4 mô phỏng -->
            <div class="bg-slate-200/80 dark:bg-slate-950/90 p-4 sm:p-8 overflow-x-auto rounded-b-2xl">
              <div
                style="transform: scale(${state.pdfZoom / 100}); transform-origin: top center;"
                class="a4-paper bg-white text-slate-900 max-w-[680px] min-h-[640px] mx-auto p-7 sm:p-11 rounded-sm transition-transform duration-200 flex flex-col justify-between"
              >
                <div>
                  <div class="flex items-center justify-between text-[10px] font-bold tracking-widest text-slate-400 border-b border-slate-200 pb-2 mb-6">
                    <span>${currentPage.header}</span>
                    <span>PDF DEMO</span>
                  </div>
                  <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 mb-4 text-center">${currentPage.title}</h2>
                  <div class="text-sm sm:text-[15px] leading-relaxed text-slate-800">${currentPage.body}</div>
                </div>
                <div class="pt-6 mt-8 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Sổ Tay Học Tập — Tài liệu lưu trữ trên Google Drive</span>
                  <span>Trang ${currentPage.pageNum} / ${totalPages}</span>
                </div>
              </div>
            </div>
          `;
        }

        const driveDirectUrl = pdf.mode === 'gdrive' && pdf.driveId
          ? `https://drive.google.com/file/d/${encodeURIComponent(pdf.driveId)}/view`
          : null;

        main.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>3. Custom (PDF)</span>
              <span>/</span>
              <span>${pdf.chapter}</span>
            </div>

            <!-- Khung trình đọc PDF -->
            <div id="pdfViewerCard" class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <!-- Toolbar tài liệu -->
              <div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <span class="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">PDF</span>
                    <span class="text-xs text-slate-500 dark:text-slate-400">${pdf.date} • ${pdf.size}</span>
                  </div>
                  <h1 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">${pdf.title}</h1>
                </div>

                <div class="flex flex-wrap items-center gap-2 shrink-0">
                  ${driveDirectUrl ? `
                    <a href="${driveDirectUrl}" target="_blank" rel="noopener noreferrer" aria-label="Mở tài liệu ở tab mới" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition">
                      Mở trong Drive ↗
                    </a>
                     <a href="${driveDownloadUrl}" aria-label="Tải PDF về máy">Tải về</a>
                  ` : `
                    <button onclick="showToast('Đang tải bản mô phỏng PDF (${pdf.size})...')" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition">
                      Tải về PDF
                    </button>
                  `}
                  <button onclick="togglePdfFullscreen()" aria-label="Mở PDF toàn màn hình" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white transition">
                    Toàn màn hình
                  </button>
                </div>
              </div>

              ${viewerBody}
            </div>
          </div>
        `;

        toc.innerHTML = `
          <div class="text-xs text-slate-500 dark:text-slate-400 space-y-2 leading-relaxed">
            <p><strong>Nguồn lưu trữ:</strong> ${pdf.mode === 'gdrive' ? 'Google Drive trực tiếp (/preview)' : 'Bản xem trước mô phỏng A4'}</p>
            <p>Bạn có thể bấm nút <strong>"Thử nhúng link Google Drive"</strong> ở cột trái để kiểm tra khả năng đọc file PDF thật từ kho 15TB của mình.</p>
          </div>
        `;
      }

      // Gọi KaTeX render lại công thức toán học sau khi cập nhật DOM
      setupTocObserver();
       setupDriveFrameStatus();
       renderMath(main);
    }

    /* ---------------------------------------------------------
       CÁC HÀM TƯƠNG TÁC MENU, LỜI GIẢI & PDF
    ---------------------------------------------------------- */
    function setupTocObserver() { const links = [...document.querySelectorAll('#tocList a[href^="#"]')]; links.forEach(link => link.addEventListener('click', event => { const target = document.getElementById(link.getAttribute('href').slice(1)); if (!target) return; event.preventDefault(); target.scrollIntoView({behavior: 'smooth', block: 'start'}); history.replaceState(null, '', link.getAttribute('href')); })); if (!window.IntersectionObserver) return; const byId = new Map(links.map(link => [link.getAttribute('href').slice(1), link])); const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { links.forEach(link => link.removeAttribute('aria-current')); byId.get(entry.target.id)?.setAttribute('aria-current', 'location'); } }), {rootMargin: '-20% 0px -65% 0px'}); document.querySelectorAll('#mainContent section[id]').forEach(section => observer.observe(section)); }

     function setupDriveFrameStatus() { const frame = document.getElementById('drivePdfFrame'); const hint = document.getElementById('driveLoadHint'); if (!frame || !hint) return; const timer = setTimeout(() => hint.classList.remove('hidden'), 8000); frame.addEventListener('load', () => { clearTimeout(timer); hint.classList.add('hidden'); }, {once: true}); }

function toggleTreeNode(nodeId) {
      state.expandedNodes[nodeId] = state.expandedNodes[nodeId] === false ? true : false;
      saveSettings({expandedNodes: {...state.expandedNodes}});
      renderSidebar();
    }

    function selectTheory(id) {
      state.selectedTheoryId = id;
      setRoute('theory', id);
      renderSidebar();
      renderMainContent();
      closeMobileSidebar();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function selectPractice(id) {
      state.selectedPracticeId = id;
      setRoute('practice', id);
      renderSidebar();
      renderMainContent();
      closeMobileSidebar();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function setCustomFilter(kind, value) { state[kind === 'tag' ? 'customTag' : 'customChapter'] = value; renderSidebar(); }

    function selectPdf(id) {
      state.selectedPdfId = id;
      setRoute('pdf', id);
      state.pdfPage = 1;
      state.pdfZoom = 100;
      renderSidebar();
      renderMainContent();
      closeMobileSidebar();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function toggleSolution(solId, btn) {
      const el = document.getElementById(solId);
      if (!el) return;
      const isHidden = el.classList.contains('hidden');
      el.classList.toggle('hidden');
      const label = btn.querySelector('span');
      if (label) {
        label.textContent = isHidden ? 'Ẩn lời giải chi tiết' : 'Hiện lời giải chi tiết';
      }
       btn.setAttribute('aria-expanded', String(isHidden));
      if (isHidden) {
        renderMath(el);
      }
    }

    function changePdfPage(delta) {
      const pdf = STUDY_DATA.customPdfs.find(p => p.id === state.selectedPdfId);
      if (!pdf || !pdf.pages) return;
      const next = state.pdfPage + delta;
      if (next >= 1 && next <= pdf.pages.length) {
        state.pdfPage = next;
        renderMainContent();
      }
    }

    function changePdfZoom(delta) {
      const next = state.pdfZoom + delta;
      if (next >= 70 && next <= 130) {
        state.pdfZoom = next;
        renderMainContent();
      }
    }

    function togglePdfFullscreen() {
      const card = document.getElementById('pdfViewerCard');
      if (!card) return;
      if (!document.fullscreenElement) {
        card.requestFullscreen?.().catch(() => showToast('Trình duyệt không hỗ trợ phóng toàn màn hình tại đây.'));
      } else {
        document.exitFullscreen?.();
      }
    }

    /* ---------------------------------------------------------
       NHÚNG LINK GOOGLE DRIVE THẬT (TRÍCH XUẤT FILE_ID)
    ---------------------------------------------------------- */
    function openDriveModal() {
      const modal = document.getElementById('driveModal');
      document.getElementById('driveErrorMsg').classList.add('hidden');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeDriveModal() {
      const modal = document.getElementById('driveModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function extractGoogleDriveId(url) {
      if (!url) return null;
      // Hỗ trợ các dạng link phổ biến: /file/d/ID/view, ?id=ID, hoặc dán trực tiếp ID
      const patterns = [
        /\/file\/d\/([a-zA-Z0-9_-]{15,})/,
        /[?&]id=([a-zA-Z0-9_-]{15,})/,
        /^([a-zA-Z0-9_-]{20,})$/
      ];
      for (const regex of patterns) {
        const match = url.trim().match(regex);
        if (match && match[1]) return match[1];
      }
      return null;
    }

function deleteUserPdf(id) {
  const index = STUDY_DATA.customPdfs.findIndex(pdf => pdf.id === id && pdf.id.startsWith('pdf-gdrive-'));
  if (index < 0) return;
  STUDY_DATA.customPdfs.splice(index, 1);
  saveUserPdfs(STUDY_DATA.customPdfs.filter(pdf => pdf.id.startsWith('pdf-gdrive-')));
  state.selectedPdfId = STUDY_DATA.customPdfs[0]?.id;
  renderSidebar(); renderMainContent();
}
    function submitDriveLink() {
      const titleInput = document.getElementById('driveTitleInput').value.trim();
      const urlInput = document.getElementById('driveUrlInput').value.trim();
      const errBox = document.getElementById('driveErrorMsg');

      const fileId = extractGoogleDriveId(urlInput);
      if (!fileId) {
        errBox.textContent = 'Không nhận diện được FILE_ID từ đường link. Hãy dán đúng link chia sẻ dạng: https://drive.google.com/file/d/.../view';
        errBox.classList.remove('hidden');
        return;
      }

      const newPdf = {
        id: 'pdf-gdrive-' + Date.now(),
        title: titleInput || 'Tài liệu PDF từ Google Drive',
        tag: 'Google Drive',
        chapter: 'Tài liệu nhúng',
        date: 'Vừa thêm',
        size: 'Cloud PDF',
        mode: 'gdrive',
        driveId: fileId
      };

      STUDY_DATA.customPdfs.unshift(newPdf);
      saveUserPdfs(STUDY_DATA.customPdfs.filter(pdf => pdf.id.startsWith('pdf-gdrive-')));
      state.selectedPdfId = newPdf.id;
      closeDriveModal();
      document.getElementById('driveTitleInput').value = '';
      document.getElementById('driveUrlInput').value = '';

      if (state.activeTab !== 'custom') {
        switchTab('custom');
      } else {
        renderSidebar();
        renderMainContent();
      }
      showToast('Đã nhúng thành công file PDF từ Google Drive!');
    }

    /* ---------------------------------------------------------
       TÌM KIẾM NHANH TOÀN TRANG (LÝ THUYẾT, BÀI TẬP, PDF)
    ---------------------------------------------------------- */
    function initSearch() {
      const input = document.getElementById('searchInput');
      const dropdown = document.getElementById('searchResults');

      input.addEventListener('input', () => {
        const q = normalizeSearch(input.value.trim());
        if (!q) {
          dropdown.classList.add('hidden');
          return;
        }

        const results = [];

        STUDY_DATA.theory.forEach(ch => {
          ch.lessons.forEach(ls => {
            if (normalizeSearch(ls.title).includes(q) || normalizeSearch(ch.chapterTitle).includes(q) || normalizeSearch(ls.summary).includes(q)) {
              results.push({ type: 'Lý thuyết', badgeClass: 'bg-brand-100 text-brand-700', title: ls.title, sub: ch.chapterTitle, action: () => { state.activeTab = 'theory'; selectTheory(ls.id); updateTabButtons(); } });
            }
          });
        });

        STUDY_DATA.practice.forEach(ch => {
          ch.lessons.forEach(ls => {
            ls.types.forEach(tp => {
              if (normalizeSearch(tp.title).includes(q) || normalizeSearch(ls.lessonTitle).includes(q) || normalizeSearch(tp.method).includes(q)) {
                results.push({ type: 'Bài tập mẫu', badgeClass: 'bg-emerald-100 text-emerald-700', title: tp.title, sub: `${ch.chapterTitle} • ${ls.lessonTitle}`, action: () => { state.activeTab = 'practice'; selectPractice(tp.id); updateTabButtons(); } });
              }
            });
          });
        });

        STUDY_DATA.customPdfs.forEach(pdf => {
          if (normalizeSearch(pdf.title).includes(q) || normalizeSearch(pdf.tag).includes(q) || normalizeSearch(pdf.chapter).includes(q)) {
            results.push({ type: 'Custom PDF', badgeClass: 'bg-rose-100 text-rose-700', title: pdf.title, sub: `${pdf.tag} • ${pdf.chapter}`, action: () => { state.activeTab = 'custom'; selectPdf(pdf.id); updateTabButtons(); } });
          }
        });

        dropdown.replaceChildren();
        if (results.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'p-4 text-xs text-slate-500 text-center';
          empty.textContent = `Không tìm thấy nội dung phù hợp với "${input.value}".`;
          dropdown.append(empty);
        } else {
          results.forEach((result, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 border-b last:border-b-0 border-slate-100 dark:border-slate-800 transition';
            const meta = document.createElement('div');
            meta.className = 'flex items-center gap-2 mb-0.5';
            const badge = document.createElement('span');
            badge.className = `text-[10px] font-bold px-1.5 py-0.5 rounded ${result.badgeClass}`;
            badge.textContent = result.type;
            const sub = document.createElement('span');
            sub.className = 'text-[11px] text-slate-400 truncate';
            sub.textContent = result.sub;
            meta.append(badge, sub);
            const title = document.createElement('div');
            title.className = 'text-xs font-semibold text-slate-800 dark:text-slate-100';
            title.textContent = result.title;
            button.append(meta, title);
            button.addEventListener('click', () => { result.action(); dropdown.classList.add('hidden'); input.value = ''; });
            dropdown.append(button);
          });
        }
        dropdown.classList.remove('hidden');
      });

      document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !dropdown.contains(e.target)) {
          dropdown.classList.add('hidden');
        }
      });
    }

    /* ---------------------------------------------------------
       TÙY CHỈNH GIAO DIỆN (CỠ CHỮ, CHIỀU RỘNG, SÁNG/TỐI)
    ---------------------------------------------------------- */
    function setFontSize(size) {
      state.fontSize = size; saveSettings({fontSize: size});
      const main = document.getElementById('mainContent');
      main.classList.remove('font-size-small', 'font-size-default', 'font-size-large');
      main.classList.add(`font-size-${size}`);
      document.querySelectorAll('input[name="fontSize"]').forEach(r => r.checked = (r.value === size));
    }

    function cycleFontSize() {
      const order = ['small', 'default', 'large'];
      const next = order[(order.indexOf(state.fontSize) + 1) % order.length];
      setFontSize(next);
      const names = { small: 'Nhỏ', default: 'Mặc định', large: 'Lớn' };
      showToast(`Cỡ chữ: ${names[next]}`);
    }

    function setPageWidth(width) {
      state.pageWidth = width; saveSettings({pageWidth: width});
      const layout = document.getElementById('layoutContainer');
      const main = document.getElementById('mainContent');
      if (width === 'wide') {
        layout.classList.remove('max-w-[1440px]');
        layout.classList.add('max-w-full');
        main.classList.remove('max-w-3xl');
        main.classList.add('max-w-5xl');
      } else {
        layout.classList.remove('max-w-full');
        layout.classList.add('max-w-[1440px]');
        main.classList.remove('max-w-5xl');
        main.classList.add('max-w-3xl');
      }
      document.querySelectorAll('input[name="pageWidth"]').forEach(r => r.checked = (r.value === width));
    }

    function updateThemeControls() { document.querySelectorAll('input[name="colorMode"]').forEach(r => r.checked = r.value === state.theme); }

function updateThemeIcon(dark) { const sun = document.getElementById('sunIcon'); const moon = document.getElementById('moonIcon'); if (!sun || !moon) return; sun.classList.toggle('hidden', !dark); moon.classList.toggle('hidden', dark); }

function setTheme(mode) {
      state.theme = mode; saveSettings({theme: mode});
      const root = document.documentElement;
      const sun = document.getElementById('sunIcon');
      const moon = document.getElementById('moonIcon');

      if (mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)) {
        root.classList.add('dark');
        sun.classList.remove('hidden');
        moon.classList.add('hidden');
      } else {
        root.classList.remove('dark');
        sun.classList.add('hidden');
        moon.classList.remove('hidden');
      }
      document.querySelectorAll('input[name="colorMode"]').forEach(r => r.checked = (r.value === mode));
    }

    function toggleTheme() {
      setTheme(state.theme === 'dark' ? 'light' : 'dark');
    }

    function toggleSection(elId, btn) {
      const el = document.getElementById(elId);
      if (!el) return;
      const hidden = el.classList.toggle('hidden');
      btn.textContent = hidden ? 'hiện' : 'ẩn';
    }

    /* ---------------------------------------------------------
       SIDEBAR MOBILE & TIỆN ÍCH PHỤ TRỢ
    ---------------------------------------------------------- */
    function toggleSidebarCollapsed() { state.sidebar = state.sidebar === 'collapsed' ? 'expanded' : 'collapsed'; saveSettings({sidebar: state.sidebar}); document.getElementById('leftSidebar').classList.toggle('sidebar-collapsed', state.sidebar === 'collapsed'); }
    function openMobileSidebar() {
      document.getElementById('leftSidebar').classList.remove('-translate-x-full');
      document.getElementById('mobileOverlay').classList.remove('hidden');
    }

    function closeMobileSidebar() {
      document.getElementById('leftSidebar').classList.add('-translate-x-full');
      document.getElementById('mobileOverlay').classList.add('hidden');
    }

    let toastTimer;
    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.remove('hidden');
      t.classList.add('flex');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        t.classList.add('hidden');
        t.classList.remove('flex');
      }, 2600);
    }

    function findTheoryById(id) {
      for (const ch of STUDY_DATA.theory) {
        const ls = ch.lessons.find(l => l.id === id);
        if (ls) return { chapter: ch, lesson: ls };
      }
      return null;
    }

    function findPracticeById(id) {
      for (const ch of STUDY_DATA.practice) {
        for (const ls of ch.lessons) {
          const tp = ls.types.find(t => t.id === id);
          if (tp) return { chapter: ch, lesson: ls, type: tp };
        }
      }
      return null;
    }

    /* ---------------------------------------------------------
       KHỞI TẠO KHI TẢI TRANG
    ---------------------------------------------------------- */
    const systemThemeQuery = matchMedia('(prefers-color-scheme: dark)');
    (systemThemeQuery.addEventListener ? systemThemeQuery.addEventListener.bind(systemThemeQuery) : systemThemeQuery.addListener.bind(systemThemeQuery))('change', () => { if (state.theme === 'system') applySettings(); });

    window.addEventListener('DOMContentLoaded', () => {
      applySettings();
      routeFromHash();
      applySettings();
      routeFromHash();
      document.getElementById('mobileMenuBtn').addEventListener('click', openMobileSidebar);
      initSearch();
      updateTabButtons();
      renderSidebar();
      renderMainContent();
    });

    // Đảm bảo KaTeX render lại sau khi script defer tải xong hoàn toàn
    window.addEventListener('load', () => {
      renderMath(document.getElementById('mainContent'));
    });








