/**
 * The landing page and the course's own pages: the course (its five grades),
 * each grade, and the songs. What they list is the course's (courseData.ts),
 * what they say is publicWords.ts and courseWords.ts, the music is drawn by
 * the lessons' own code (notation.tsx) and the pictures are the app's
 * (pictures.ts). render.ts puts the frame round them.
 */
import { htmlLangFor } from '../i18n/language';
import type { SongId } from '../studio/front/course';
import { BAR_CHOICES, MAX_TEMPO, MIN_TEMPO } from '../state/metronomeSave';
import { appDoorUrl, appLessonUrl, appLevelUrl, appSongUrl, ORIGIN, sitePath } from './addresses';
import { appText, SITE_LANGS, type SiteLang } from './content';
import { countsOf, exercisesOf, GRADES, partsOf, PLAYED, said, songsOf, type Grade, type Listed } from './courseData';
import { LESSON_LINES, SKILL_LINES } from './courseWords';
import { esc } from './html';
import { drawings } from './notation';
import { TYPESET } from './origins';
import { DENSITY, PICTURES, pictureSrc, type PictureId } from './pictures';
import { fill, PUBLIC_WORDS } from './publicWords';
import { newText } from './strings';

export interface Built {
  main: string;
  title: string;
  description: string;
  jsonLd: unknown;
}

export const button = (href: string, label: string) => `<p class="open"><a class="button" href="${esc(href)}">${esc(label)}</a></p>`;
const link = (href: string, label: string) => `<a href="${esc(href)}">${esc(label)}</a>`;
const quoted = (lang: SiteLang, text: string) => (lang === 'en' ? `“${text}”` : `«${text}»`);

// ─── Pictures and music ────────────────────────────────────────────────────

/** Where the drawings of the first bars are written (scripts/pages/build.ts). */
export const NOTATION_DIR = '/notation/';
export const DRAWN = drawings();
export const notationSrc = (id: SongId) => `${NOTATION_DIR}${id}.svg`;

/** The first bars of a song; loaded when they come near the screen. */
function bars(lang: SiteLang, id: SongId, name: string): string {
  const { width, height } = DRAWN.get(id)!;
  return `<span class="score"><img src="${notationSrc(id)}" width="${width}" height="${height}" alt="${esc(fill(PUBLIC_WORDS[lang].bars, { name }))}" loading="lazy" decoding="async"></span>`;
}

const size = (id: PictureId) => `width="${PICTURES[id].width}" height="${PICTURES[id].height}"`;
/** A picture of the app, by day or by night as the page is; `wide` instead of it where there is room for two columns. */
function picture(lang: SiteLang, id: PictureId, alt: string, { wide, first }: { wide?: PictureId; first?: boolean } = {}): string {
  const source = (of: PictureId, scheme: 'day' | 'night', media: string) => `<source media="${media}" srcset="${pictureSrc(of, lang, scheme)} ${DENSITY}x" ${size(of)}>`;
  const night = 'screen and (prefers-color-scheme: dark)';
  const room = '(min-width: 900px)';
  return `<picture class="shot">${wide ? source(wide, 'night', `${night} and ${room}`) + source(wide, 'day', room) : ''}${source(id, 'night', night)}<img src="${pictureSrc(id, lang, 'day')}" ${size(id)} alt="${esc(alt)}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
}

// ─── The landing page ──────────────────────────────────────────────────────

/** One piece of each grade, shown on the landing page. */
const SAMPLES: Record<Grade, SongId> = { 1: 'joy', 2: 'hands-cuckoo', 3: 'thumb-andante', 4: 'hands-elise', 5: 'hands-chopin' };
const LIST_LOCALE: Record<SiteLang, string> = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' };

/** The five grades: what is done by the end of each, and one of its pieces. */
function gradeList(lang: SiteLang): string {
  const w = PUBLIC_WORDS[lang];
  const songs = new Map(songsOf(lang).map((song) => [song.id, song]));
  const items = GRADES.map((grade) => {
    const { id, name } = songs.get(SAMPLES[grade])!;
    return `<li>
<span class="n" aria-hidden="true">${grade}</span>
<div class="what">
<h3>${esc(fill(w.grade, { n: grade }))}</h3>
<ul>
${partsOf(grade).map((part) => `<li>${esc(said(lang, part.end))}</li>`).join('\n')}
</ul>
<p>${link(sitePath.grade(lang, grade), fill(w.seeGrade, { n: grade }))}</p>
</div>
<figure>${bars(lang, id, name)}<figcaption>${esc(name)}</figcaption></figure>
</li>`;
  });
  return `<ol class="grades">\n${items.join('\n')}\n</ol>`;
}

/** A line of the landing page's list of tools: the name in bold, no colon, then the sentence (a sentence that opens on that same name and a colon loses them). */
function labelled(name: string, text: string): string {
  const own = `${name}: `;
  let rest = text;
  if (text.startsWith(own)) {
    rest = text.slice(own.length);
    rest = rest.charAt(0).toLocaleUpperCase() + rest.slice(1);
  } else if (/^[^:]{1,20}: /.test(text)) {
    throw new Error(`site: "${text}" opens on a label that is not "${name}"`);
  }
  return `<li><strong>${esc(name)}</strong> ${esc(rest)}</li>`;
}

export function landingMain(lang: SiteLang, { lessons, words }: { lessons: number; words: number }): Built {
  const w = PUBLIC_WORDS[lang];
  const t = (k: string, v?: Record<string, string | number>) => appText(lang, k, v);
  const pictures = ['one', 'answer', 'beat'] as const;
  const way = (title: string, text: string, href: string, label: string) => `<li><h3>${esc(title)}</h3><p>${esc(text)}</p><p>${link(href, label)}</p></li>`;
  const listed = (href: string, title: string, line: string) => `<li><a href="${esc(href)}"><span class="lt">${esc(title)}</span><span class="ls">${esc(line)}</span></a></li>`;
  const choices = new Intl.ListFormat(LIST_LOCALE[lang], { type: 'disjunction' }).format(BAR_CHOICES.map(String));
  const main = `<section class="first">
<div>
<h1 class="hero">${esc(w.h1)}</h1>
<p class="sub">${esc(w.sub)}</p>
${button(appLessonUrl(lang, 'tune'), w.start)}
<p class="facts">${esc(w.facts)}</p>
</div>
${picture(lang, 'hero', w.heroAlt, { wide: 'wide', first: true })}
</section>
<section aria-labelledby="teaches">
<h2 id="teaches">${esc(w.teaches)}</h2>
<ol class="steps">
${w.steps.map(({ title, text, alt }, i) => `<li><h3>${esc(title)}</h3><p>${esc(text)}</p>${picture(lang, pictures[i], alt)}</li>`).join('\n')}
</ol>
</section>
<section aria-labelledby="grades">
<h2 id="grades">${esc(w.grades)}</h2>
<p class="lead">${esc(fill(w.gradesLine, countsOf()))}</p>
${gradeList(lang)}
</section>
<section aria-labelledby="instruments">
<h2 id="instruments">${esc(w.instruments)}</h2>
<p class="lead">${esc(w.instrumentsLine)}</p>
<div class="pair">
<figure>${picture(lang, 'piano', w.pianoAlt)}<figcaption>${esc(w.piano)}</figcaption></figure>
<figure>${picture(lang, 'guitar', w.guitarAlt)}<figcaption>${esc(w.guitar)}</figcaption></figure>
</div>
<h3 class="own">${esc(w.own)}</h3>
<dl class="pair">
${w.ownLines.map(({ title, text }) => `<div><dt>${esc(title)}</dt><dd>${esc(text)}</dd></div>`).join('\n')}
</dl>
</section>
<section aria-labelledby="begin">
<h2 id="begin">${esc(w.begin)}</h2>
<ul class="ways">
${way(w.never.title, w.never.text, appLessonUrl(lang, 'tune'), w.start)}
${way(w.byEar.title, w.byEar.text, appLessonUrl(lang, 'staff'), w.byEar.link)}
${way(w.back.title, w.back.text, appLevelUrl(lang), w.back.link)}
${way(w.teacher.title, w.teacher.text, sitePath.songs(lang), w.teacher.link)}
</ul>
</section>
<section aria-labelledby="limits">
<h2 id="limits">${esc(w.limits)}</h2>
<ul class="limits">
${w.limitLines.map((line) => `<li>${esc(line)}</li>`).join('\n')}
</ul>
</section>
<section aria-labelledby="questions">
<h2 id="questions">${esc(w.questions)}</h2>
<dl class="faq">
${w.faq.map(({ title, text }) => `<div><dt>${esc(title)}</dt><dd>${esc(text)}</dd></div>`).join('\n')}
</dl>
</section>
<section class="last">
<p>${esc(w.last)}</p>
${button(appLessonUrl(lang, 'tune'), w.start)}
</section>
<section aria-labelledby="more">
<h2 id="more">${esc(w.more)}</h2>
<ul class="lessons">
${listed(sitePath.songs(lang), w.songsLink, fill(w.songsLead, countsOf()))}
${listed(sitePath.index(lang), w.library, fill(w.libraryLead, { count: lessons }))}
${listed(sitePath.glossary(lang), newText(lang, 'wordsTitle'), newText(lang, 'wordsLead', { count: words }))}
${listed(appDoorUrl(lang, 'theory'), t('start.door.theory.title'), t('start.door.theory.line'))}
</ul>
<ul class="inside">
${labelled(newText(lang, 'quiz'), newText(lang, 'quizLine'))}
${labelled(t('tunerEntry.menuItem'), t('tuner.why'))}
${labelled(t('metronomeToolEntry.menuItem'), newText(lang, 'metronome', { min: MIN_TEMPO, max: MAX_TEMPO, bars: choices }))}
</ul>
</section>`;
  const description = `${w.h1} ${w.sub.charAt(0).toLocaleLowerCase()}${w.sub.slice(1)} ${w.facts}`;
  return {
    main,
    title: w.landingTitle,
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Fermatina',
      url: `${ORIGIN}/`,
      description,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
      inLanguage: SITE_LANGS.map(htmlLangFor),
      subjectOf: {
        '@type': 'FAQPage',
        url: `${ORIGIN}${sitePath.landing(lang)}#questions`,
        inLanguage: htmlLangFor(lang),
        mainEntity: w.faq.map(({ title, text }) => ({ '@type': 'Question', name: title, acceptedAnswer: { '@type': 'Answer', text } })),
      },
    },
  };
}

// ─── The course and its grades ─────────────────────────────────────────────

const course = (lang: SiteLang) => ({ '@type': 'Course', name: PUBLIC_WORDS[lang].course, url: `${ORIGIN}${sitePath.course(lang)}`, inLanguage: htmlLangFor(lang) });

export function courseMain(lang: SiteLang, lessons: number): Built {
  const w = PUBLIC_WORDS[lang];
  const description = `${fill(w.courseLead, countsOf())} ${w.facts}`;
  return {
    main: `<h1>${esc(w.grades)}</h1>
<p class="lead">${esc(fill(w.courseLead, countsOf()))}</p>
${button(appLessonUrl(lang, 'tune'), w.start)}
${gradeList(lang)}
<ul class="lessons more">
<li><a href="${sitePath.songs(lang)}"><span class="lt">${esc(w.songsLink)}</span><span class="ls">${esc(fill(w.songsLead, countsOf()))}</span></a></li>
<li><a href="${sitePath.index(lang)}"><span class="lt">${esc(w.library)}</span><span class="ls">${esc(fill(w.libraryLead, { count: lessons }))}</span></a></li>
</ul>`,
    title: w.courseTitle,
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      ...course(lang),
      description,
      isAccessibleForFree: true,
      provider: { '@type': 'Organization', name: 'Fermatina', url: `${ORIGIN}/` },
      hasPart: GRADES.map((grade) => ({ '@type': 'LearningResource', name: fill(w.grade, { n: grade }), url: `${ORIGIN}${sitePath.grade(lang, grade)}` })),
    },
  };
}

/** The songs of a grade or of the whole course, by what they are played on. */
const byPlayed = (songs: readonly Listed[]) => PLAYED.map((played) => ({ played, songs: songs.filter((song) => song.played === played) })).filter((group) => group.songs.length);
const partOf = ({ part }: Listed) => (part ? ` <span class="part">${esc(part)}</span>` : '');

export function gradeMain(lang: SiteLang, grade: Grade): Built {
  const w = PUBLIC_WORDS[lang];
  const name = fill(w.grade, { n: grade });
  const counts = countsOf(grade);
  const parts = partsOf(grade);
  const lead = fill(w.gradeLead, counts);
  const starting = parts[0].lessons[0].open;
  const pager = (to: number, rel: 'prev' | 'next', label: string) =>
    (GRADES as readonly number[]).includes(to) ? `<a class="${rel}" rel="${rel}" href="${sitePath.grade(lang, to as Grade)}"><span class="pl">${esc(label)}</span><span class="pt">${esc(fill(w.grade, { n: to }))}</span></a>` : '';
  const main = `<nav class="crumbs" aria-label="${esc(appText(lang, 'learn.breadcrumb'))}"><ol>
<li>${link(sitePath.course(lang), w.course)}</li>
</ol></nav>
<h1>${esc(name)}</h1>
<p class="lead">${esc(lead)}</p>
${button(appLessonUrl(lang, starting), grade === 1 ? w.start : fill(w.startGrade, { n: grade }))}
<div class="parts">
${parts
  .map(
    (part, i) => `<section aria-labelledby="part-${i + 1}">
<h2 id="part-${i + 1}">${esc(said(lang, part.name))}</h2>
<p class="end">${esc(w.atEnd)} ${esc(said(lang, part.end).charAt(0).toLocaleLowerCase() + said(lang, part.end).slice(1))}.</p>
<ol class="lessons">
${part.lessons.map((lesson) => `<li><a href="${esc(appLessonUrl(lang, lesson.open))}"><span class="lt">${esc(said(lang, lesson.name))}</span><span class="ls">${esc(said(lang, LESSON_LINES[lesson.open as keyof typeof LESSON_LINES]))}</span></a></li>`).join('\n')}
</ol>
</section>`,
  )
  .join('\n')}
</div>
<section aria-labelledby="exercises">
<h2 id="exercises">${esc(w.exercises)}</h2>
<div class="skills">
${exercisesOf(grade, lang)
  .map(({ id, name: skill, steps }) => `<section><h3>${esc(skill)}</h3>${SKILL_LINES[id] ? `<p>${esc(said(lang, SKILL_LINES[id]))}</p>` : ''}<ul>${steps.map((step) => `<li>${esc(step)}</li>`).join('')}</ul></section>`)
  .join('\n')}
</div>
</section>
<section aria-labelledby="pieces">
<h2 id="pieces">${esc(w.pieces)}</h2>
<div class="repertoire">
${byPlayed(songsOf(lang).filter((song) => song.grade === grade))
  .map(({ played, songs }) => `<section class="${played}"><h3>${esc(w.played[played])}</h3><ul class="lessons">${songs.map((song) => `<li><a href="${esc(appSongUrl(lang, song.id))}"><span class="lt">${esc(song.name)}</span>${partOf(song)}<span class="ls">${esc(song.origin)}</span></a></li>`).join('')}</ul></section>`)
  .join('\n')}
</div>
<p class="see">${link(`${sitePath.songs(lang)}#grade-${grade}`, w.hearSee)}</p>
</section>
<nav class="pager" aria-label="${esc(w.grades)}">
${pager(grade - 1, 'prev', appText(lang, 'common.previous'))}
${pager(grade + 1, 'next', appText(lang, 'tracks.next'))}
</nav>`;
  return {
    main,
    title: fill(w.gradeTitle, { n: grade, ...counts }),
    description: `${name}. ${lead} ${parts.map((part) => `${said(lang, part.end)}.`).join(' ')}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name,
      description: lead,
      url: `${ORIGIN}${sitePath.grade(lang, grade)}`,
      inLanguage: htmlLangFor(lang),
      isAccessibleForFree: true,
      learningResourceType: 'course part',
      educationalLevel: name,
      teaches: parts.map((part) => said(lang, part.end)),
      isPartOf: course(lang),
    },
  };
}

// ─── The songs ─────────────────────────────────────────────────────────────

export function songsMain(lang: SiteLang): Built {
  const w = PUBLIC_WORDS[lang];
  const songs = songsOf(lang);
  const names = new Map(songs.map((song) => [song.id, song.name]));
  const lead = fill(w.songsLead, countsOf());
  const url = `${ORIGIN}${sitePath.songs(lang)}`;
  const item = (song: Listed) => `<li id="${song.id}"><a href="${esc(appSongUrl(lang, song.id))}">${bars(lang, song.id, song.name)}<span class="name">${esc(song.name)}</span>${partOf(song)}</a><p class="from">${esc(song.origin)}</p></li>`;
  const main = `<h1>${esc(w.songsH1)}</h1>
<p class="lead">${esc(lead)}</p>
<nav aria-label="${esc(w.grades)}"><ul class="toc">
${GRADES.map((grade) => `<li><a href="#grade-${grade}">${esc(fill(w.grade, { n: grade }))}</a></li>`).join('\n')}
<li><a href="#free">${esc(w.free)}</a></li>
</ul></nav>
${GRADES.map(
  (grade) => `<section id="grade-${grade}" class="level">
<h2>${esc(fill(w.grade, { n: grade }))}</h2>
${byPlayed(songs.filter((song) => song.grade === grade))
  .map((group) => `<h3>${esc(w.played[group.played])}</h3>\n<ul class="tunes">\n${group.songs.map(item).join('\n')}\n</ul>`)
  .join('\n')}
</section>`,
).join('\n')}
<section id="free" class="level">
<h2>${esc(w.free)}</h2>
${w.freeLines.map((line) => `<p>${esc(line)}</p>`).join('\n')}
<ul class="credits">
${TYPESET.map(({ by, licence, of }) => `<li>${esc(fill(w.typeset, { by, licence, of: of.map((id) => quoted(lang, names.get(id)!)).join(', ') }))}</li>`).join('\n')}
</ul>
</section>`;
  return {
    main,
    title: w.songsTitle,
    description: `${w.songsH1}. ${lead}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: w.songsH1,
      description: lead,
      url,
      inLanguage: htmlLangFor(lang),
      isAccessibleForFree: true,
      isPartOf: course(lang),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: songs.length,
        itemListElement: songs.map((song, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'MusicComposition', name: song.name, url: `${url}#${song.id}`, ...(song.composer && { composer: { '@type': 'Person', name: song.composer } }) },
        })),
      },
    },
  };
}
