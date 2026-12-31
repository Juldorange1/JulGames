// Mode "Verbes irréguliers" : 3 exercices, toujours en flashcards auto-évaluées.
//   1. les 3 formes anglaises -> la traduction
//   2. une seule des 3 formes (à sa place) -> les deux autres + la traduction
//   3. le français -> les 3 formes
// Chaque verbe a une répétition espacée séparée par exercice, rangée dans Store.getVerbs() et
// PAS dans les items des leçons : sinon les ~130 verbes envahiraient la révision principale.
(function (global) {
  'use strict';

  const SKILL = 'en_fr'; // une seule compétence utilisée par fiche : l'exercice lui-même

  // Verbes de base absents de WordFamilies.VERB_LIST : là-bas, "was", "had" ou "said" feraient
  // détecter un verbe à apprendre dans presque toutes les leçons.
  const EXTRA_VERBS = [
    ['be','was / were','been','être'], ['have','had','had','avoir'], ['do','did','done','faire'],
    ['say','said','said','dire'], ['learn','learnt','learnt','apprendre'], ['ring','rang','rung','sonner'],
    ['beat','beat','beaten','battre'], ['smell','smelt','smelt','sentir (une odeur)'], ['spell','spelt','spelt','épeler'],
    ['bear','bore','borne','supporter'], ['bleed','bled','bled','saigner'], ['mistake','mistook','mistaken','confondre / se tromper'],
  ];
  const VERBS = EXTRA_VERBS.slice(0, 4).concat(WordFamilies.VERB_LIST, EXTRA_VERBS.slice(4))
    .map((t) => ({ base: t[0], forms: t.slice(0, 3), fr: t[3] }));

  const PARTS = [
    { n: 1, title: 'Trouver le français', desc: 'On te donne les 3 formes, tu trouves la traduction.',
      ask: 'Que veut dire ce verbe ?', from: 'run → ran → run', to: 'courir' },
    { n: 2, title: 'Compléter le verbe', desc: 'On te donne 1 forme, tu trouves les 2 autres et la traduction.',
      ask: 'Trouve les 2 autres formes et la traduction', from: '? → ran → ?', to: 'run → ran → run, courir' },
    { n: 3, title: 'Trouver les 3 formes', desc: 'On te donne le français, tu trouves les 3 formes en anglais.',
      ask: 'Trouve les 3 formes en anglais', from: 'courir', to: 'run → ran → run' },
  ];

  function senses(fr) { return fr.replace(/\([^)]*\)/g, '').split('/').map((s) => s.trim()).filter(Boolean); }

  // Plusieurs verbes peuvent avoir le même sens (hit / strike = frapper) : on précise lesquels
  // ne sont pas attendus, sinon la question en français a plusieurs bonnes réponses.
  function sameMeaning(verb) {
    const mine = senses(verb.fr);
    return VERBS.filter((v) => v !== verb && senses(v.fr).some((s) => mine.includes(s))).map((v) => v.base);
  }

  function card(verb, part) {
    const id = `verbe${part}:${verb.base}`;
    return Store.getVerbs()[id] || { id, en: verb.forms.join(' → '), fr: verb.fr, type: 'irregular_verb',
      skills: SRS.newSrsState(), masteryLevel: 0, history: [] };
  }
  function isSeen(c) { return c.skills[SKILL].reps > 0; }
  function isDue(c) { return !isSeen(c) || c.skills[SKILL].due <= Date.now(); }

  function progress(part) {
    const cards = VERBS.map((v) => card(v, part));
    return { total: cards.length, due: cards.filter(isDue).length,
      known: cards.filter((c) => c.skills[SKILL].lastResult === true).length };
  }

  function makeStep(verb, part) {
    const step = { kind: 'flashcard', verb, part, item: card(verb, part), direction: SKILL, ask: PARTS[part - 1].ask };
    if (part === 2) step.shown = Math.floor(Math.random() * 3);
    if (part === 3) step.not = sameMeaning(verb);
    return step;
  }

  // Tous les verbes à réviser de cet exercice (ou tous les verbes si rien n'est à revoir) :
  // d'abord ceux déjà vus arrivés à échéance, puis les nouveaux, les plus courants en premier.
  function buildQueue(part) {
    let pool = VERBS.filter((v) => isDue(card(v, part)));
    if (!pool.length) pool = VERBS.slice();
    const seen = pool.filter((v) => isSeen(card(v, part)));
    const fresh = pool.filter((v) => !isSeen(card(v, part)));
    const queue = Exercises.shuffle(seen);
    for (let i = 0; i < fresh.length; i += 10) queue.push(...Exercises.shuffle(fresh.slice(i, i + 10)));
    return queue.map((v) => makeStep(v, part));
  }

  global.Verbs = { VERBS, PARTS, progress, buildQueue };
})(window);
