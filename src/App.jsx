import { useCallback, useEffect, useRef, useState } from 'react';
import { APPS, DISCIPLINES, SITE, SKILLS, STORY, WORK } from './data/content';
import { startStudio } from './engine/studio';
import BookView from './components/BookView';

/* Full-screen multi-color brush painted hover illustrations for "What I Do With Code" (desktop hover) */
function CraftHoverArt({ kind }) {
  if (!kind) return null;

  if (kind === 'web') {
    return (
      <svg className="craft-art-svg" viewBox="0 0 1200 720" aria-hidden="true">
        {/* Sweeping multi-color studio background strokes */}
        <path className="brush-stroke d1" d="M60 590 C 320 530, 820 640, 1140 560" stroke="rgba(255, 194, 14, 0.24)" strokeWidth="64" />
        <path className="brush-stroke d1" d="M110 130 C 420 80, 790 160, 1100 105" stroke="rgba(62, 99, 255, 0.14)" strokeWidth="48" />
        <path className="brush-stroke d2" d="M980 510 C 1060 470, 1110 510, 1155 480" stroke="#D22B66" strokeWidth="22" />

        {/* Desktop rectangular browser frame (multi-color layered brush outline) */}
        <path className="brush-stroke d1" d="M150 92 C 450 82, 760 88, 1050 92 C 1060 260, 1058 440, 1050 612 C 750 622, 440 618, 150 612 C 142 440, 144 260, 150 92 Z" stroke="#1C2FD0" strokeWidth="15" fill="rgba(255,255,255,0.92)" />
        <path className="brush-stroke d2" d="M158 100 C 450 92, 760 96, 1042 100" stroke="#3E63FF" strokeWidth="6" />
        {/* Top browser bar & traffic-light paint dabs */}
        <path className="brush-stroke d2" d="M154 176 C 450 168, 760 180, 1046 172" stroke="#101A86" strokeWidth="10" />
        <circle className="brush-dot d2" cx="206" cy="134" r="14" fill="#E5391B" />
        <circle className="brush-dot d2" cx="248" cy="134" r="14" fill="#FFC20E" />
        <circle className="brush-dot d2" cx="290" cy="134" r="14" fill="#0B7F5C" />
        <path className="brush-stroke d2" d="M350 134 C 520 128, 700 138, 860 132" stroke="rgba(28, 47, 208, 0.22)" strokeWidth="16" />

        {/* Hero Left: classic rectangular painted image frame */}
        <path className="brush-stroke d2" d="M204 226 C 325 218, 450 222, 566 226 C 572 340, 570 450, 566 558 C 446 564, 324 562, 204 558 C 198 446, 200 338, 204 226 Z" stroke="#1C2FD0" strokeWidth="12" fill="rgba(255, 194, 14, 0.18)" />
        <path className="brush-stroke d3" d="M228 518 L 328 386 L 414 456 L 524 316" stroke="#E5391B" strokeWidth="14" />
        <path className="brush-stroke d3" d="M236 524 L 330 398 L 414 466 L 520 330" stroke="#FF8A12" strokeWidth="6" />
        <circle className="brush-dot d3" cx="288" cy="306" r="26" fill="#FFC20E" />
        <circle className="brush-dot d3" cx="288" cy="306" r="12" fill="#FFDE45" />

        {/* Hero Right: half-width line + full-width line + supporting stroke + CTA button */}
        <path className="brush-stroke d3" d="M626 270 C 700 262, 776 272, 838 266" stroke="#1C2FD0" strokeWidth="28" />
        <path className="brush-stroke d3" d="M632 266 C 702 260, 774 268, 832 264" stroke="#3E63FF" strokeWidth="10" />
        <path className="brush-stroke d3" d="M626 350 C 745 340, 875 356, 992 346" stroke="#6432C4" strokeWidth="24" />
        <path className="brush-stroke d3" d="M632 346 C 745 338, 872 352, 986 344" stroke="#D22B66" strokeWidth="8" />
        <path className="brush-stroke d4" d="M626 420 C 740 414, 860 424, 964 418" stroke="rgba(20, 19, 26, 0.28)" strokeWidth="14" />
        <path className="brush-stroke d4" d="M626 460 C 710 456, 800 462, 886 458" stroke="rgba(20, 19, 26, 0.2)" strokeWidth="12" />
        {/* Painted CTA pill */}
        <path className="brush-stroke d4" d="M634 528 C 702 520, 770 528, 834 524" stroke="#FFC20E" strokeWidth="36" />
        <path className="brush-stroke d4" d="M652 527 L 814 525" stroke="#14131A" strokeWidth="8" />
      </svg>
    );
  }

  if (kind === 'mobile') {
    return (
      <svg className="craft-art-svg" viewBox="0 0 1200 720" aria-hidden="true">
        {/* Multi-color sweeping background brush strokes */}
        <path className="brush-stroke d1" d="M120 260 C 260 220, 340 290, 410 250" stroke="rgba(11, 127, 92, 0.22)" strokeWidth="52" />
        <path className="brush-stroke d1" d="M770 460 C 890 420, 990 490, 1110 440" stroke="rgba(255, 194, 14, 0.3)" strokeWidth="54" />
        <path className="brush-stroke d2" d="M170 490 C 250 470, 310 505, 375 480" stroke="#D22B66" strokeWidth="22" />
        <path className="brush-stroke d2" d="M810 210 C 890 190, 960 225, 1045 205" stroke="#3E63FF" strokeWidth="20" />

        {/* 9:16 vertical phone rectangle (350 x 622 aspect 9:16) */}
        <path className="brush-stroke d1" d="M425 48 C 540 40, 660 40, 775 48 C 786 245, 786 475, 775 670 C 660 678, 540 678, 425 670 C 414 475, 414 245, 425 48 Z" stroke="#0B7F5C" strokeWidth="16" fill="rgba(255,255,255,0.95)" />
        <path className="brush-stroke d2" d="M434 56 C 542 49, 658 49, 766 56" stroke="#1C2FD0" strokeWidth="7" />
        {/* Speaker notch */}
        <path className="brush-stroke d2" d="M548 86 L 652 86" stroke="#14131A" strokeWidth="11" />
        {/* Hero banner inside 9:16 */}
        <path className="brush-stroke d2" d="M462 132 C 554 126, 646 128, 738 132 C 742 200, 742 270, 738 332 C 646 338, 554 338, 462 332 C 458 270, 458 200, 462 132 Z" stroke="#1C2FD0" strokeWidth="10" fill="rgba(28, 47, 208, 0.12)" />
        <path className="brush-stroke d3" d="M494 192 L 654 192" stroke="#1C2FD0" strokeWidth="18" />
        <path className="brush-stroke d3" d="M494 242 L 696 242" stroke="#FFC20E" strokeWidth="15" />
        <path className="brush-stroke d3" d="M494 286 L 620 286" stroke="#E5391B" strokeWidth="10" />
        {/* App tiles */}
        <rect className="brush-dot d3" x="462" y="372" width="124" height="140" rx="18" fill="rgba(11, 127, 92, 0.18)" stroke="#0B7F5C" strokeWidth="9" />
        <rect className="brush-dot d3" x="614" y="372" width="124" height="140" rx="18" fill="rgba(210, 43, 102, 0.16)" stroke="#D22B66" strokeWidth="9" />
        <circle className="brush-dot d4" cx="524" cy="442" r="22" fill="#0B7F5C" />
        <circle className="brush-dot d4" cx="676" cy="442" r="22" fill="#D22B66" />
        {/* Bottom nav bar */}
        <path className="brush-stroke d4" d="M462 558 L 738 558" stroke="rgba(20,19,26,0.18)" strokeWidth="6" />
        <circle className="brush-dot d4" cx="512" cy="608" r="15" fill="#0B7F5C" />
        <circle className="brush-dot d4" cx="600" cy="608" r="15" fill="#1C2FD0" />
        <circle className="brush-dot d4" cx="688" cy="608" r="15" fill="#FFC20E" />
      </svg>
    );
  }

  if (kind === 'ai') {
    return (
      <svg className="craft-art-svg" viewBox="0 0 1200 720" aria-hidden="true">
        {/* Multi-color neural aura splashes */}
        <path className="brush-stroke d1" d="M180 200 C 240 160, 290 190, 330 165" stroke="#FFC20E" strokeWidth="28" />
        <path className="brush-stroke d1" d="M870 175 C 930 145, 990 190, 1045 155" stroke="#D22B66" strokeWidth="26" />
        <path className="brush-stroke d1" d="M150 490 C 225 460, 285 505, 340 475" stroke="#0B7F5C" strokeWidth="24" />
        <path className="brush-stroke d1" d="M860 500 C 935 465, 995 510, 1065 475" stroke="#3E63FF" strokeWidth="26" />

        {/* Antenna + glowing multi-color spark */}
        <path className="brush-stroke d2" d="M600 175 C 596 135, 604 105, 600 76" stroke="#6432C4" strokeWidth="18" />
        <circle className="brush-dot d2" cx="600" cy="62" r="24" fill="#FFC20E" stroke="#E5391B" strokeWidth="8" />
        {/* Robot head */}
        <path className="brush-stroke d1" d="M350 182 C 510 168, 690 172, 850 182 C 868 300, 866 420, 850 526 C 690 540, 510 538, 350 526 C 332 420, 334 300, 350 182 Z" stroke="#6432C4" strokeWidth="18" fill="rgba(255,255,255,0.95)" />
        <path className="brush-stroke d2" d="M362 194 C 515 182, 685 185, 838 194" stroke="#3E63FF" strokeWidth="7" />
        {/* Side ear sensors */}
        <path className="brush-stroke d2" d="M294 290 L 294 415" stroke="#1C2FD0" strokeWidth="28" />
        <path className="brush-stroke d2" d="M906 290 L 906 415" stroke="#D22B66" strokeWidth="28" />
        {/* Glowing painted robot eyes */}
        <circle className="brush-dot d3" cx="485" cy="322" r="44" fill="#FFC20E" stroke="#1C2FD0" strokeWidth="12" />
        <circle className="brush-dot d3" cx="715" cy="322" r="44" fill="#FFC20E" stroke="#1C2FD0" strokeWidth="12" />
        <circle className="brush-dot d3" cx="485" cy="322" r="16" fill="#14131A" />
        <circle className="brush-dot d3" cx="715" cy="322" r="16" fill="#14131A" />
        {/* Neural voice-wave visor */}
        <path className="brush-stroke d4" d="M446 444 L 502 418 L 552 468 L 600 410 L 650 464 L 702 422 L 754 446" stroke="#0B7F5C" strokeWidth="14" />
        <path className="brush-stroke d4" d="M452 444 L 502 422 L 552 464 L 600 414 L 650 460 L 702 426 L 750 446" stroke="#FFDE45" strokeWidth="4" />
        {/* Robot shoulders */}
        <path className="brush-stroke d4" d="M396 616 C 520 578, 680 578, 804 616" stroke="#1C2FD0" strokeWidth="28" />
        <path className="brush-stroke d4" d="M430 618 C 535 588, 665 588, 770 618" stroke="#E5391B" strokeWidth="10" />
      </svg>
    );
  }

  /* ui/ux design: cards, buttons, and precision guides */
  return (
    <svg className="craft-art-svg" viewBox="0 0 1200 720" aria-hidden="true">
      {/* Precision grid & ruler guidelines */}
      <path className="brush-stroke d1" d="M130 96 L 1070 96" stroke="rgba(28, 47, 208, 0.28)" strokeWidth="5" strokeDasharray="16 14" />
      <path className="brush-stroke d1" d="M180 60 L 180 650" stroke="rgba(28, 47, 208, 0.28)" strokeWidth="5" strokeDasharray="16 14" />
      <path className="brush-stroke d1" d="M1020 60 L 1020 650" stroke="rgba(28, 47, 208, 0.28)" strokeWidth="5" strokeDasharray="16 14" />
      {/* Painted UI Card */}
      <path className="brush-stroke d1" d="M235 148 C 440 138, 660 142, 840 148 C 848 270, 846 390, 840 502 C 650 510, 440 508, 235 502 C 228 390, 230 270, 235 148 Z" stroke="#D22B66" strokeWidth="15" fill="rgba(255,255,255,0.95)" />
      <path className="brush-stroke d2" d="M298 224 L 580 224" stroke="#1C2FD0" strokeWidth="24" />
      <path className="brush-stroke d2" d="M298 294 L 748 294" stroke="rgba(20,19,26,0.28)" strokeWidth="14" />
      <path className="brush-stroke d2" d="M298 334 L 660 334" stroke="rgba(20,19,26,0.2)" strokeWidth="12" />
      {/* Painted CTA Button */}
      <path className="brush-stroke d3" d="M306 418 C 396 408, 490 416, 578 414" stroke="#D22B66" strokeWidth="48" />
      <path className="brush-stroke d3" d="M348 416 L 534 416" stroke="#FFFFFF" strokeWidth="10" />
      {/* Secondary button */}
      <path className="brush-stroke d3" d="M622 416 L 760 416" stroke="#FFC20E" strokeWidth="44" />
      {/* Precision Cursor & Swatch Dabs */}
      <path className="brush-stroke d4" d="M552 440 L 576 556 L 610 516 L 656 532 Z" stroke="#14131A" strokeWidth="9" fill="#FFC20E" />
      <circle className="brush-dot d4" cx="940" cy="204" r="32" fill="#FFC20E" />
      <circle className="brush-dot d4" cx="940" cy="302" r="32" fill="#1C2FD0" />
      <circle className="brush-dot d4" cx="940" cy="400" r="32" fill="#0B7F5C" />
      <circle className="brush-dot d4" cx="940" cy="498" r="32" fill="#E5391B" />
      {/* Precision dimension ticks */}
      <path className="brush-stroke d4" d="M235 574 L 840 574" stroke="#1C2FD0" strokeWidth="7" />
      <path className="brush-stroke d4" d="M235 552 L 235 596 M 840 552 L 840 596" stroke="#1C2FD0" strokeWidth="7" />
    </svg>
  );
}

export default function App() {
  const [workMode, setWorkMode] = useState('cards');
  const [bookIndex, setBookIndex] = useState(0);
  const [openTrigger, setOpenTrigger] = useState(0);
  const [inWork, setInWork] = useState(false);
  const [hoveredCraft, setHoveredCraft] = useState(null);
  const workRef = useRef(null);
  const prevModeRef = useRef('cards');
  const craftTimerRef = useRef(null);

  useEffect(() => {
    let cleanup = null;
    let cancelled = false;

    startStudio().then(fn => {
      if (cancelled) {
        if (fn) fn();
      } else {
        cleanup = fn;
      }
    });

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, []);

  useEffect(() => {
    const el = workRef.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => setInWork(entry.isIntersecting),
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (prevModeRef.current === workMode) return;
    prevModeRef.current = workMode;
    const id = requestAnimationFrame(() => {
      window.Studio?.build();
    });
    return () => cancelAnimationFrame(id);
  }, [workMode]);

  const openBookAt = useCallback(idx => {
    setBookIndex(idx);
    setOpenTrigger(t => t + 1);
    setWorkMode('book');
  }, []);

  const backToCards = useCallback(() => {
    setWorkMode('cards');
  }, []);

  const startCraftHover = useCallback(kind => {
    if (craftTimerRef.current) clearTimeout(craftTimerRef.current);
    setHoveredCraft(kind);
    craftTimerRef.current = setTimeout(() => {
      setHoveredCraft(null);
      craftTimerRef.current = null;
    }, 3000);
  }, []);

  const stopCraftHover = useCallback(() => {
    if (craftTimerRef.current) {
      clearTimeout(craftTimerRef.current);
      craftTimerRef.current = null;
    }
    setHoveredCraft(null);
  }, []);

  useEffect(() => () => {
    if (craftTimerRef.current) clearTimeout(craftTimerRef.current);
  }, []);

  return (
    <>
      <a className="skip" href="#work">Skip to the work</a>
      <div className="surface" aria-hidden="true"><canvas id="paint"></canvas></div>

      <header className="bar">
        <a className="name" href="#home">Akhilesh Adam</a>
        <nav aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#story">Story</a>
          {/* <a href="#skills">Skills</a> */}
          <a href="#hello">Contact</a>
        </nav>
      </header>

      <main>
        <section id="home" className="hero" data-ink="dark">
          <h1 aria-label="Akhilesh Adam">
            <span className="paint">AK</span>
            <span className="paint">HIL</span>
          </h1>
          <div className="sun"></div>
          <div
            className="portrait"
            role="img"
            aria-label="Painted portrait of Akhilesh Adam looking to the left in front of a yellow sun"
          >
            <img
              className="seo-portrait-img"
              src="/assets/Akhilesh%20Profile%20PIC.jpg"
              alt="Akhilesh Adam (Akhil Adam) — Software Engineer, Full-Stack, Mobile & AI Developer in Solapur, Maharashtra"
              title="Akhilesh Adam — Software Engineer & Full-Stack Developer"
              width="480"
              height="600"
              loading="eager"
              decoding="async"
            />
          </div>
          <div className="hero-left">
            <p className="lead wash">I build apps and websites,<br></br> to solve real-world problems.</p>
            <p className="acts wash">
              <a className="button" href="#work">See the work</a>
              <a className="link" href={SITE.resume} target="_blank" rel="noopener noreferrer">
                View My CV
              </a>
            </p>
          </div>
          <div className="hero-right">
            <p className="wash"> <br></br>
              Have an idea worth building?{' '}
              <a href="#hello">
                Let's talk about it
              </a>
              . Always interested in meaningful projects, creative collaborations, and solving new challenges.
            </p>
            {/* <p className="wash">Ravi is the Sanskrit word for sun, so I asked for a big one.</p> */}
          </div>
        </section>

        <section id="work" ref={workRef} className={`work ${workMode === 'book' ? 'work-book-mode' : ''}`} data-ink="light">
          <div className="work-top">
            <h2 aria-label="Things I built">
              <span className="paint">THINGS</span>
              <span className="paint">I BUILT</span>
            </h2>
            {/* <p className="wash">Each one starts as a pencil sketch. Open any of them to watch it work.</p> */}
          </div>
          {workMode === 'cards' ? (
            <div className="wall">
              {WORK.map((w, idx) => (
                <a
                  key={w.id}
                  className="piece"
                  href={w.url}
                  onClick={e => {
                    e.preventDefault();
                    openBookAt(idx);
                  }}
                  data-id={w.id}
                >
                  <div className="shot" />
                  <div className="cap wash">
                    <div>
                      <h3>{w.title}</h3>
                      {w.note ? <span>{w.note}</span> : null}
                    </div>
                    <p>{w.text}</p>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <BookView
              initialIndex={bookIndex}
              openTrigger={openTrigger}
              onBackToCards={backToCards}
            />
          )}
          <div className="apps">
            <h3 className="wash">I also make things you can install</h3>
            <ul>
              {APPS.map(a => (
                <li key={a.title} className="wash">
                  <a href={a.url} target="_blank" rel="noopener noreferrer">
                    <b>{a.title}</b>
                    {a.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="story" className="story" data-ink="dark">
          <h2 aria-label="How I got here">
            <span className="paint">HOW I</span>
            <span className="paint">GOT HERE</span>
          </h2>
          <ol>
            {STORY.map((s, i) => (
              <li key={`${s.year}-${i}`}>
                <div className="year wash">{s.year}</div>
                <div className="tale wash">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills" className="skills" data-ink="dark">
          <div className="skills-head">
            <h2 aria-label="My Skills">
              <span className="paint">MY</span>
              <span className="paint">SKILLS</span>
            </h2>
          </div>

          <div className="skills-ledger wash">
            {SKILLS.map((skill, idx) => (
              <article
                key={skill.name}
                className="skill-strip"
                style={{ '--pigment': skill.pigment, '--ink-on-pigment': skill.ink }}
              >
                <div className="skill-strip-row">
                  <span className="skill-dab" aria-hidden="true" />
                  <h3>{skill.name}</h3>
                  <span className="skill-cat">{skill.category}</span>
                  <span className="skill-pct">{skill.level}%</span>
                </div>

                <div className="skill-meter" aria-label={`${skill.name} proficiency ${skill.level}%`}>
                  <svg
                    className="skill-bar-svg"
                    viewBox="0 0 240 18"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <clipPath id={`skill-clip-${idx}-${skill.name.replace(/[^a-zA-Z0-9]/g, '')}`}>
                        <rect x="0" y="0" width={(240 * skill.level) / 100} height="18" rx="6" />
                      </clipPath>
                    </defs>
                    <path
                      d="M4 9 C 52 5, 118 13, 178 7 C 206 5, 224 10, 236 9"
                      fill="none"
                      stroke="rgba(20, 19, 26, 0.1)"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    <g clipPath={`url(#skill-clip-${idx}-${skill.name.replace(/[^a-zA-Z0-9]/g, '')})`}>
                      <path
                        d="M4 9 C 48 5, 116 13, 176 7 C 206 5, 224 10, 236 9"
                        fill="none"
                        stroke={skill.pigment}
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <path
                        d="M8 7 C 60 10, 130 5, 232 8"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.28)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                </div>
              </article>
            ))}
          </div>

          <div className="skills-crafts">
            {/* <h3 className="skills-crafts-heading wash">What I Do With Code</h3> */}
            <ul>
              {DISCIPLINES.map(d => (
                <li
                  key={d.title}
                  className="skill-craft-card wash"
                  style={{ '--pigment': d.pigment }}
                  onMouseEnter={() => startCraftHover(d.kind)}
                  onMouseLeave={stopCraftHover}
                >
                  <div className="skill-craft-accent" aria-hidden="true" />
                  <h4>{d.title}</h4>
                  <p>{d.description}</p>
                  <div className="skill-craft-tags">
                    {d.items.map(item => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="hello" className="hello" data-ink="light">
          <h2 aria-label="Say hello">
            <span className="paint">SAY</span>
            <span className="paint">HELLO</span>
          </h2>
          <div className="hello-foot">
            <p className="lead wash">
              I make apps, websites, and AI solutions for your business. Tell me what you want to make.
            </p>
            <p className="acts wash">
              <a
                className="button sunny"
                href={SITE.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
              >
                Message me on WhatsApp
              </a>
              <a className="link" href={SITE.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a className="link" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="link" href={SITE.freelancer} target="_blank" rel="noopener noreferrer">
                Freelancer
              </a>
              <a className="link" href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <a className="link" href={`mailto:${SITE.email}`}>
                Email
              </a>
            </p>
          </div>
        </section>
      </main>

      <canvas id="brushes" aria-hidden="true"></canvas>

      <div
        className={`craft-stage-overlay${hoveredCraft ? ' is-open' : ''}`}
        aria-hidden="true"
      >
        <div className="craft-stage-inner">
          <CraftHoverArt key={hoveredCraft || 'none'} kind={hoveredCraft} />
        </div>
      </div>

      {inWork ? (
        <div className="work-switcher" role="group" aria-label="Projects view mode">
          <button
            type="button"
            className={workMode === 'cards' ? 'is-active' : ''}
            aria-pressed={workMode === 'cards'}
            onClick={() => setWorkMode('cards')}
          >
            Show Cards
          </button>
          <button
            type="button"
            className={workMode === 'book' ? 'is-active' : ''}
            aria-pressed={workMode === 'book'}
            onClick={() => openBookAt(0)}
          >
            Show Book
          </button>
        </div>
      ) : null}
    </>
  );
}
