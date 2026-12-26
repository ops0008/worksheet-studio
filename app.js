(() => {
  'use strict';

  const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  function toArabicNumerals(value) {
    return String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * تنسيق الكسور [[البسط/المقام]] والأسس البسيطة بأمان
   */
  function formatMathMarkup(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(/\[\[([^/\]]+)\/([^\]]+)\]\]/g, (_, num, den) => {
      return `<span class="math-frac"><span class="num">${num.trim()}</span><span class="den">${den.trim()}</span></span>`;
    });
  }

  // ===== الرسوم التوضيحية العلمية والهندسية المدمجة (SVG موفرة للحبر) =====
  const DIAGRAMS = {
    '': { label: 'بدون رسم', svg: '' },
    'right-triangle': {
      label: 'مثلث قائم الزاوية',
      svg: `<svg viewBox="0 0 180 120" width="170" height="110" xmlns="http://www.w3.org/2000/svg">
        <polygon points="30,100 150,100 30,20" fill="none" stroke="#111" stroke-width="1.8"/>
        <polyline points="30,86 44,86 44,100" fill="none" stroke="#111" stroke-width="1.4"/>
        <text x="18" y="24" font-size="13" fill="#111">أ</text>
        <text x="18" y="108" font-size="13" fill="#111">ب</text>
        <text x="154" y="108" font-size="13" fill="#111">ج</text>
        <text x="85" y="114" font-size="11" fill="#444">٨ سم</text>
        <text x="6" y="64" font-size="11" fill="#444">٦ سم</text>
      </svg>`
    },
    'parallelogram': {
      label: 'متوازي أضلاع',
      svg: `<svg viewBox="0 0 200 110" width="190" height="105" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,25 170,25 140,90 20,90" fill="none" stroke="#111" stroke-width="1.8"/>
        <text x="42" y="18" font-size="13" fill="#111">أ</text>
        <text x="172" y="22" font-size="13" fill="#111">ب</text>
        <text x="144" y="102" font-size="13" fill="#111">ج</text>
        <text x="12" y="102" font-size="13" fill="#111">د</text>
      </svg>`
    },
    'circle-radius': {
      label: 'دائرة ونصف القطر',
      svg: `<svg viewBox="0 0 140 120" width="130" height="110" xmlns="http://www.w3.org/2000/svg">
        <circle cx="70" cy="60" r="44" fill="none" stroke="#111" stroke-width="1.8"/>
        <circle cx="70" cy="60" r="2.5" fill="#111"/>
        <line x1="70" y1="60" x2="114" y2="60" stroke="#111" stroke-width="1.5" stroke-dasharray="4,3"/>
        <text x="63" y="53" font-size="12" fill="#111">م</text>
        <text x="86" y="55" font-size="11" fill="#444">نق</text>
      </svg>`
    },
    'photosynthesis': {
      label: 'مخطط التمثيل الضوئي',
      svg: `<svg viewBox="0 0 220 110" width="210" height="105" xmlns="http://www.w3.org/2000/svg">
        <rect x="75" y="38" width="70" height="34" rx="6" fill="none" stroke="#111" stroke-width="1.6"/>
        <text x="110" y="59" text-anchor="middle" font-size="12" fill="#111">الورقة الخضراء</text>
        <text x="110" y="18" text-anchor="middle" font-size="11" fill="#333">ضوء الشمس + CO₂</text>
        <line x1="110" y1="22" x2="110" y2="36" stroke="#111" stroke-width="1.4"/>
        <text x="110" y="98" text-anchor="middle" font-size="11" fill="#333">جلوكوز + O₂</text>
        <line x1="110" y1="74" x2="110" y2="86" stroke="#111" stroke-width="1.4"/>
      </svg>`
    }
  };

  // ===== مكتبة الأسئلة الجاهزة =====
  const DEFAULT_LIBRARY = [
    {
      id: 'lib-1',
      subject: 'العلوم العامة',
      question: 'ما الغاز الذي يمتصه النبات لإتمام عملية التمثيل الضوئي؟',
      type: 'open',
      options: [],
      answer: 'غاز ثاني أكسيد الكربون (CO₂).',
      diagram: 'photosynthesis'
    },
    {
      id: 'lib-2',
      subject: 'العلوم العامة',
      question: 'أين تحدث عملية التمثيل الضوئي داخل الخلية النباتية؟',
      type: 'mcq',
      options: [
        { label: 'أ', text: 'الميتوكوندريا', isCorrect: false },
        { label: 'ب', text: 'البلاستيدات الخضراء', isCorrect: true },
        { label: 'ج', text: 'النواة', isCorrect: false },
        { label: 'د', text: 'الفجوة العصارية', isCorrect: false }
      ],
      answer: 'ب- البلاستيدات الخضراء',
      diagram: ''
    },
    {
      id: 'lib-3',
      subject: 'الرياضيات',
      question: 'احسب طول الوتر في المثلث القائم المجاور إذا كان طولا ضلعي القائمة ٦ سم و ٨ سم.',
      type: 'open',
      options: [],
      answer: '١٠ سم (باستخدام نظرية فيثاغورس: √(٦² + ٨²) = √١٠٠ = ١٠).',
      diagram: 'right-triangle'
    },
    {
      id: 'lib-4',
      subject: 'الرياضيات',
      question: 'أوجد ناتج جمع الكسرين: [[١/٢]] + [[١/٤]]',
      type: 'open',
      options: [],
      answer: '[[٣/٤]]',
      diagram: ''
    },
    {
      id: 'lib-5',
      subject: 'الكيمياء',
      question: 'أكمل المعادلة الكيميائية: 2H₂ + O₂ → ........',
      type: 'fill',
      options: [],
      answer: '2H₂O',
      diagram: ''
    }
  ];

  // ===== IndexedDB للتخزين المحلي =====
  const DB_NAME = 'WorksheetStudioDB';
  const DB_VERSION = 1;
  let dbInstance = null;

  function openDB() {
    return new Promise((resolve, reject) => {
      if (dbInstance) return resolve(dbInstance);
      if (!window.indexedDB) return resolve(null);
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('projects')) {
          db.createObjectStore('projects', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('library')) {
          db.createObjectStore('library', { keyPath: 'id' });
        }
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function dbPut(storeName, item) {
    const db = await openDB();
    if (!db) {
      localStorage.setItem(`${storeName}:${item.id}`, JSON.stringify(item));
      return;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function dbGetAll(storeName) {
    const db = await openDB();
    if (!db) return [];
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbDelete(storeName, id) {
    const db = await openDB();
    if (!db) {
      localStorage.removeItem(`${storeName}:${id}`);
      return;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // ===== حالة التطبيق =====
  const state = {
    projectId: 'current-autosave',
    title: 'ورقة عمل: التمثيل الضوئي وتنفس النبات',
    subject: 'العلوم العامة',
    grade: 'الصف السابع',
    school: 'أكاديمية التميز التعليمية',
    template: 'classic',
    columns: 1,
    spacing: 'normal',
    startNumber: 1,
    showStudentMeta: true,
    showAnswerLines: true,
    showAnswerKey: true,
    autoExtract: true,
    questions: [
      {
        id: 'q-1',
        question: 'ما الغاز الذي يمتصه النبات لإتمام عملية التمثيل الضوئي؟',
        type: 'open',
        options: [],
        answer: 'غاز ثاني أكسيد الكربون (CO₂).',
        diagram: 'photosynthesis'
      },
      {
        id: 'q-2',
        question: 'أين تحدث عملية التمثيل الضوئي داخل الخلية النباتية؟',
        type: 'mcq',
        options: [
          { label: 'أ', text: 'الميتوكوندريا', isCorrect: false },
          { label: 'ب', text: 'البلاستيدات الخضراء', isCorrect: true },
          { label: 'ج', text: 'النواة', isCorrect: false },
          { label: 'د', text: 'الفجوة العصارية', isCorrect: false }
        ],
        answer: 'ب- البلاستيدات الخضراء',
        diagram: ''
      },
      {
        id: 'q-3',
        question: 'عرّف المفهوم التالي: الكلوروفيل',
        type: 'open',
        options: [],
        answer: 'هو الصبغة الخضراء المسؤولة عن امتصاص الطاقة الضوئية في أوراق النبات.',
        diagram: ''
      },
      {
        id: 'q-4',
        question: 'أحسب ناتج جمع الكسرين: [[١/٢]] + [[١/٤]]',
        type: 'open',
        options: [],
        answer: '[[٣/٤]]',
        diagram: ''
      }
    ]
  };

  let lastFocusedInput = null;

  // ===== محلل النص الدراسي =====
  function cleanLeadingNumber(line) {
    return line
      .replace(/^[\d٠-٩]+\s*[-–.)\]]\s*/u, '')
      .replace(/^(?:سؤال|س)\s*[:：\-]\s*/u, '')
      .trim();
  }

  function extractAnswerLine(line) {
    const match = line.match(/^(?:(?:الإجابة|الاجابة|جواب)\s*[:：\-]|ج\s*[:：])\s*(.+)$/u);
    return match ? match[1].trim() : null;
  }

  function parseMcqOption(line) {
    const match = line.match(/^\s*(\*?)\s*([أبجدهـa-dA-D])\s*[-–.)\]]\s*(.+)$/u);
    if (!match) return null;

    let text = match[3].trim();
    let isCorrect = match[1] === '*';

    if (text.startsWith('*')) {
      isCorrect = true;
      text = text.slice(1).trim();
    } else if (/\s*\(صحيح\)\s*$/u.test(text) || /\s*✓\s*$/u.test(text)) {
      isCorrect = true;
      text = text.replace(/\s*(\(صحيح\)|✓)\s*$/u, '').trim();
    }

    return { label: match[2], text, isCorrect };
  }

  function convertStatementToQA(statement) {
    const clean = statement.replace(/^[-•*]\s*/, '').trim();
    if (!clean) return null;

    const colonIdx = clean.indexOf(':');
    if (colonIdx > 2 && colonIdx < 48) {
      const term = clean.slice(0, colonIdx).trim();
      const definition = clean.slice(colonIdx + 1).trim();
      if (definition.length >= 6 && !/^(مثال|ملاحظة|تنبيه)$/u.test(term)) {
        return {
          id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          question: `عرّف المفهوم التالي أو وضّح المقصود به: ${term}`,
          options: [],
          answer: definition,
          type: 'open',
          diagram: ''
        };
      }
    }

    if (clean.endsWith('؟') || clean.endsWith('?')) {
      return {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: clean,
        options: [],
        answer: 'إجابة مفتوحة يقيّمها المعلم.',
        type: 'open',
        diagram: ''
      };
    }

    const words = clean.replace(/[،.؛!]+$/u, '').split(/\s+/);
    if (words.length >= 5) {
      let targetIdx = words.length - 1;
      for (let i = words.length - 1; i >= Math.floor(words.length / 2); i--) {
        if (words[i].length >= 4) {
          targetIdx = i;
          break;
        }
      }
      const hiddenWord = words[targetIdx];
      const blankedWords = words.map((w, idx) => (idx === targetIdx ? '................' : w));
      return {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: `أكمل الفراغ التالي: ${blankedWords.join(' ')}.`,
        options: [],
        answer: hiddenWord,
        type: 'fill',
        diagram: ''
      };
    }

    return null;
  }

  function parseStudyText(rawText, { autoExtract = true } = {}) {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const items = [];
    let current = null;

    const pushCurrent = () => {
      if (!current) return;
      if (!current.answer && current.options.length > 0) {
        const correctOpt = current.options.find((o) => o.isCorrect);
        if (correctOpt) {
          current.answer = `${correctOpt.label}- ${correctOpt.text}`;
        }
      }
      if (!current.answer) {
        current.answer = 'تُترك لتقدير المعلم وفق نص الدرس.';
      }
      items.push(current);
      current = null;
    };

    for (const line of lines) {
      const explicitAns = extractAnswerLine(line);
      if (explicitAns !== null) {
        if (current) current.answer = explicitAns;
        continue;
      }

      const mcq = parseMcqOption(line);
      if (mcq && current) {
        current.options.push(mcq);
        current.type = 'mcq';
        continue;
      }

      const isExplicitQuestion =
        /^(?:سؤال|س)\s*[:：\-]/u.test(line) ||
        /^[\d٠-٩]+\s*[-–.)\]]\s*/u.test(line) ||
        line.endsWith('؟') ||
        line.endsWith('?');

      if (isExplicitQuestion) {
        pushCurrent();
        current = {
          id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          question: cleanLeadingNumber(line),
          options: [],
          answer: '',
          type: 'open',
          diagram: ''
        };
        continue;
      }

      if (autoExtract) {
        pushCurrent();
        const sentences = line
          .split(/(?<=[.؟!])\s+/u)
          .map((s) => s.trim())
          .filter(Boolean);

        if (sentences.length > 1) {
          for (const sentence of sentences) {
            const qa = convertStatementToQA(sentence);
            if (qa) items.push(qa);
          }
        } else {
          const qa = convertStatementToQA(line);
          if (qa) current = qa;
        }
      } else if (current) {
        current.question += ` ${line}`;
      }
    }

    pushCurrent();
    return items;
  }

  // ===== عناصر الواجهة =====
  const sheetsStack = document.getElementById('sheets-stack');
  const editorList = document.getElementById('questions-editor-list');
  const statQuestions = document.getElementById('stat-questions');
  const statPages = document.getElementById('stat-pages');
  const saveIndicator = document.getElementById('save-indicator');

  const titleInput = document.getElementById('worksheet-title');
  const subjectInput = document.getElementById('subject-name');
  const gradeInput = document.getElementById('grade-name');
  const schoolInput = document.getElementById('school-name');
  const startNumberInput = document.getElementById('start-number');
  const spacingSelect = document.getElementById('spacing-select');
  const studyTextInput = document.getElementById('study-text');

  const optStudentMeta = document.getElementById('opt-student-meta');
  const optAnswerLines = document.getElementById('opt-answer-lines');
  const optShowAnswerKey = document.getElementById('opt-show-answer-key');
  const optAutoExtract = document.getElementById('opt-auto-extract');

  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');

  // تتبع آخر حقل نصي نشط لإدراج الرموز والمعادلات داخله
  document.addEventListener('focusin', (e) => {
    if (e.target && (e.target.tagName === 'TEXTAREA' || (e.target.tagName === 'INPUT' && e.target.type === 'text'))) {
      lastFocusedInput = e.target;
    }
  });

  function insertAtCursor(target, snippet) {
    if (!target) return;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    target.value = target.value.slice(0, start) + snippet + target.value.slice(end);
    target.focus();
    target.selectionStart = target.selectionEnd = start + snippet.length;
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ===== توزيع الأسئلة على صفحات A4 دون قص أو تداخل =====
  function paginateQuestions(questions) {
    const pages = [];
    let currentPage = [];
    let currentWeight = 0;
    const maxWeightFirst = state.columns === 2 ? 14 : 10;
    const maxWeightNext = state.columns === 2 ? 17 : 12;

    questions.forEach((q) => {
      let weight = 1.4;
      if (q.options && q.options.length > 0) weight += 1.4;
      else if (state.showAnswerLines) weight += q.type === 'fill' ? 0.8 : 1.5;
      if (q.diagram && DIAGRAMS[q.diagram]) weight += 2.2;
      if (q.question.length > 110) weight += 0.8;

      const limit = pages.length === 0 ? maxWeightFirst : maxWeightNext;
      if (currentPage.length > 0 && currentWeight + weight > limit) {
        pages.push(currentPage);
        currentPage = [q];
        currentWeight = weight;
      } else {
        currentPage.push(q);
        currentWeight += weight;
      }
    });

    if (currentPage.length > 0 || pages.length === 0) {
      pages.push(currentPage);
    }
    return pages;
  }

  function renderPreview() {
    sheetsStack.innerHTML = '';
    const pages = paginateQuestions(state.questions);
    const totalPages = pages.length + (state.showAnswerKey ? 1 : 0);

    statQuestions.textContent = toArabicNumerals(state.questions.length);
    statPages.textContent = toArabicNumerals(totalPages);

    let globalIndex = state.startNumber;

    pages.forEach((pageQuestions, pageIdx) => {
      const section = document.createElement('section');
      section.className = `a4-sheet tpl-${state.template}`;
      section.setAttribute('aria-label', `ورقة العمل - صفحة ${toArabicNumerals(pageIdx + 1)}`);

      // ترويسة الصفحة الأولى فقط كاملة، والصفحات التالية مصغرة
      if (pageIdx === 0) {
        const studentBar = state.showStudentMeta
          ? `<div class="student-info-bar">
               <div class="student-field"><span class="field-label">اسم الطالب/ة:</span><span class="field-line"></span></div>
               <div class="student-field student-field-sm"><span class="field-label">التاريخ:</span><span class="field-line"></span></div>
             </div>`
          : '';

        section.innerHTML = `
          <header class="sheet-header">
            <div class="sheet-meta-top">
              <span>المادة: ${escapeHtml(state.subject || '—')} | ${escapeHtml(state.grade || '—')}</span>
              <span>${escapeHtml(state.school || '')}</span>
            </div>
            <h2 class="worksheet-main-title">${escapeHtml(state.title || 'ورقة عمل دراسية')}</h2>
            ${studentBar}
          </header>
        `;
      } else {
        section.innerHTML = `
          <header class="sheet-header">
            <div class="sheet-meta-top">
              <span>تابع: ${escapeHtml(state.title)}</span>
              <span>صفحة ${toArabicNumerals(pageIdx + 1)}</span>
            </div>
          </header>
        `;
      }

      const listDiv = document.createElement('div');
      listDiv.className = `questions-list cols-${state.columns} spacing-${state.spacing}`;

      if (pageQuestions.length === 0) {
        listDiv.innerHTML = `<div class="empty-state">أضف أسئلة من المحرر الجانبي أو الصق نصاً دراسياً لعرض ورقة العمل هنا.</div>`;
      } else {
        pageQuestions.forEach((q) => {
          const numAr = toArabicNumerals(globalIndex++);
          const article = document.createElement('article');
          article.className = 'question-item';

          let extraHtml = '';
          if (q.diagram && DIAGRAMS[q.diagram] && DIAGRAMS[q.diagram].svg) {
            extraHtml += `<div class="question-diagram">${DIAGRAMS[q.diagram].svg}</div>`;
          }

          if (q.options && q.options.length > 0) {
            const optsHtml = q.options
              .map((o) => `<li class="mcq-option">${escapeHtml(o.label)}) ${formatMathMarkup(o.text)}</li>`)
              .join('');
            extraHtml += `<ul class="mcq-options">${optsHtml}</ul>`;
          } else if (state.showAnswerLines) {
            const count = q.type === 'fill' ? 1 : 2;
            extraHtml += `<div class="answer-writing-lines">${'<div class="writing-line"></div>'.repeat(count)}</div>`;
          }

          article.innerHTML = `
            <div class="question-row">
              <span class="question-number">${numAr}-</span>
              <div class="question-body">${formatMathMarkup(q.question)}</div>
            </div>
            ${extraHtml}
          `;
          listDiv.appendChild(article);
        });
      }

      section.appendChild(listDiv);

      const footer = document.createElement('footer');
      footer.className = 'sheet-footer';
      footer.innerHTML = `
        <span>الصفحة ${toArabicNumerals(pageIdx + 1)} من ${toArabicNumerals(totalPages)}</span>
        <span>ورقة عمل موفرة للحبر — مع تمنياتي بالتوفيق</span>
      `;
      section.appendChild(footer);
      sheetsStack.appendChild(section);
    });

    // ===== صفحة نموذج الإجابة (مفصولة في الصفحة الثانية / التالية) =====
    if (state.showAnswerKey) {
      const ansSection = document.createElement('section');
      ansSection.className = `a4-sheet answer-key-page tpl-${state.template}`;
      ansSection.setAttribute('aria-label', 'نموذج الإجابة');

      ansSection.innerHTML = `
        <header class="sheet-header">
          <div class="sheet-meta-top">
            <span>المادة: ${escapeHtml(state.subject)}</span>
            <span class="answer-badge">نموذج الإجابة للمعلم</span>
          </div>
          <h2 class="worksheet-main-title">نموذج إجابة — ${escapeHtml(state.title)}</h2>
        </header>
      `;

      const ansList = document.createElement('div');
      ansList.className = 'answers-list';

      if (state.questions.length === 0) {
        ansList.innerHTML = `<div class="empty-state">سيظهر نموذج الإجابة هنا تلقائياً عند إضافة الأسئلة.</div>`;
      } else {
        state.questions.forEach((q, idx) => {
          const numAr = toArabicNumerals(state.startNumber + idx);
          const item = document.createElement('article');
          item.className = 'answer-item';
          item.innerHTML = `
            <span class="answer-number">${numAr}-</span>
            <div class="answer-content">
              <div class="answer-question-ref">${formatMathMarkup(q.question)}</div>
              <div class="answer-text">الإجابة: ${formatMathMarkup(q.answer || 'تُترك لتقدير المعلم.')}</div>
            </div>
          `;
          ansList.appendChild(item);
        });
      }

      ansSection.appendChild(ansList);
      const footer = document.createElement('footer');
      footer.className = 'sheet-footer';
      footer.innerHTML = `
        <span>الصفحة ${toArabicNumerals(totalPages)} — نموذج الإجابة</span>
        <span>${escapeHtml(state.school || '')}</span>
      `;
      ansSection.appendChild(footer);
      sheetsStack.appendChild(ansSection);
    }
  }

  // ===== محرر الأسئلة التفاعلي (العمود الأيسر) =====
  function renderEditorList() {
    editorList.innerHTML = '';
    state.questions.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'q-editor-card';

      const diagramOptions = Object.entries(DIAGRAMS)
        .map(([k, v]) => `<option value="${k}" ${q.diagram === k ? 'selected' : ''}>${v.label}</option>`)
        .join('');

      card.innerHTML = `
        <div class="q-editor-head">
          <span>سؤال ${toArabicNumerals(state.startNumber + idx)}</span>
          <div class="q-editor-actions">
            <button type="button" class="mini-icon-btn" data-act="up" title="تحريك لأعلى">↑</button>
            <button type="button" class="mini-icon-btn" data-act="down" title="تحريك لأسفل">↓</button>
            <button type="button" class="mini-icon-btn" data-act="lib" title="حفظ في المكتبة">★</button>
            <button type="button" class="mini-icon-btn danger-text" data-act="del" title="حذف">✕</button>
          </div>
        </div>
        <textarea rows="2" class="q-edit-text" placeholder="نص السؤال...">${escapeHtml(q.question)}</textarea>
        <input type="text" class="q-edit-ans" value="${escapeHtml(q.answer)}" placeholder="الإجابة النموذجية..." />
        <select class="q-edit-diag" title="رسم توضيحي">${diagramOptions}</select>
      `;

      const txt = card.querySelector('.q-edit-text');
      const ans = card.querySelector('.q-edit-ans');
      const diag = card.querySelector('.q-edit-diag');

      txt.addEventListener('input', () => {
        q.question = txt.value;
        scheduleSaveAndRender();
      });
      ans.addEventListener('input', () => {
        q.answer = ans.value;
        scheduleSaveAndRender();
      });
      diag.addEventListener('change', () => {
        q.diagram = diag.value;
        scheduleSaveAndRender();
      });

      card.querySelector('[data-act="up"]').addEventListener('click', () => {
        if (idx === 0) return;
        [state.questions[idx - 1], state.questions[idx]] = [state.questions[idx], state.questions[idx - 1]];
        renderAll();
      });

      card.querySelector('[data-act="down"]').addEventListener('click', () => {
        if (idx === state.questions.length - 1) return;
        [state.questions[idx + 1], state.questions[idx]] = [state.questions[idx], state.questions[idx + 1]];
        renderAll();
      });

      card.querySelector('[data-act="del"]').addEventListener('click', () => {
        state.questions.splice(idx, 1);
        renderAll();
      });

      card.querySelector('[data-act="lib"]').addEventListener('click', async () => {
        await dbPut('library', {
          id: `lib-${Date.now()}`,
          subject: state.subject || 'عام',
          question: q.question,
          type: q.type,
          options: q.options || [],
          answer: q.answer,
          diagram: q.diagram || ''
        });
        saveIndicator.textContent = 'تم حفظ السؤال في المكتبة ★';
      });

      editorList.appendChild(card);
    });
  }

  let saveTimer = null;
  function scheduleSaveAndRender() {
    renderPreview();
    saveIndicator.textContent = 'جارٍ الحفظ...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      await dbPut('projects', { ...state, id: 'current-autosave', updatedAt: Date.now() });
      saveIndicator.textContent = 'محفوظ تلقائياً ✓';
    }, 350);
  }

  function renderAll() {
    renderEditorList();
    scheduleSaveAndRender();
  }

  // ===== التصدير إلى Word (.doc) و JSON =====
  function exportToWord() {
    const pages = paginateQuestions(state.questions);
    let qHtml = '';
    let idxCounter = state.startNumber;

    pages.forEach((p) => {
      p.forEach((q) => {
        const num = toArabicNumerals(idxCounter++);
        qHtml += `<p style="font-size:16px; line-height:1.9; margin:10px 0;"><strong>${num}-</strong> ${formatMathMarkup(q.question)}</p>`;
        if (q.options && q.options.length) {
          qHtml += `<p style="font-size:15px; margin:4px 24px;">${q.options.map((o) => `${escapeHtml(o.label)}) ${escapeHtml(o.text)}`).join(' &nbsp;&nbsp;|&nbsp;&nbsp; ')}</p>`;
        } else if (state.showAnswerLines) {
          qHtml += `<p style="color:#777;">........................................................................................</p>`;
        }
      });
    });

    let ansHtml = '';
    if (state.showAnswerKey) {
      ansHtml = `<br clear="all" style="page-break-before:always" />
        <h2 style="font-size:24px; text-align:center;">نموذج إجابة — ${escapeHtml(state.title)}</h2><hr/>`;
      state.questions.forEach((q, i) => {
        ansHtml += `<p style="font-size:15px; line-height:1.8;"><strong>${toArabicNumerals(state.startNumber + i)}-</strong> ${escapeHtml(q.answer)}</p>`;
      });
    }

    const wordDoc = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' dir="rtl" lang="ar">
      <head><meta charset="utf-8"><title>${escapeHtml(state.title)}</title></head>
      <body style="font-family: Arial, Tahoma, sans-serif; direction: rtl; background: #fff;">
        <p style="font-size:13px; color:#444;">المادة: ${escapeHtml(state.subject)} | الصف: ${escapeHtml(state.grade)} | ${escapeHtml(state.school)}</p>
        <h1 style="font-size:26px; text-align:center;">${escapeHtml(state.title)}</h1>
        ${state.showStudentMeta ? '<p>اسم الطالب/ة: ................................. &nbsp;&nbsp; التاريخ: ...................</p>' : ''}
        <hr/>
        ${qHtml}
        ${ansHtml}
      </body></html>
    `;

    const blob = new Blob(['\ufeff', wordDoc], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.title || 'worksheet'}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportToJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.title || 'worksheet'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ===== النوافذ المنبثقة =====
  function openModal(title, htmlContent, onMount) {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modalBackdrop.classList.remove('hidden');
    if (onMount) onMount(modalBody);
  }

  function closeModal() {
    modalBackdrop.classList.add('hidden');
  }

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  // نافذة المعادلات والرموز العلمية
  function openMathModal() {
    const symbols = [
      '[[١/٢]]', '[[س/ص]]', '√()', 'x²', 'xⁿ', 'π', 'θ', 'α', 'β', 'Δ',
      '∑', '∫', '±', '×', '÷', '≤', '≥', '≠', '≈', '°',
      'H₂O', 'CO₂', 'O₂', '→', '⇌', '℃', 'Ω', 'μ', 'λ', 'H⁺'
    ];
    const gridHtml = symbols.map((s) => `<button type="button" class="symbol-btn" data-sym="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('');
    openModal(
      'محرر المعادلات والرموز العلمية',
      `<p class="helper-hint">انقر على أي رمز أو كسر لإدراجه مباشرة في الحقل النشط (للكسور استخدم الصيغة <code>[[البسط/المقام]]</code>):</p>
       <div class="symbol-grid">${gridHtml}</div>`,
      (body) => {
        body.querySelectorAll('.symbol-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const sym = btn.getAttribute('data-sym');
            const target = lastFocusedInput || studyTextInput;
            insertAtCursor(target, sym);
            closeModal();
          });
        });
      }
    );
  }

  // نافذة الرسوم التوضيحية
  function openDiagramsModal() {
    const cards = Object.entries(DIAGRAMS)
      .filter(([k]) => k !== '')
      .map(
        ([k, v]) => `
        <div class="project-list-item">
          <div>
            <strong>${v.label}</strong>
            <div style="margin-top:6px;">${v.svg}</div>
          </div>
          <button type="button" class="btn-primary-sm" data-diag="${k}">إضافة كسؤال جديد</button>
        </div>`
      )
      .join('');
    openModal('إضافة رسم توضيحي علمي / هندسي', cards, (body) => {
      body.querySelectorAll('[data-diag]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-diag');
          state.questions.push({
            id: `q-${Date.now()}`,
            question: `تأمل الشكل التوضيحي (${DIAGRAMS[key].label}) وأجب عما يلي:`,
            type: 'open',
            options: [],
            answer: 'إجابة نموذجية مرتبطة بالشكل.',
            diagram: key
          });
          renderAll();
          closeModal();
        });
      });
    });
  }

  // نافذة المشاريع (IndexedDB)
  async function openProjectsModal() {
    const all = (await dbGetAll('projects')).filter((p) => p.id !== 'current-autosave');
    const itemsHtml =
      all.length === 0
        ? '<p>لا توجد مشاريع محفوظة بعد. استخدم زر "حفظ في المشاريع" لحفظ ورقتك الحالية.</p>'
        : all
            .map(
              (p) => `
          <div class="project-list-item">
            <div>
              <strong>${escapeHtml(p.title)}</strong>
              <div style="font-size:12px; color:#5C6B80;">${escapeHtml(p.subject)} — ${toArabicNumerals(p.questions?.length || 0)} أسئلة</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn-primary-sm" data-load="${p.id}">فتح</button>
              <button type="button" class="btn-outline-sm danger-text" data-del="${p.id}">حذف</button>
            </div>
          </div>`
            )
            .join('');

    openModal(
      'مكتبة المشاريع المحفوظة (IndexedDB)',
      `<div style="display:flex; gap:8px; margin-bottom:8px;">
         <button type="button" id="modal-save-now" class="btn-primary-sm">+ حفظ الورقة الحالية كمشروع</button>
         <label class="btn-outline-sm" style="cursor:pointer;">
           استيراد JSON
           <input type="file" id="import-json-file" accept=".json" style="display:none;" />
         </label>
       </div>
       ${itemsHtml}`,
      (body) => {
        body.querySelector('#modal-save-now').addEventListener('click', async () => {
          const id = `proj-${Date.now()}`;
          await dbPut('projects', { ...JSON.parse(JSON.stringify(state)), id, updatedAt: Date.now() });
          openProjectsModal();
        });

        body.querySelector('#import-json-file').addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const data = JSON.parse(reader.result);
              Object.assign(state, data);
              syncInputsFromState();
              renderAll();
              closeModal();
            } catch {
              alert('ملف JSON غير صالح.');
            }
          };
          reader.readAsText(file);
        });

        body.querySelectorAll('[data-load]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const proj = all.find((x) => x.id === btn.getAttribute('data-load'));
            if (proj) {
              Object.assign(state, JSON.parse(JSON.stringify(proj)));
              syncInputsFromState();
              renderAll();
              closeModal();
            }
          });
        });

        body.querySelectorAll('[data-del]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            await dbDelete('projects', btn.getAttribute('data-del'));
            openProjectsModal();
          });
        });
      }
    );
  }

  // نافذة المكتبة
  async function openLibraryModal() {
    let lib = await dbGetAll('library');
    if (lib.length === 0) {
      for (const item of DEFAULT_LIBRARY) {
        await dbPut('library', item);
      }
      lib = DEFAULT_LIBRARY;
    }

    const listHtml = lib
      .map(
        (item) => `
      <div class="project-list-item">
        <div>
          <span style="font-size:11px; color:#2A9D8F; font-weight:700;">${escapeHtml(item.subject)}</span>
          <div>${escapeHtml(item.question)}</div>
        </div>
        <button type="button" class="btn-primary-sm" data-add-lib="${item.id}">إدراج</button>
      </div>`
      )
      .join('');

    openModal('مكتبة الأسئلة الجاهزة', listHtml, (body) => {
      body.querySelectorAll('[data-add-lib]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = lib.find((x) => x.id === btn.getAttribute('data-add-lib'));
          if (item) {
            state.questions.push({ ...JSON.parse(JSON.stringify(item)), id: `q-${Date.now()}` });
            renderAll();
            closeModal();
          }
        });
      });
    });
  }

  // نافذة المساعد الذكي AI (يعمل محلياً بدون إنترنت + دعم API اختياري)
  function openAiModal() {
    const savedKey = localStorage.getItem('ws_ai_api_key') || '';
    openModal(
      '✨ المساعد الذكي لتوليد الأسئلة',
      `
      <div class="field-group">
        <label>النص التعليمي أو موضوع الدرس</label>
        <textarea id="ai-source-text" rows="5" placeholder="اكتب فقرة من الدرس أو عنوان الموضوع...">${escapeHtml(studyTextInput.value)}</textarea>
      </div>
      <div class="control-row-2">
        <div class="field-group">
          <label>نوع التوليد</label>
          <select id="ai-mode">
            <option value="offline">محرك ذكي محلي (بدون إنترنت)</option>
            <option value="api">اتصال خارجي عبر API (OpenAI-compatible)</option>
          </select>
        </div>
        <div class="field-group">
          <label>مفتاح API (اختياري للوضع الخارجي)</label>
          <input type="password" id="ai-api-key" value="${escapeHtml(savedKey)}" placeholder="sk-..." />
        </div>
      </div>
      <button type="button" id="ai-generate-run" class="btn-primary-sm" style="padding:10px;">توليد الأسئلة وإضافتها للورقة</button>
      <div id="ai-status" style="font-size:12.5px; color:#2A9D8F;"></div>
      `,
      (body) => {
        body.querySelector('#ai-generate-run').addEventListener('click', async () => {
          const src = body.querySelector('#ai-source-text').value.trim();
          const mode = body.querySelector('#ai-mode').value;
          const apiKey = body.querySelector('#ai-api-key').value.trim();
          const status = body.querySelector('#ai-status');

          if (!src) {
            status.textContent = 'الرجاء إدخال نص أو موضوع أولاً.';
            return;
          }

          if (apiKey) localStorage.setItem('ws_ai_api_key', apiKey);

          if (mode === 'offline' || !apiKey) {
            const generated = parseStudyText(src, { autoExtract: true });
            if (generated.length === 0) {
              state.questions.push({
                id: `q-${Date.now()}`,
                question: `اشرح باختصار المفهوم الرئيسي في: ${src}`,
                type: 'open',
                options: [],
                answer: 'إجابة مفتوحة يقيّمها المعلم.',
                diagram: ''
              });
            } else {
              state.questions.push(...generated);
            }
            renderAll();
            closeModal();
            return;
          }

          status.textContent = 'جارٍ الاتصال بواجهة الذكاء الاصطناعي...';
          try {
            const res = await fetch('https://api.openai.com/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`
              },
              body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                  {
                    role: 'system',
                    content: 'أنت معلم خبير. حوّل النص التالي إلى ٣-٥ أسئلة عربية بصيغة س: ... متبوعة بـ ج: ... فقط.'
                  },
                  { role: 'user', content: src }
                ]
              })
            });
            const data = await res.json();
            const reply = data.choices?.[0]?.message?.content || '';
            const parsed = parseStudyText(reply, { autoExtract: true });
            state.questions.push(...parsed);
            renderAll();
            closeModal();
          } catch {
            status.textContent = 'تعذر الاتصال بالـ API، تم التبديل للمحرك المحلي.';
            const fallback = parseStudyText(src, { autoExtract: true });
            state.questions.push(...fallback);
            renderAll();
          }
        });
      }
    );
  }

  function syncInputsFromState() {
    titleInput.value = state.title;
    subjectInput.value = state.subject;
    gradeInput.value = state.grade;
    schoolInput.value = state.school;
    startNumberInput.value = state.startNumber;
    spacingSelect.value = state.spacing;
    optStudentMeta.checked = state.showStudentMeta;
    optAnswerLines.checked = state.showAnswerLines;
    optShowAnswerKey.checked = state.showAnswerKey;
    optAutoExtract.checked = state.autoExtract;

    document.querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.cols) === state.columns);
    });
    document.querySelectorAll('.tpl-card').forEach((c) => {
      c.classList.toggle('active', c.dataset.tpl === state.template);
    });
  }

  // ===== ربط الأحداث =====
  titleInput.addEventListener('input', () => { state.title = titleInput.value; scheduleSaveAndRender(); });
  subjectInput.addEventListener('input', () => { state.subject = subjectInput.value; scheduleSaveAndRender(); });
  gradeInput.addEventListener('input', () => { state.grade = gradeInput.value; scheduleSaveAndRender(); });
  schoolInput.addEventListener('input', () => { state.school = schoolInput.value; scheduleSaveAndRender(); });
  startNumberInput.addEventListener('input', () => {
    state.startNumber = Math.max(1, Number(startNumberInput.value) || 1);
    renderAll();
  });
  spacingSelect.addEventListener('change', () => { state.spacing = spacingSelect.value; scheduleSaveAndRender(); });

  optStudentMeta.addEventListener('change', () => { state.showStudentMeta = optStudentMeta.checked; scheduleSaveAndRender(); });
  optAnswerLines.addEventListener('change', () => { state.showAnswerLines = optAnswerLines.checked; scheduleSaveAndRender(); });
  optShowAnswerKey.addEventListener('change', () => { state.showAnswerKey = optShowAnswerKey.checked; scheduleSaveAndRender(); });
  optAutoExtract.addEventListener('change', () => { state.autoExtract = optAutoExtract.checked; scheduleSaveAndRender(); });

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.columns = Number(btn.dataset.cols);
      syncInputsFromState();
      scheduleSaveAndRender();
    });
  });

  document.querySelectorAll('.tpl-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.template = card.dataset.tpl;
      syncInputsFromState();
      scheduleSaveAndRender();
    });
  });

  document.getElementById('add-question-btn').addEventListener('click', () => {
    state.questions.push({
      id: `q-${Date.now()}`,
      question: 'اكتب نص السؤال الجديد هنا...',
      type: 'open',
      options: [],
      answer: 'الإجابة النموذجية...',
      diagram: ''
    });
    renderAll();
  });

  document.getElementById('clear-questions-btn').addEventListener('click', () => {
    state.questions = [];
    renderAll();
  });

  document.getElementById('load-sample-btn').addEventListener('click', () => {
    studyTextInput.value = `س: ما الغاز الذي يمتصه النبات لإتمام عملية التمثيل الضوئي؟
ج: غاز ثاني أكسيد الكربون (CO₂).

٢- أين تحدث عملية التمثيل الضوئي داخل الخلية النباتية؟
أ- الميتوكوندريا
*ب- البلاستيدات الخضراء
ج- النواة
د- الفجوة العصارية

الكلوروفيل: هو الصبغة الخضراء المسؤولة عن امتصاص الطاقة الضوئية في أوراق النبات.`;
  });

  document.getElementById('parse-replace-btn').addEventListener('click', () => {
    const parsed = parseStudyText(studyTextInput.value, { autoExtract: state.autoExtract });
    state.questions = parsed;
    renderAll();
  });

  document.getElementById('parse-append-btn').addEventListener('click', () => {
    const parsed = parseStudyText(studyTextInput.value, { autoExtract: state.autoExtract });
    state.questions.push(...parsed);
    renderAll();
  });

  document.getElementById('open-math-btn').addEventListener('click', openMathModal);
  document.getElementById('open-diagram-btn').addEventListener('click', openDiagramsModal);
  document.getElementById('ai-open-btn').addEventListener('click', openAiModal);
  document.getElementById('save-project-btn').addEventListener('click', openProjectsModal);
  document.getElementById('file-transfer-btn').addEventListener('click', () => {
    openModal(
      'تحميل أو استيراد ملف',
      `
      <div style="display:grid; gap:12px;">
        <div class="options-card">
          <div class="options-title">رفع / استيراد ملف من جهازك</div>
          <p class="helper-hint" style="margin-bottom:8px;">اختر ملف نصي (.txt / .md) لتحويله إلى أسئلة، أو ملف مشروع (.json) لاستعادته.</p>
          <label class="btn-primary-sm" style="display:inline-block; text-align:center; cursor:pointer; padding:10px;">
            📂 اختيار ملف من الجهاز
            <input type="file" id="transfer-upload-input" accept=".txt,.md,.json" style="display:none;" />
          </label>
        </div>
        <div class="options-card">
          <div class="options-title">تنزيل ورقة العمل الحالية</div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
            <button type="button" id="t-dl-pdf" class="export-btn export-pdf">PDF / طباعة</button>
            <button type="button" id="t-dl-word" class="export-btn export-word">Word (.doc)</button>
            <button type="button" id="t-dl-json" class="export-btn export-json">JSON</button>
          </div>
        </div>
      </div>
      `,
      (body) => {
        body.querySelector('#transfer-upload-input').addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const content = String(reader.result || '');
            if (file.name.toLowerCase().endsWith('.json')) {
              try {
                Object.assign(state, JSON.parse(content));
                syncInputsFromState();
                renderAll();
                closeModal();
              } catch {
                alert('ملف JSON غير صالح.');
              }
            } else {
              studyTextInput.value = content;
              state.questions = parseStudyText(content, { autoExtract: state.autoExtract });
              renderAll();
              closeModal();
            }
          };
          reader.readAsText(file);
        });
        body.querySelector('#t-dl-pdf').addEventListener('click', () => { closeModal(); window.print(); });
        body.querySelector('#t-dl-word').addEventListener('click', () => { exportToWord(); closeModal(); });
        body.querySelector('#t-dl-json').addEventListener('click', () => { exportToJson(); closeModal(); });
      }
    );
  });

  document.getElementById('quick-print-btn').addEventListener('click', () => window.print());
  document.getElementById('export-pdf-btn').addEventListener('click', () => window.print());
  document.getElementById('export-word-btn').addEventListener('click', exportToWord);
  document.getElementById('export-json-btn').addEventListener('click', exportToJson);

  // القائمة الرئيسية
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.nav;
      if (target === 'projects') openProjectsModal();
      else if (target === 'library') openLibraryModal();
      else if (target === 'export') {
        openModal(
          'تصدير ورقة العمل',
          `<div style="display:grid; gap:10px;">
             <button type="button" id="m-exp-pdf" class="export-btn export-pdf" style="padding:12px;">طباعة / حفظ كـ PDF (مقاس A4)</button>
             <button type="button" id="m-exp-word" class="export-btn export-word" style="padding:12px;">تصدير مستند Word (.doc)</button>
             <button type="button" id="m-exp-json" class="export-btn export-json" style="padding:12px;">تصدير بيانات المشروع (JSON)</button>
           </div>`,
          (body) => {
            body.querySelector('#m-exp-pdf').addEventListener('click', () => { closeModal(); window.print(); });
            body.querySelector('#m-exp-word').addEventListener('click', () => { exportToWord(); closeModal(); });
            body.querySelector('#m-exp-json').addEventListener('click', () => { exportToJson(); closeModal(); });
          }
        );
      }
    });
  });

  // ===== التهيئة وتحميل الحفظ التلقائي =====
  (async () => {
    try {
      const saved = (await dbGetAll('projects')).find((p) => p.id === 'current-autosave');
      if (saved && Array.isArray(saved.questions) && saved.questions.length > 0) {
        Object.assign(state, saved);
      }
    } catch {
      // تجاهل أخطاء التخزين واستمر بالحالة الافتراضية
    }
    syncInputsFromState();
    renderAll();
  })();
})();
