// Contrôleur d'interface : navigation entre écrans, moteur de session de révision,
// et rendu de tous les modes d'exercice. Aucune dépendance externe.
(function (global) {
  'use strict';

  const IMPORTANCE_LABEL = { essential: '🔴 Essentiel', important: '🟠 Important', secondary: '🟢 Secondaire' };
  const TYPE_LABEL = {
    vocab: 'Vocabulaire', verb: 'Verbes', phrasal_verb: 'Phrasal verbs', adjective: 'Adjectifs',
    noun: 'Noms', expression: 'Expressions', grammar_rule: 'Grammaire', example_sentence: 'Exemples',
    false_friend: 'Faux amis', culture: 'Culture', phrase_to_produce: 'Phrases à produire',
    irregular_verb: 'Verbes irréguliers', irregular_comparative: 'Comparatifs irréguliers',
    irregular_plural: 'Pluriels irréguliers',
  };
  const GROUP_SIZE = 8;

  let App = {
    draft: null,          // brouillon d'analyse de leçon en attente d'enregistrement
    currentLessonId: null,
    session: null,        // session de révision en cours
    learn: null,           // état du mode "apprendre une leçon"
    lessonFilterEssentialOnly: false,
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
  function esc(s) { return (s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function toast(msg) {
    let el = $('#group-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'group-toast';
      el.className = 'group-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ---------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------
  function go(screen) {
    $all('.screen').forEach((s) => s.classList.remove('active'));
    const target = $('#screen-' + screen);
    if (target) target.classList.add('active');
    $all('#main-nav button').forEach((b) => b.classList.toggle('active', b.dataset.nav === screen));
    const renderer = { home: renderHome, 'new-lesson': renderNewLesson, lessons: renderLessons,
      'lesson-detail': () => renderLessonDetail(App.currentLessonId), stats: renderStats,
      'exam-setup': renderExamSetup, settings: renderSettingsScreen, verbs: renderVerbs }[screen];
    if (renderer) renderer();
    refreshKeyHints();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------
  // ACCUEIL
  // ---------------------------------------------------------------
  // Un item sans traduction n'est pas révisable : la réponse affichée après clic doit toujours
  // être la traduction exacte, jamais un champ vide. Il reste visible/éditable dans sa leçon,
  // juste absent des sessions de révision tant qu'il n'est pas complété.
  function reviewableItems() { return Store.getAllItems().filter(Analyzer.isReviewable); }

  function renderHome() {
    $('#home-date').textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#home-streak').textContent = `🔥 ${Store.getSettings().streak} jour(s)`;

    const items = reviewableItems();
    // Un mot déjà "solide" ne compte plus comme "à faire" : il ne sera plus proposé par la
    // révision nulle et ennuyeuse (voir startSmartReview).
    const due = items.filter((it) => SRS.isDue(it) && it.masteryLevel < 3);
    $('#home-due-count').textContent = due.length;

    const durWrap = $('#quick-durations');
    durWrap.innerHTML = '';
    [5, 10, 20, 30, 45, 60].forEach((min) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = min + ' min';
      b.onclick = () => startSmartReview(min, 'quick');
      durWrap.appendChild(b);
    });

    const lessonsWrap = $('#home-lessons-list');
    const lessons = Store.getLessons().slice(0, 3);
    lessonsWrap.innerHTML = lessons.length ? lessons.map((l) => {
      const pct = Stats.lessonProgress(l.id);
      return `<div class="lesson-row" data-open-lesson="${l.id}">
        <div><div>${esc(l.title)}</div><div class="mini-progress"><span style="width:${pct}%"></span></div></div>
        <div class="pct">${pct}%</div></div>`;
    }).join('') : '<div class="empty-note">Aucune leçon pour le moment — clique sur "Nouvelle leçon" !</div>';
    $all('[data-open-lesson]', lessonsWrap).forEach((el) => el.onclick = () => openLesson(el.dataset.openLesson));

    const diffWrap = $('#home-difficult-list');
    const diff = Stats.difficultWords(3);
    diffWrap.innerHTML = diff.length ? diff.map((d) => `<div class="diff-row"><span>${esc(d.item.en || d.item.fr.slice(0,40))}</span><span class="rate ${rateClass(d.rate)}">${d.rate}%</span></div>`).join('')
      : '<div class="empty-note">Pas encore assez de données. Continue à réviser !</div>';

    const verbs = Verbs.PARTS.map((p) => Verbs.progress(p.n));
    const known = verbs.reduce((n, p) => n + p.known, 0), total = verbs.reduce((n, p) => n + p.total, 0);
    $('#home-verbs-known').textContent = `${Math.round((known / total) * 100)} % sus`;
    $('#btn-verbs').onclick = () => go('verbs');

    $('#btn-smart-review').onclick = () => startSmartReview(null, 'smart');
    $('#btn-exam-mode').onclick = () => go('exam-setup');
  }
  function rateClass(rate) { return rate < 60 ? 'low' : rate < 80 ? 'mid' : 'high'; }

  function renderBarChart(sel, data) {
    const el = $(sel);
    const max = Math.max(1, ...data.map((d) => d.reviewed));
    el.innerHTML = `<div class="bar-chart">${data.map((d) => {
      const h = Math.round((d.reviewed / max) * 100);
      const color = d.accuracy == null ? 'var(--line)' : d.accuracy < 60 ? 'var(--bad)' : d.accuracy < 80 ? 'var(--warn)' : 'var(--good)';
      return `<div class="bar" title="${d.label} : ${d.reviewed} révisions${d.accuracy != null ? ', ' + d.accuracy + '% de réussite' : ''}">
        <span class="fill" style="height:${h}%;background:${color}"></span><span class="lbl">${d.label}</span></div>`;
    }).join('')}</div>`;
  }

  // ---------------------------------------------------------------
  // VERBES IRRÉGULIERS (exercices et suivi : verbs.js)
  // ---------------------------------------------------------------
  function renderVerbs() {
    const wrap = $('#verbs-parts');
    wrap.innerHTML = Verbs.PARTS.map((p) => {
      const g = Verbs.progress(p.n);
      return `<div class="card verb-part">
        <h3>${p.n}. ${p.title}</h3>
        <p>${p.desc}</p>
        <div class="verb-example">${p.from}<br>⬇<br><b>${p.to}</b></div>
        <div>${g.known} / ${g.total} verbes sus</div>
        <div class="mini-progress"><span style="width:${(g.known / g.total) * 100}%"></span></div>
        <button class="btn primary" data-part="${p.n}">${g.due ? `Réviser (${g.due})` : 'Tout refaire'} ${kbd('part' + p.n)}</button>
      </div>`;
    }).join('');
    $all('[data-part]', wrap).forEach((b) => b.onclick = () => startVerbs(Number(b.dataset.part)));
  }

  function startVerbs(part) {
    runSession(Verbs.buildQueue(part), 'verbes', `Verbes irréguliers — ${Verbs.PARTS[part - 1].title}`);
  }

  // Les 3 cases d'un verbe ; `visible(i)` dit si la forme i est montrée ou remplacée par "?".
  function verbFormsHTML(step, visible, foundClass) {
    const labels = ['Base', 'Prétérit', 'Participe passé'];
    return `<div class="verb-forms">${step.verb.forms.map((f, i) => {
      const shown = visible(i);
      const cls = !shown ? 'missing' : (foundClass && i !== step.shown ? 'found' : '');
      return `<div class="verb-form ${cls}"><small>${labels[i]}</small><b>${shown ? esc(f) : '?'}</b></div>`;
    }).join('')}</div>`;
  }
  function verbFrontHTML(step) {
    if (step.part === 3) {
      return `<div class="exercise-prompt">${esc(step.verb.fr)}</div>
        ${step.not.length ? `<div class="exercise-sub">(pas « ${step.not.map(esc).join(' », « ')} »)</div>` : ''}
        ${verbFormsHTML(step, () => false)}`;
    }
    return verbFormsHTML(step, (i) => step.part === 1 || i === step.shown);
  }
  function verbBackHTML(step) {
    return (step.part === 3 ? `<div class="exercise-prompt">${esc(step.verb.fr)}</div>` : '')
      + verbFormsHTML(step, () => true, step.part !== 1)
      + (step.part === 3 ? '' : `<div class="exercise-answer">${esc(step.verb.fr)}</div>`);
  }

  function openLesson(id) { App.currentLessonId = id; go('lesson-detail'); }

  // ---------------------------------------------------------------
  // NOUVELLE LEÇON
  // ---------------------------------------------------------------
  function renderNewLesson() {
    App.draft = null;
    $('#new-lesson-step-paste').hidden = false;
    $('#new-lesson-step-review').hidden = true;
    $('#new-lesson-title').value = '';
    $('#new-lesson-text').value = '';
  }

  function bindNewLessonButtons() {
    $('#btn-analyze').onclick = () => {
      const text = $('#new-lesson-text').value.trim();
      if (!text) { toast('Colle d\'abord ta leçon.'); return; }
      const title = $('#new-lesson-title').value.trim() || 'Leçon sans titre';
      const items = Analyzer.analyzeLesson(text);
      if (!items.length) { toast('Aucun élément détecté — essaie le format "mot = traduction".'); return; }
      App.draft = { title, rawText: text, items };
      $('#new-lesson-step-paste').hidden = true;
      $('#new-lesson-step-review').hidden = false;
      renderDraftReview();
    };
    $('#btn-cancel-review').onclick = () => renderNewLesson();
    $('#btn-add-manual').onclick = () => {
      App.draft.items.push(Analyzer.makeItem({ en: '', fr: '', type: 'vocab', importance: 'important' }));
      renderDraftReview();
    };
    $('#btn-save-lesson').onclick = () => {
      const valid = App.draft.items.filter((it) => it.en.trim() || it.fr.trim());
      if (!valid.length) { toast('Ajoute au moins un élément avant d\'enregistrer.'); return; }
      const lesson = { id: Store.uid('lesson'), title: App.draft.title, rawText: App.draft.rawText, createdAt: Date.now(), updatedAt: Date.now() };
      Store.addLesson(lesson);
      valid.forEach((it) => { it.lessonId = lesson.id; Store.addItem(it); });
      toast('Leçon enregistrée !');
      App.currentLessonId = lesson.id;
      go('lesson-detail');
    };
  }

  function renderDraftReview() {
    $('#review-count').textContent = App.draft.items.length;
    const groups = {};
    App.draft.items.forEach((it) => { (groups[it.type] = groups[it.type] || []).push(it); });
    const wrap = $('#review-groups');
    wrap.innerHTML = Object.keys(groups).map((type) => `
      <div class="item-group">
        <h4>${TYPE_LABEL[type] || type} (${groups[type].length})</h4>
        ${groups[type].map((it) => itemRowHTML(it, true)).join('')}
      </div>`).join('');
    bindItemRows(wrap, App.draft.items, renderDraftReview);
  }

  function itemRowHTML(it, editable) {
    const enValue = it.forms ? it.forms.join(' / ') : it.en;
    const enPlaceholder = it.forms ? 'base / prétérit / participe' : 'anglais';
    return `<div class="item-row" data-id="${it.id}">
      <span class="imp-dot">${IMPORTANCE_LABEL[it.importance] ? IMPORTANCE_LABEL[it.importance].split(' ')[0] : '🟠'}</span>
      <input class="en-field" data-field="${it.forms ? 'forms' : 'en'}" value="${esc(enValue)}" placeholder="${enPlaceholder}">
      <input class="fr-field" data-field="fr" value="${esc(it.fr)}" placeholder="français">
      <select data-field="type">${Object.keys(TYPE_LABEL).map((t) => `<option value="${t}" ${it.type===t?'selected':''}>${TYPE_LABEL[t]}</option>`).join('')}</select>
      <select data-field="importance">${Object.keys(IMPORTANCE_LABEL).map((k) => `<option value="${k}" ${it.importance===k?'selected':''}>${IMPORTANCE_LABEL[k]}</option>`).join('')}</select>
      <button class="del-btn" data-del="${it.id}" title="Supprimer">✕</button>
    </div>`;
  }

  function bindItemRows(container, itemsArr, onDelete) {
    $all('.item-row', container).forEach((row) => {
      const id = row.dataset.id;
      const item = itemsArr.find((i) => i.id === id);
      $all('[data-field]', row).forEach((field) => {
        field.addEventListener('change', () => {
          if (field.dataset.field === 'forms') {
            const parts = field.value.split('/').map((s) => s.trim()).filter(Boolean);
            item.forms = parts.length ? parts : item.forms;
            item.en = item.forms[0];
          } else {
            item[field.dataset.field] = field.value;
          }
          if (field.dataset.field === 'en' && item.en && !item.forms) {
            const v = Visuals.buildVisual(item);
            item.visual = v;
          }
          if (Store.getItem(id)) Store.updateItem(id, { en: item.en, fr: item.fr, type: item.type, importance: item.importance, forms: item.forms, visual: item.visual });
        });
      });
    });
    $all('[data-del]', container).forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.del;
        const idx = itemsArr.findIndex((i) => i.id === id);
        if (idx >= 0) itemsArr.splice(idx, 1);
        if (Store.getItem(id)) Store.deleteItem(id);
        onDelete();
      };
    });
  }

  // ---------------------------------------------------------------
  // LEÇONS
  // ---------------------------------------------------------------
  function renderLessons() {
    const lessons = Store.getLessons();
    const wrap = $('#lessons-grid');
    if (!lessons.length) { wrap.innerHTML = '<div class="empty-note">Aucune leçon. Crée-en une depuis "Nouvelle leçon".</div>'; return; }
    wrap.innerHTML = `<div class="two-col">${lessons.map((l) => {
      const pct = Stats.lessonProgress(l.id);
      const n = Store.getItemsByLesson(l.id).length;
      return `<div class="card lesson-row" data-open="${l.id}" style="cursor:pointer">
        <div><div style="font-weight:700">${esc(l.title)}</div><div class="sub">${n} élément(s)</div>
        <div class="mini-progress"><span style="width:${pct}%"></span></div></div>
        <div class="pct">${pct}%</div></div>`;
    }).join('')}</div>`;
    $all('[data-open]', wrap).forEach((el) => el.onclick = () => openLesson(el.dataset.open));
  }

  function renderLessonDetail(id) {
    const lesson = Store.getLesson(id);
    if (!lesson) { go('lessons'); return; }
    $('#detail-title').textContent = lesson.title;
    const items = Store.getItemsByLesson(id);

    $('#detail-items').innerHTML = `
      <div class="filter-row" id="detail-filter">
        <button data-f="all" class="active">Tous (${items.length})</button>
        <button data-f="essential">🔴 Essentiel (${items.filter(i=>i.importance==='essential').length})</button>
        <button data-f="important">🟠 Important (${items.filter(i=>i.importance==='important').length})</button>
        <button data-f="secondary">🟢 Secondaire (${items.filter(i=>i.importance==='secondary').length})</button>
      </div>
      <div id="detail-items-list"></div>`;
    renderDetailList(items, 'all');
    $all('#detail-filter button').forEach((b) => b.onclick = () => {
      $all('#detail-filter button').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      renderDetailList(items, b.dataset.f);
    });

    $('#chk-essential-only').checked = App.lessonFilterEssentialOnly;
    $('#chk-essential-only').onchange = (e) => { App.lessonFilterEssentialOnly = e.target.checked; };
    $('#btn-review-lesson').onclick = () => startLessonReview(id);
    $('#btn-learn-lesson').onclick = () => startLearnMode(id);
    $('#btn-test-blanc').onclick = () => startTestBlanc(id);
    $('#btn-add-item-detail').onclick = () => {
      const it = Analyzer.makeItem({ en: '', fr: '', type: 'vocab', importance: 'important' });
      it.lessonId = id;
      Store.addItem(it);
      renderLessonDetail(id);
    };
    $('#btn-delete-lesson').onclick = () => {
      if (confirm(`Supprimer la leçon "${lesson.title}" et tous ses éléments ?`)) {
        Store.deleteLesson(id);
        go('lessons');
      }
    };
  }

  function renderDetailList(items, filter) {
    const shown = filter === 'all' ? items : items.filter((i) => i.importance === filter);
    const wrap = $('#detail-items-list');
    if (!shown.length) { wrap.innerHTML = '<div class="empty-note">Rien à afficher.</div>'; return; }
    const groups = {};
    shown.forEach((it) => { (groups[it.type] = groups[it.type] || []).push(it); });
    wrap.innerHTML = Object.keys(groups).map((type) => `
      <div class="item-group"><h4>${TYPE_LABEL[type] || type}</h4>
      ${groups[type].map((it) => itemRowHTML(it, true) + masteryBadge(it)).join('')}</div>`).join('');
    bindItemRows(wrap, items, () => renderDetailList(items, filter));
  }

  function masteryBadge(it) {
    const labels = ['Nouveau', 'Reconnu', 'Mémorisé', 'Solide'];
    return `<div class="sub" style="margin:-4px 0 8px 6px">Niveau : ${labels[it.masteryLevel] || 'Nouveau'}</div>`;
  }

  // ---------------------------------------------------------------
  // MODE CONTRÔLE DEMAIN
  // ---------------------------------------------------------------
  function renderExamSetup() {
    const sel = $('#exam-lesson-select');
    const lessons = Store.getLessons();
    sel.innerHTML = `<option value="">Toutes mes leçons</option>` + lessons.map((l) => `<option value="${l.id}">${esc(l.title)}</option>`).join('');
    const wrap = $('#exam-durations');
    wrap.innerHTML = '';
    [5, 10, 20, 30, 45, 60].forEach((min) => {
      const b = document.createElement('button');
      b.className = 'btn danger';
      b.textContent = min + ' min';
      b.onclick = () => startExamSession(sel.value || null, min);
      wrap.appendChild(b);
    });
  }

  // On n'apprend jamais tout d'un coup : même en révision "générale" (pas seulement en mode
  // Apprendre), le nombre de mots jamais rencontrés introduits dans UNE session est plafonné.
  // Le reste de la session se concentre sur ce qui est déjà en cours d'apprentissage.
  function hasBeenSeen(item) {
    return SRS.SKILLS.some((k) => item.skills[k].reps > 0);
  }

  function capNewItems(ranked, targetCount) {
    const newCap = Math.max(3, Math.min(8, Math.ceil(targetCount / 3)));
    const selected = [];
    let newCount = 0;
    for (const it of ranked) {
      if (selected.length >= targetCount) break;
      const isNew = !hasBeenSeen(it);
      if (isNew && newCount >= newCap) continue; // assez de mots nouveaux pour cette session
      selected.push(it);
      if (isNew) newCount++;
    }
    return selected;
  }

  function startExamSession(lessonId, minutes) {
    const pool = lessonId ? Store.getItemsByLesson(lessonId).filter(Analyzer.isReviewable) : reviewableItems();
    if (!pool.length) { toast('Aucun élément à réviser dans cette sélection.'); return; }
    const target = Math.max(6, Math.round(minutes * 2.2));
    const ranked = pool.slice().sort((a, b) => examScore(b) - examScore(a));
    const selected = capNewItems(ranked, target);
    startSession(selected, pool, target, 'exam', `Contrôle demain (${minutes} min)`);
  }

  function examScore(it) {
    const impWeight = { essential: 3, important: 1.5, secondary: 0.5 }[it.importance] || 1;
    const diff = SRS.difficultyFactor(it);
    const recentlyWrong = SRS.SKILLS.some((k) => it.skills[k].lastResult === false && Date.now() - (it.skills[k].lastDate || 0) < 3 * 86400000) ? 2 : 0;
    return impWeight * 2 + diff * 4 + (3 - it.masteryLevel) * 0.6 + recentlyWrong;
  }

  // ---------------------------------------------------------------
  // RÉVISION NULLE ET ENNUYEUSE / RAPIDE / PAR LEÇON
  // ---------------------------------------------------------------
  function smartScore(it, now) {
    const due = SRS.nextDue(it);
    const overdue = Math.max(0, now - due) / 3600000; // heures de retard
    const impWeight = { essential: 2, important: 1, secondary: 0.4 }[it.importance] || 1;
    const diff = SRS.difficultyFactor(it);
    return overdue * 0.6 + diff * 3 + impWeight + (3 - it.masteryLevel) * 0.4;
  }

  function formatDelay(ms) {
    const min = Math.ceil(ms / 60000);
    if (min <= 1) return "moins d'une minute";
    if (min < 60) return `${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `${h} h`;
    const d = Math.round(h / 24);
    return `${d} jour${d > 1 ? 's' : ''}`;
  }

  function startSmartReview(minutes, mode) {
    // Un mot validé à répétition (niveau "solide" : plusieurs succès dans les deux sens, avec
    // des intervalles longs) n'a plus rien à faire ici — cette révision se concentre sur ce qui
    // n'est pas encore acquis, pas sur ce qu'on sait déjà par cœur.
    const notMastered = reviewableItems().filter((it) => it.masteryLevel < 3);
    if (!notMastered.length) { toast('Tout est déjà bien maîtrisé — rien à revoir ici pour l\'instant !'); return; }
    const now = Date.now();
    // On respecte le délai fixé par la note : un mot déjà vu ne revient qu'une fois arrivé à
    // échéance (sinon ✅ / 😐 / ❌ n'auraient aucun effet réel). Les mots jamais vus restent
    // proposables (en nombre limité par capNewItems).
    const pool = notMastered.filter((it) => !hasBeenSeen(it) || SRS.isDue(it, now));
    if (!pool.length) {
      const next = Math.min(...notMastered.map((it) => SRS.nextDue(it)));
      toast(`Rien à revoir pour l'instant — prochain mot dans ${formatDelay(next - now)}.`);
      return;
    }
    const ranked = pool.slice().sort((a, b) => smartScore(b, now) - smartScore(a, now));
    // Révision principale : TOUS les mots à réviser (exactement le nombre affiché dans "À faire
    // aujourd'hui"), les plus urgents d'abord. Les boutons de durée, eux, en prennent une partie.
    const target = mode === 'smart' ? ranked.length : Math.max(6, Math.round(minutes * 2.2));
    const selected = mode === 'smart' ? ranked : capNewItems(ranked, target);
    startSession(selected, pool, target, mode, mode === 'smart' ? 'Révision nulle et ennuyeuse' : `Révision rapide (${minutes} min)`);
  }

  function startLessonReview(lessonId) {
    const lesson = Store.getLesson(lessonId);
    let pool = Store.getItemsByLesson(lessonId).filter(Analyzer.isReviewable);
    if (App.lessonFilterEssentialOnly) pool = pool.filter((i) => i.importance === 'essential');
    if (!pool.length) { toast('Aucun élément révisable dans cette leçon.'); return; }
    const target = Math.max(8, Math.min(pool.length * 2, 40));
    const now = Date.now();
    const ranked = pool.slice().sort((a, b) => smartScore(b, now) - smartScore(a, now));
    const selected = capNewItems(ranked, target);
    startSession(selected, pool, target, 'lesson', lesson.title);
  }

  // ---------------------------------------------------------------
  // TEST BLANC
  // ---------------------------------------------------------------
  function startTestBlanc(lessonId) {
    const lesson = Store.getLesson(lessonId);
    const pool = Store.getItemsByLesson(lessonId).filter(Analyzer.isReviewable);
    if (pool.length < 3) { toast('Pas assez d\'éléments pour un test blanc (minimum 3).'); return; }
    const target = Math.min(20, Math.max(8, pool.length));
    startSession(Exercises.shuffle(pool).slice(0, target), pool, target, 'test', lesson.title);
  }

  // ---------------------------------------------------------------
  // MOTEUR DE SESSION GÉNÉRIQUE
  // ---------------------------------------------------------------
  function startSession(targetItems, pool, targetCount, mode, label, onEnd) {
    const queue = Exercises.buildSession(targetItems, pool.length ? pool : targetItems, targetCount);
    if (!queue.length) { toast('Pas assez de contenu pour construire une session.'); return; }
    runSession(queue, mode, label, onEnd);
  }

  function runSession(queue, mode, label, onEnd) {
    App.session = { queue, index: 0, correct: 0, total: 0, byKind: {}, byCategory: {}, mode, label, startTime: Date.now(), requeued: {}, wrongItems: [], onEnd: onEnd || null };
    go('session');
    renderSessionStep();
  }

  function categoryForKind(kind, item) {
    if (item && item.type === 'example_sentence') return 'traduction';
    if (item && (item.type === 'expression' || item.type === 'phrasal_verb')) return 'expressions';
    return 'vocabulaire';
  }

  function recordResult(step, correct, opts) {
    opts = opts || {};
    const s = App.session;
    s.total++;
    if (correct) s.correct++;
    s.byKind[step.kind] = s.byKind[step.kind] || [0, 0];
    s.byKind[step.kind][1]++;
    if (correct) s.byKind[step.kind][0]++;
    const cat = categoryForKind(step.kind, step.item);
    s.byCategory[cat] = s.byCategory[cat] || [0, 0];
    s.byCategory[cat][1]++;
    if (correct) s.byCategory[cat][0]++;

    if (step.item && step.skillName) {
      SRS.applyResult(step.item, step.skillName, correct, { hesitant: opts.hesitant });
      step.item.lastSkillUsed = step.skillName;
      step.item.history = step.item.history || [];
      step.item.history.push({ date: Date.now(), kind: step.kind, correct });
      if (step.item.history.length > 30) step.item.history.shift();
      if (step.verb) Store.saveVerb(step.item);
      else Store.markDirty();
    }
    if (!correct && step.item) s.wrongItems.push(step.item);
    // Retour dans la MÊME session selon la note : ❌ revient après ~6 autres questions, 😐 après
    // ~12, ✅ pas du tout (il attendra sa prochaine échéance, bien plus lointaine). Une seule
    // reprise par mot et par session ; on repose la même question (même sens) que celle ratée.
    const gap = !correct ? 6 : (opts.hesitant ? 12 : 0);
    if (gap && step.item && (s.requeued[step.item.id] || 0) < 1) {
      let pos = s.index + gap + Math.floor(Math.random() * 4);
      let attempts = 0;
      while (attempts < 10 && s.queue.slice(Math.max(0, pos - 3), pos + 3).some((st) => st.item && st.item.id === step.item.id)) {
        pos += 3;
        attempts++;
      }
      pos = Math.min(pos, s.queue.length);
      s.queue.splice(pos, 0, step.verb ? Object.assign({}, step) : Exercises.genFlashcard(step.item, step.direction));
      s.requeued[step.item.id] = 1;
    }
  }

  function skillNameForKind(kind, direction) {
    return direction === 'fr_en' ? 'fr_en' : 'en_fr';
  }

  function renderSessionStep() {
    const s = App.session;
    if (!s) return;
    if (s.index >= s.queue.length) { endSession(); return; }
    $('#session-index').textContent = s.index + 1;
    $('#session-total').textContent = s.queue.length;
    $('#session-progress-fill').style.width = Math.round((s.index / s.queue.length) * 100) + '%';
    const step = s.queue[s.index];
    step.skillName = skillNameForKind(step.kind, step.direction);
    const body = $('#session-body');
    body.innerHTML = '';
    const renderers = { flashcard: renderFlashcard, note: renderNote };
    (renderers[step.kind] || renderNote)(body, step);
    refreshKeyHints();
  }

  function nextStep() { App.session.index++; renderSessionStep(); }

  function kindTag(label) { return `<div class="exercise-kind-tag">${label}</div>`; }

  // --- Flashcard (seul type d'exercice) ---
  // On révèle la réponse, puis on s'auto-évalue (❌/😐/✅). Le choix reste modifiable — on peut
  // cliquer une autre pastille pour changer d'avis — tant qu'on n'a pas cliqué "Continuer",
  // qui est le seul moment où le résultat est vraiment enregistré.
  function renderFlashcard(body, step) {
    body.innerHTML = `<div class="exercise-card">
      ${kindTag(step.verb ? step.ask : '🃏 Flashcard')}
      <div id="fc-front">${step.verb ? verbFrontHTML(step) : `<div class="exercise-prompt">${esc(step.front)}</div>`}</div>
      <div id="fc-back" hidden>
        ${step.verb ? verbBackHTML(step) : `<div class="exercise-answer">${esc(step.back)}</div>`}
        ${mnemonicFor(step.item) ? `<div class="feedback-box good tip" style="background:var(--accent-soft);color:var(--accent)">⚠️ ${esc(mnemonicFor(step.item))}</div>` : ''}
        ${step.verb ? '' : usageNoteHTML(step.item)}
      </div>
      <div class="exercise-actions" id="fc-actions">
        <button class="btn primary" id="fc-reveal">Afficher la réponse ${kbd('reveal')}</button>
      </div>
    </div>`;
    $('#fc-reveal').onclick = () => {
      $('#fc-back').hidden = false;
      if (step.verb) $('#fc-front').hidden = true; // la réponse reprend le verbe en entier
      $('#fc-actions').innerHTML = `<div class="self-rate-row">
        <button data-r="no" title="Je ne savais pas">❌ ${kbd('rateWrong')}</button>
        <button data-r="mid" title="J'ai hésité">😐 ${kbd('rateMid')}</button>
        <button data-r="yes" title="Je savais">✅ ${kbd('rateRight')}</button>
      </div>
      <button class="btn primary" id="fc-continue" style="margin-top:10px" disabled>Continuer → ${kbd('continue')}</button>`;
      let selected = null;
      const rateButtons = $all('#fc-actions [data-r]');
      const continueBtn = document.getElementById('fc-continue');
      rateButtons.forEach((b) => b.onclick = () => {
        selected = b.dataset.r;
        rateButtons.forEach((x) => x.classList.toggle('picked', x === b));
        continueBtn.disabled = false;
      });
      continueBtn.onclick = () => {
        recordResult(step, selected !== 'no', { hesitant: selected === 'mid' });
        nextStep();
      };
    };
  }

  function mnemonicFor(item) {
    if (!item) return null;
    return item.mnemonicTip || (item.visual ? item.visual.mnemonic : null);
  }

  // Précision d'usage affichée au dos de la carte : une vraie phrase de la leçon si elle existe,
  // sinon un exemple généré (clairement présenté comme tel) — pour vraiment aider à retenir le
  // mot, plutôt que le gadget "découpe le mot en syllabes" qui a été supprimé.
  function usageNoteHTML(item) {
    if (!item) return '';
    const ex = Exercises.getUsageExample(item);
    if (!ex) return '';
    const label = ex.fromLesson ? '📖 Dans la leçon' : '📖 Exemple';
    return `<div class="feedback-box good tip" style="background:var(--accent-soft);color:var(--accent);text-align:center;">
      <div style="font-size:.75em;text-transform:uppercase;letter-spacing:.03em;opacity:.8;">${label}</div>
      ${esc(ex.en)}<br>${esc(ex.fr)}
    </div>`;
  }

  function speak(text) {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.9;
      global.speechSynthesis.cancel();
      global.speechSynthesis.speak(u);
    } catch (e) { /* synthèse vocale indisponible */ }
  }

  // --- Note (règle de grammaire / culture) ---
  function renderNote(body, step) {
    const it = step.item;
    const label = it && it.type === 'culture' ? '🌍 Info culturelle' : '📐 Règle importante';
    body.innerHTML = `<div class="exercise-card">
      ${kindTag(label)}
      <div class="exercise-prompt" style="font-size:1.2em">${esc(it ? it.fr : '')}</div>
      <div class="exercise-actions"><button class="btn primary" id="note-ok">J'ai compris ${kbd('continue')}</button></div>
    </div>`;
    $('#note-ok').onclick = () => { App.session.total++; App.session.correct++; nextStep(); };
  }

  // ---------------------------------------------------------------
  // FIN DE SESSION
  // ---------------------------------------------------------------
  function endSession() {
    const s = App.session;
    Store.touchDailyStreak();
    Store.logSession({
      id: Store.uid('session'), date: Date.now(), mode: s.mode, label: s.label,
      durationSec: Math.round((Date.now() - s.startTime) / 1000),
      itemCount: s.queue.length, correct: s.correct, total: s.total,
      byKind: Object.entries(s.byKind),
    });
    if (s.onEnd) { s.onEnd(s); return; }
    go('session-end');
    const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
    let html = `<div class="today-title">${esc(s.label || 'Session terminée')}</div>
      <div class="end-score">${pct}%</div>
      <div class="sub">${s.correct} / ${s.total} bonnes réponses</div>
      <div class="end-breakdown">${Object.keys(s.byKind).map((k) => {
        const [c, t] = s.byKind[k];
        return `<div class="chip">${k} : ${Math.round((c / t) * 100)}%</div>`;
      }).join('')}</div>`;
    if (s.mode === 'test') {
      const cat = s.byCategory;
      const note20 = Math.round(pct / 5 * 10) / 10;
      html += `<div class="end-score" style="font-size:1.8em">Note estimée : ${note20} / 20</div>
        <div class="end-breakdown">${Object.keys(cat).map((k) => `<div class="chip">${k} : ${Math.round(cat[k][0]/cat[k][1]*100)}%</div>`).join('')}</div>`;
      const worst = uniqueBy(s.wrongItems, (i) => i.id).slice(0, 5);
      if (worst.length) {
        html += `<div class="section-title">Voici les ${worst.length} choses à revoir en priorité :</div>
          <ul class="end-list">${worst.map((it) => `<li><b>${esc(it.en || it.fr)}</b> — ${esc(it.fr && it.en ? it.fr : '')}</li>`).join('')}</ul>`;
      }
    }
    if (s.mode === 'verbes') html += `<button class="btn primary" onclick="UI.go('verbs')">Continuer les verbes ${kbd('continue')}</button>`;
    $('#session-end-content').innerHTML = html;
  }

  function uniqueBy(arr, keyFn) {
    const seen = new Set(); const out = [];
    arr.forEach((x) => { const k = keyFn(x); if (!seen.has(k)) { seen.add(k); out.push(x); } });
    return out;
  }

  // ---------------------------------------------------------------
  // MODE APPRENDRE UNE LEÇON (depuis zéro, par groupes)
  // ---------------------------------------------------------------
  function startLearnMode(lessonId) {
    const lesson = Store.getLesson(lessonId);
    const items = Store.getItemsByLesson(lessonId).filter(Analyzer.isReviewable)
      .sort((a, b) => ({essential:0,important:1,secondary:2}[a.importance] - {essential:0,important:1,secondary:2}[b.importance]));
    if (!items.length) { toast('Aucun mot à apprendre dans cette leçon.'); return; }
    const groups = [];
    for (let i = 0; i < items.length; i += GROUP_SIZE) groups.push(items.slice(i, i + GROUP_SIZE));
    App.learn = { lessonId, lessonTitle: lesson.title, groups, groupIndex: 0, wordIndex: 0 };
    renderLearnStudy();
  }

  function renderLearnStudy() {
    go('session');
    const L = App.learn;
    const group = L.groups[L.groupIndex];
    const word = group[L.wordIndex];
    const body = $('#session-body');
    $('#session-index').textContent = L.wordIndex + 1;
    $('#session-total').textContent = group.length;
    $('#session-progress-fill').style.width = Math.round((L.wordIndex / group.length) * 100) + '%';
    const formsLabels = (word.formLabels || ['base', 'prétérit', 'participe passé']).map((l) => l.toLowerCase());
    body.innerHTML = `<div class="exercise-card">
      ${kindTag(`🎓 Apprendre — Groupe ${L.groupIndex + 1}/${L.groups.length}`)}
      <div class="exercise-emoji">${word.visual ? word.visual.emoji : '📘'}</div>
      ${word.forms
        ? `<div class="exercise-prompt" style="font-size:1.3em">${word.forms.map((f) => esc(f)).join('  →  ')}</div>
           <div class="exercise-sub">${word.forms.map((f, i) => formsLabels[i]).join(' · ')}</div>`
        : `<div class="exercise-prompt">${esc(word.en)}</div>`}
      <div class="exercise-answer">${esc(word.fr)}</div>
      <button class="speak-btn" id="learn-speak">🔊</button>
      ${mnemonicFor(word) ? `<div class="feedback-box good tip" style="background:var(--accent-soft);color:var(--accent)">⚠️ ${esc(mnemonicFor(word))}</div>` : ''}
      ${usageNoteHTML(word)}
      <div class="exercise-actions"><button class="btn primary" id="learn-next">${L.wordIndex + 1 < group.length ? 'Mot suivant →' : 'Passer au petit test →'} ${kbd('continue')}</button></div>
    </div>`;
    const speakWord = () => {
      if (word.forms) word.forms.forEach((f, i) => setTimeout(() => speak(f), i * 700));
      else speak(word.en);
    };
    $('#learn-speak').onclick = speakWord;
    speakWord();
    $('#learn-next').onclick = () => {
      L.wordIndex++;
      if (L.wordIndex < group.length) renderLearnStudy();
      else startGroupQuiz();
    };
  }

  function startGroupQuiz() {
    const L = App.learn;
    const group = L.groups[L.groupIndex];
    const previousWords = L.groups.slice(0, L.groupIndex).flat();
    const mixIn = Exercises.shuffle(previousWords).slice(0, Math.min(2, previousWords.length));
    const pool = group.concat(mixIn);
    const target = group.length + mixIn.length + 2;
    startSession(pool, pool, target, 'learn-quiz', `Groupe ${L.groupIndex + 1} — petit test`, (s) => onGroupQuizEnd(s));
  }

  function onGroupQuizEnd(s) {
    const L = App.learn;
    const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
    go('session-end');
    const passed = pct >= 70;
    let html = `<div class="today-title">Groupe ${L.groupIndex + 1} — résultat</div>
      <div class="end-score">${pct}%</div>
      <div class="sub">${passed ? '✅ Groupe validé !' : '🔁 Encore un petit effort sur ce groupe.'}</div>`;
    const btn = document.createElement('button');
    btn.className = 'btn primary';
    const hasNext = L.groupIndex + 1 < L.groups.length;
    btn.textContent = passed ? (hasNext ? 'Groupe suivant →' : 'Terminer la leçon 🎉') : 'Revoir ce groupe';
    $('#session-end-content').innerHTML = html;
    $('#session-end-content').appendChild(btn);
    btn.onclick = () => {
      if (passed && hasNext) { L.groupIndex++; L.wordIndex = 0; renderLearnStudy(); }
      else if (passed && !hasNext) { toast('Bravo, leçon terminée !'); App.learn = null; go('home'); }
      else { L.wordIndex = 0; renderLearnStudy(); }
    };
  }

  // ---------------------------------------------------------------
  // STATISTIQUES
  // ---------------------------------------------------------------
  const COMP_LABELS = { en_fr: 'Anglais → Français', fr_en: 'Français → Anglais', traduction: 'Traduction',
    vocabulaire: 'Vocabulaire', expressions: 'Expressions' };

  function renderStats() {
    const g = Stats.globalCounts();
    $('#stats-tiles').innerHTML = [
      ['Mots appris', g.learned], ['En cours', g.inProgress], ['Difficiles', g.difficult],
      ['Révisés aujourd\'hui', g.reviewedToday], ['Série de jours', Store.getSettings().streak],
      ['Sessions', Store.getSessions().length],
    ].map(([l, v]) => `<div class="stat-tile"><div class="value">${v}</div><div class="label">${l}</div></div>`).join('');

    const comp = Stats.competencyTable();
    $('#stats-competency-table').innerHTML = Object.keys(COMP_LABELS).map((k) => `<tr><td>${COMP_LABELS[k]}</td><td>${comp[k] == null ? '—' : comp[k] + '%'}</td></tr>`).join('');

    const diff = Stats.difficultWords(5);
    $('#stats-difficult-list').innerHTML = diff.length ? diff.map((d) => `<div class="diff-row"><span>${esc(d.item.en || d.item.fr.slice(0,40))}</span><span class="rate ${rateClass(d.rate)}">${d.rate}%</span></div>`).join('') : '<div class="empty-note">Pas encore de données.</div>';

    renderBarChart('#stats-chart', Stats.progressHistory(14));

    const lessons = Store.getLessons().slice(0, 4);
    $('#stats-lessons').innerHTML = lessons.length ? lessons.map((l) => {
      const pct = Stats.lessonProgress(l.id);
      return `<div class="lesson-row"><span>${esc(l.title)}</span><span class="pct">${pct}%</span></div>`;
    }).join('') : '<div class="empty-note">Aucune leçon.</div>';
  }

  // ---------------------------------------------------------------
  // RÉGLAGES
  // ---------------------------------------------------------------
  const KEYBIND_LABELS = {
    reveal: 'Afficher la réponse',
    continue: 'Continuer',
    rateWrong: '❌ Je ne savais pas',
    rateMid: '😐 J\'ai hésité',
    rateRight: '✅ Je savais',
    quit: 'Quitter / revenir',
    smart: 'Lancer la révision',
    exam: 'Contrôle demain',
    navHome: 'Accueil',
    navNew: 'Nouvelle leçon',
    navLessons: 'Leçons',
    navVerbs: 'Verbes irréguliers',
    part1: 'Verbes : exercice 1',
    part2: 'Verbes : exercice 2',
    part3: 'Verbes : exercice 3',
    navStats: 'Stats',
    navSettings: 'Réglages',
  };
  const DEFAULT_KEYBINDS = { reveal: ' ', continue: 'Enter', rateWrong: '1', rateMid: '2', rateRight: '3', quit: 'Escape',
    smart: 'r', exam: 'c', navHome: 'a', navNew: 'n', navLessons: 'l', navVerbs: 'v', part1: '1', part2: '2', part3: '3',
    navStats: 's', navSettings: 'g' };
  const NAV_KEYS = { navHome: 'home', navNew: 'new-lesson', navLessons: 'lessons', navVerbs: 'verbs', navStats: 'stats',
    navSettings: 'settings', exam: 'exam-setup' };

  function keybinds() { return Object.assign({}, DEFAULT_KEYBINDS, Store.getSettings().keybinds || {}); }

  // Petite touche affichée sur un bouton ; refreshKeyHints() met à jour celles écrites dans index.html.
  function kbd(action) { return `<kbd data-kb="${action}">${esc(keyDisplayName(keybinds()[action]))}</kbd>`; }
  function refreshKeyHints() {
    const kb = keybinds();
    $all('kbd[data-kb]').forEach((el) => { el.textContent = keyDisplayName(kb[el.dataset.kb]); });
  }

  function keyDisplayName(k) {
    if (!k) return '—';
    if (k === ' ') return 'Espace';
    if (k === 'Enter') return 'Entrée';
    if (k === 'Escape') return 'Échap';
    if (k.length === 1) return k.toUpperCase();
    return k;
  }

  function renderKeybindsSettings() {
    const kb = keybinds();
    const wrap = $('#keybinds-list');
    if (!wrap) return;
    wrap.innerHTML = Object.keys(KEYBIND_LABELS).map((action) => `
      <div class="keybind-row">
        <span>${esc(KEYBIND_LABELS[action])}</span>
        <button class="btn small keybind-key" data-action="${action}">${esc(keyDisplayName(kb[action]))}</button>
      </div>`).join('');
    $all('.keybind-key', wrap).forEach((btn) => {
      btn.onclick = () => {
        const action = btn.dataset.action;
        const original = btn.textContent;
        btn.textContent = 'Appuie sur une touche';
        const capture = (e) => {
          e.preventDefault();
          e.stopPropagation();
          document.removeEventListener('keydown', capture, true);
          if (e.key !== 'Escape') {
            Store.updateSettings({ keybinds: Object.assign({}, Store.getSettings().keybinds, { [action]: digitOf(e) || e.key }) });
          }
          renderKeybindsSettings();
          refreshKeyHints();
        };
        document.addEventListener('keydown', capture, true);
      };
    });
  }

  // Multiplicateur d'intervalle de répétition espacée (comme Anki) : >1 espace davantage les
  // révisions, <1 les rapproche. Lu directement par SRS.applyResult à chaque réponse.
  function renderIntervalMultiplierSetting() {
    const input = $('#interval-multiplier');
    const label = $('#interval-multiplier-value');
    if (!input) return;
    const current = Store.getSettings().intervalMultiplier || 1;
    input.value = current;
    label.textContent = current.toFixed(2).replace(/\.?0+$/, '') + '×';
    input.oninput = () => {
      const v = parseFloat(input.value);
      label.textContent = v.toFixed(2).replace(/\.?0+$/, '') + '×';
      Store.updateSettings({ intervalMultiplier: v });
    };
  }

  function renderSettingsScreen() {
    renderKeybindsSettings();
    renderIntervalMultiplierSetting();
  }

  // Sur un clavier français, la rangée du haut donne "&", "é", '"'... sans Maj : on lit donc la
  // touche physique pour que "1", "2", "3" marchent aussi sans pavé numérique.
  function digitOf(e) { const m = /^Digit(\d)$/.exec(e.code || ''); return m ? m[1] : null; }
  function matchesKey(e, bound) {
    if (!bound) return false;
    return e.key.toLowerCase() === bound.toLowerCase() || digitOf(e) === bound;
  }

  function bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '')) return;
      const kb = keybinds();
      const active = $('.screen.active');
      const screen = active ? active.id.replace('screen-', '') : '';
      const press = (action, btn) => {
        if (!btn || !matchesKey(e, kb[action])) return false;
        e.preventDefault();
        btn.click();
        return true;
      };
      if (screen === 'session') {
        const rate = $all('.self-rate-row button');
        return press('quit', $('#btn-quit-session')) || press('reveal', $('#fc-reveal'))
          || press('rateWrong', rate[0]) || press('rateMid', rate[1]) || press('rateRight', rate[2])
          || press('continue', $('#session-body .btn.primary'));
      }
      if (screen === 'session-end' && press('continue', $('#screen-session-end .btn.primary'))) return;
      if (screen === 'verbs' && [1, 2, 3].some((n) => press('part' + n, $(`[data-part="${n}"]`)))) return;
      if (matchesKey(e, kb.quit) && screen !== 'home') { e.preventDefault(); go('home'); return; }
      if (matchesKey(e, kb.smart)) { e.preventDefault(); startSmartReview(null, 'smart'); return; }
      const nav = Object.keys(NAV_KEYS).find((a) => matchesKey(e, kb[a]));
      if (nav) { e.preventDefault(); go(NAV_KEYS[nav]); }
    });
  }

  function bindSettings() {
    $('#btn-export').onclick = () => {
      const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'revision-anglais-export.json';
      a.click();
    };
    $('#btn-reset-keybinds').onclick = () => {
      Store.updateSettings({ keybinds: {} });
      renderKeybindsSettings();
      refreshKeyHints();
      toast('Raccourcis réinitialisés.');
    };
    $('#btn-reset').onclick = () => {
      if (confirm('Tout supprimer (leçons, progression, statistiques) ? Cette action est irréversible.')) {
        Store.resetAll();
        toast('Données réinitialisées.');
        go('home');
      }
    };
  }

  // ---------------------------------------------------------------
  // INIT
  // ---------------------------------------------------------------
  function init() {
    $all('#main-nav button').forEach((b) => b.onclick = () => go(b.dataset.nav));
    $('#btn-quit-session').onclick = () => { if (confirm('Quitter la session en cours ?')) { const verbs = App.session && App.session.mode === 'verbes'; App.session = null; go(verbs ? 'verbs' : 'home'); } };
    bindNewLessonButtons();
    bindSettings();
    bindKeyboardShortcuts();
    Store.touchDailyStreak();
    go('home');
  }

  global.UI = { go, init, App };
})(window);
