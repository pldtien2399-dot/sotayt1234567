# StudyHub Study Blog

Static Vietnamese study workspace built with vanilla HTML, CSS, and JavaScript. `legacy/demo.html` remains the untouched source reference.

## Run

```powershell
cd "C:\Users\Admin\Documents\New folder\study-blog"
python -m http.server 8080
```

Open `http://localhost:8080/`.

## Architecture

- `index.html`: semantic shell, Tailwind configuration, CDN links, and render targets only. No inline data, application logic, or CSS.
- `css/style.css`: former inline CSS plus responsive and persisted appearance rules.
- `data/theory.js`: complete theory data and rich HTML/formulas.
- `data/practice.js`: practice data alias.
- `data/custom-pdfs.js`: built-in PDF data alias.
- `js/settings.js`: defaults and `sb_settings` localStorage persistence.
- `js/app.js`: state, rendering, routes, search, KaTeX, TOC, PDF actions, and startup.

Scripts load in order: settings, theory, practice, custom PDFs, app. App startup waits for `DOMContentLoaded`.

## Features

- Preserved Tailwind CDN configuration, visual design, and demo data.
- Theory, practice, and custom PDF tabs with responsive mobile drawer.
- Persisted theme, font size, page width, and expanded sidebar nodes.
- Hash routes `#/theory/<id>`, `#/practice/<id>`, and `#/pdf/<id>` with fallback and back/forward handling.
- Vietnamese diacritic-insensitive search over normalized text content, summaries, and methods.
- KaTeX updates after every dynamic render for `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and mhchem `\ce{...}`.
- Dynamic TOC with `IntersectionObserver` and `aria-current`.
- Google Drive extraction, `/preview` embedding, local storage, delete/open actions, and invalid-link feedback.
- Mock PDF pages, zoom, fullscreen, and load hint.
- Breadcrumb context, previous/next navigation, ARIA labels, and responsive layout.

## Storage

- `sb_settings`: font size, page width, theme, sidebar, and expanded nodes.
- `sb_user_pdfs`: user-added Drive PDF records merged at startup.

No build step is required. PowerShell static checks can be used when Node.js is unavailable.

## Thêm dữ liệu

Lý thuyết trong `data/theory.js`:
```js
window.STUDY_THEORY = [{ chapterId: 'ch3', chapterTitle: 'Chương 3', lessons: [{ id: 'th-3-1', title: 'Bài mới', summary: '...', sections: [] }] }];
```

Bài tập trong `data/practice.js`:
```js
window.STUDY_PRACTICE = [{ chapterId: 'p-ch3', chapterTitle: 'Chương 3', lessons: [{ lessonId: 'p-3-1', lessonTitle: 'Bài mới', types: [] }] }];
```

PDF trong `data/custom-pdfs.js`:
```js
window.STUDY_PDFS = [{ id: 'pdf-3', title: 'Tài liệu mới', mode: 'gdrive', driveId: 'FILE_ID', tag: 'PDF', chapter: 'Chương 3' }];
```

## Deploy

Vercel: import repository, giữ framework `Other`, build command trống và output directory `study-blog`.

Cloudflare Pages: chọn repository, framework `None`, build command trống và thư mục output `study-blog`.
