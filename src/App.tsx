import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";

const assets = "/assets";

const titleLetters = [
  ["B", 0, 65.26, 56.392, 69.534, -9.57],
  ["R", 49.33, 58.95, 55.97, 68.015, -6.82],
  ["I", 100.58, 56.71, 32.805, 64.634, -4.43],
  ["E", 131.36, 55, 46.472, 63.961, -1.72],
  ["F", 178.47, 55, 44.369, 64.54, 2.7],
  ["C", 219.78, 57.43, 56.032, 68.709, 8.03],
  ["R", 266.69, 64.3, 57.065, 68.694, 7.74],
  ["A", 315.26, 70.72, 50.943, 64.72, 2.53],
  ["C", 362.38, 71.5, 49.322, 63.844, -1.45],
  ["K", 406.85, 67.79, 56.243, 66.345, -4.29],
  ["E", 456.37, 62.84, 51.407, 67.292, -6.48],
  ["R", 498.81, 55.93, 57.583, 69.178, -8.48],
] as const;

const projects = [
  "Stop excuses, start moving",
  "Energy Vampires",
  "Energy Vampires",
  "Stop excuses, start moving",
];

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToSection(event: { preventDefault: () => void }, id: string) {
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

function bendProjectCard(event: ReactPointerEvent<HTMLElement>) {
  if (!window.matchMedia("(hover: hover)").matches) return;

  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;

  card.style.setProperty("--card-rotate-x", `${(0.5 - y) * 7}deg`);
  card.style.setProperty("--card-rotate-y", `${(x - 0.5) * 9}deg`);
  card.style.setProperty("--image-shift-x", `${(0.5 - x) * 10}px`);
  card.style.setProperty("--image-shift-y", `${(0.5 - y) * 8}px`);
  card.style.setProperty("--pointer-x", `${x * 100}%`);
  card.style.setProperty("--pointer-y", `${y * 100}%`);
}

function resetProjectCard(event: ReactPointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  card.style.setProperty("--card-rotate-x", "0deg");
  card.style.setProperty("--card-rotate-y", "0deg");
  card.style.setProperty("--image-shift-x", "0px");
  card.style.setProperty("--image-shift-y", "0px");
}

function bendHeroImage(event: ReactPointerEvent<HTMLElement>) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 621px)").matches) {
    return;
  }

  const hero = event.currentTarget;
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;

  hero.style.setProperty("--hero-shift-x", `${(x - 0.5) * 14}px`);
  hero.style.setProperty("--hero-shift-y", `${(y - 0.5) * 10}px`);
  hero.style.setProperty("--hero-rotate-x", `${(0.5 - y) * 1.8}deg`);
  hero.style.setProperty("--hero-rotate-y", `${(x - 0.5) * 2.2}deg`);
  hero.style.setProperty("--hero-follow-duration", "160ms");
}

function resetHeroImage(event: ReactPointerEvent<HTMLElement>) {
  const hero = event.currentTarget;
  hero.style.setProperty("--hero-shift-x", "0px");
  hero.style.setProperty("--hero-shift-y", "0px");
  hero.style.setProperty("--hero-rotate-x", "0deg");
  hero.style.setProperty("--hero-rotate-y", "0deg");
  hero.style.setProperty("--hero-follow-duration", "520ms");
}

function Star({ className, muted = false }: { className: string; muted?: boolean }) {
  return (
    <img
      className={className}
      src={`${assets}/${muted ? "12b2b.svg" : "7c632.svg"}`}
      width="24"
      height="21"
      alt=""
      aria-hidden="true"
    />
  );
}

function FooterWordmark() {
  return (
    <img
      className="footer-wordmark"
      src={`${assets}/00d7a.svg`}
      width="359"
      height="94"
      alt="Briefcracker"
    />
  );
}

function ContactLinks() {
  return (
    <div className="contact-links" data-reveal="text" data-reveal-delay="120">
      <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">
        LinkedIn
      </a>
      <a href="https://www.whatsapp.com/" target="_blank" rel="noreferrer">
        WhatsApp
      </a>
      <a href="mailto:klintaverbele@gmail.com">klintaverbele@gmail.com</a>
    </div>
  );
}

const marqueeMessages = [
  "Merry Christmas",
  "Happy New Year",
  "Don't go nuts in 2027",
  "Hire a Briefcracker",
];

function FooterMarquee() {
  return (
    <footer
      className="marquee"
      aria-label="Merry Christmas, Happy New Year, Don't go nuts in 2027, Hire a Briefcracker"
    >
      <div className="marquee-track">
        {[0, 1].map((group) => (
          <p key={group} aria-hidden="true">
            {Array.from({ length: 12 }, (_, index) => (
              <span key={index}>{marqueeMessages[index % marqueeMessages.length]}</span>
            ))}
          </p>
        ))}
      </div>
    </footer>
  );
}

function SiteFooter({ id, project = false }: { id: string; project?: boolean }) {
  return (
    <>
      <section className={`site-footer ${project ? "project-footer" : "contacts"}`} id={id}>
        <p className="section-label" data-reveal="text">
          CONTACTS
        </p>
        <div className={`footer-content ${project ? "project-footer-row" : "contact-row"}`}>
          <div className="contact-lockup" data-reveal="text" data-reveal-delay="60">
            <p>HIRE A</p>
            <FooterWordmark />
          </div>
          <ContactLinks />
          <img
            className="contact-photo"
            src={`${assets}/779ba.png`}
            alt="Klinta Verbele"
            data-reveal="media"
            data-reveal-delay="180"
          />
        </div>
        {!project && (
          <>
            <img
              className="contact-star contact-star-1"
              src={`${assets}/ea973.svg`}
              alt=""
              aria-hidden="true"
            />
            <img
              className="contact-star contact-star-2"
              src={`${assets}/ea973.svg`}
              alt=""
              aria-hidden="true"
            />
          </>
        )}
      </section>
      <FooterMarquee />
    </>
  );
}

function LandingPage({ openProject, goHome }: { openProject: () => void; goHome: () => void }) {
  return (
    <main>
      <section
        className="hero"
        aria-labelledby="page-title"
        onPointerMove={bendHeroImage}
        onPointerLeave={resetHeroImage}
      >
        <header className="site-header" data-reveal="text">
          <a
            className="brand"
            href="/"
            onClick={(event) => {
              event.preventDefault();
              goHome();
            }}
          >
            KLINTA VERBELE
          </a>
          <nav aria-label="Main navigation">
            <a
              href="/project"
              onClick={(event) => {
                event.preventDefault();
                openProject();
              }}
            >
              WORKS
            </a>
            <a href="#contacts" onClick={(event) => scrollToSection(event, "contacts")}>
              CONTACTS
            </a>
          </nav>
        </header>

        <div className="hero-copy">
          <div className="hero-logo">
            <div className="hire-line" data-reveal="text">
              <p>HIRE A</p>
            </div>
            <Star className="logo-star logo-star-left" />
            <Star className="logo-star logo-star-right" />
            <h1 id="page-title" aria-label="Briefcracker">
              {titleLetters.map(([letter, x, y, width, height, rotation], index) => (
                <span
                  key={`${letter}-${index}`}
                  style={{
                    left: `${x}px`,
                    top: `${y}px`,
                    width: `${width}px`,
                    height: `${height}px`,
                    animationDelay: `${120 + index * 60}ms`,
                  }}
                  aria-hidden="true"
                >
                  <span
                    className="hero-logo-letter-glyph"
                    style={{ transform: `rotate(${rotation}deg)` }}
                  >
                    {letter}
                  </span>
                </span>
              ))}
            </h1>
            <Star className="logo-star logo-star-bottom" />
            <Star className="logo-star logo-star-far" />
          </div>

          <p className="hero-description" data-reveal="text" data-reveal-delay="220">
            A long-known tale is coming up – new year, new projects. Briefs of various sizes will be
            rolling in! Sometimes so many at the time it’ll get hard to crack them open without
            extra help.
          </p>

          <a className="down-arrow" href="#about" aria-label="Go to about section">
            <img src={`${assets}/f9fed.svg`} width="45" height="56" alt="" />
          </a>
        </div>

        <div className="hero-image">
          <picture>
            <source srcSet={`${assets}/179aa.webp`} type="image/webp" />
            <img
              src={`${assets}/179aa.png`}
              width="2368"
              height="1776"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              alt="Red nutcracker standing among paper scraps"
            />
          </picture>
        </div>
      </section>

      <section className="about" id="about">
        <div className="about-character" data-reveal="media">
          <img src={`${assets}/b543e.png`} alt="Nutcracker close-up" />
        </div>
        <div className="about-copy">
          <p className="about-first" data-reveal="text">
            Klinta Verbele – independent creative director and writer with more than 10 years of
            experience in cracking advertising briefs – will be at your service.
          </p>
          <p className="about-second" data-reveal="text" data-reveal-delay="100">
            Let the Briefcracker help you not to go nuts in 2027. Your sanity should be a priority.
          </p>
        </div>
      </section>

      <section className="works" id="works">
        <p className="section-label" data-reveal="text">
          WORKS
        </p>
        <p className="works-intro" data-reveal="text" data-reveal-delay="80">
          Take a look at some nuts I cracked
          <br />
          open in recent years.
        </p>
        <img className="works-star" src={`${assets}/1d81a.svg`} width="25" height="25" alt="" />
        <div className="project-grid">
          {projects.map((title, index) => (
            <article
              className="project"
              key={`${title}-${index}`}
              data-reveal="card"
              data-reveal-delay={String((index % 2) * 100)}
              onPointerMove={bendProjectCard}
              onPointerLeave={resetProjectCard}
            >
              <a
                href="/project"
                onClick={(event) => {
                  event.preventDefault();
                  openProject();
                }}
              >
                <div className="project-image">
                  <img src={`${assets}/65dd4.png`} alt="" />
                </div>
                <h2>{title}</h2>
              </a>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter id="contacts" />
    </main>
  );
}

function BackLink({ onBack, dark = false }: { onBack: () => void; dark?: boolean }) {
  return (
    <a
      className={`project-back ${dark ? "project-back-dark" : ""}`}
      data-reveal="text"
      href="/#works"
      onClick={(event) => {
        event.preventDefault();
        onBack();
      }}
    >
      <img src={`${assets}/${dark ? "e53a1.svg" : "174b4.svg"}`} width="35" height="44" alt="" />
      <span>BACK</span>
    </a>
  );
}

function ProjectFooter() {
  return <SiteFooter id="project-contacts" project />;
}

function ProjectPage({ onBack, onHome }: { onBack: () => void; onHome: () => void }) {
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);

  return (
    <main className="project-page">
      <section className="project-intro">
        <header className="site-header" data-reveal="text">
          <a
            className="brand"
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onHome();
            }}
          >
            KLINTA VERBELE
          </a>
          <nav aria-label="Project navigation">
            <a
              href="/project"
              onClick={(event) => {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
              }}
            >
              WORKS
            </a>
            <a
              href="#project-contacts"
              onClick={(event) => scrollToSection(event, "project-contacts")}
            >
              CONTACTS
            </a>
          </nav>
        </header>

        <BackLink onBack={onBack} />
        <h1 data-reveal="text" data-reveal-delay="80">
          Stop excuses,
          <br />
          start moving
        </h1>
        <div className="project-story" data-reveal="text" data-reveal-delay="140">
          <p>
            “High Five!” (Dod Pieci!) is an annual charity marathon. In 2025, it raised funds for
            children with neurological movement disorders who need rehabilitation to gain
            independence.
          </p>
          <p>
            In a country where 61% of people are physically inactive, the campaign exposed a
            paradox: those who can move often choose not to, while hundreds of children fight every
            day for the chance.
          </p>
          <p>The campaign mobilised the nation and raised a record-breaking €1,001,388.</p>
        </div>
        <div className="project-hero-image" data-reveal="media" data-reveal-delay="160">
          <img src={`${assets}/65dd4.png`} alt="Boy holding a basketball on stage" />
        </div>
        <dl className="project-facts" data-reveal="text">
          <div>
            <dt>My role:</dt>
            <dd>
              CREATIVE
              <br />
              DIRECTION
            </dd>
          </div>
          <div>
            <dt>Client:</dt>
            <dd>DOD 5</dd>
          </div>
          <div>
            <dt>Agency:</dt>
            <dd>Magic</dd>
          </div>
          <div>
            <dt>Awards:</dt>
            <dd>
              Baltic Best - Bronze
              <br />
              Mi:t&amp;Links - Silver, Bronze
            </dd>
          </div>
        </dl>
      </section>

      <section className="project-media">
        <div className="featured-media" data-reveal="media">
          {videoPlaying ? (
            <div className={`video-inline ${videoLoaded ? "is-loaded" : ""}`}>
              <img className="video-inline-poster" src={`${assets}/e4321.png`} alt="" />
              <iframe
                src="https://www.youtube-nocookie.com/embed/ScMzIvxBSi4?autoplay=1&rel=0&playsinline=1"
                title="High Five campaign video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                onLoad={() => setVideoLoaded(true)}
              />
            </div>
          ) : (
            <button
              className="video-trigger"
              type="button"
              aria-label="Play the High Five campaign video"
              onClick={() => setVideoPlaying(true)}
            >
              <img
                className="video-poster"
                src={`${assets}/e4321.png`}
                alt="High Five campaign film still"
              />
              <img
                className="play-icon"
                src={`${assets}/6f718.svg`}
                width="107"
                height="107"
                alt=""
              />
            </button>
          )}
        </div>
        <img
          className="campaign-posters"
          src={`${assets}/32d75.png`}
          alt="High Five campaign posters"
          data-reveal="media"
        />
        <BackLink onBack={onBack} dark />
      </section>

      <ProjectFooter />

    </main>
  );
}

export default function App() {
  const [projectOpen, setProjectOpen] = useState(() => window.location.pathname === "/project");
  const [pageVisible, setPageVisible] = useState(true);
  const transitionTimer = useRef<number | undefined>(undefined);
  const projectOpenRef = useRef(projectOpen);
  projectOpenRef.current = projectOpen;

  useEffect(() => {
    const syncRoute = () => {
      const targetProjectOpen = window.location.pathname === "/project";
      if (targetProjectOpen === projectOpenRef.current) return;
      const delay = prefersReducedMotion() ? 0 : 280;

      setPageVisible(false);
      window.clearTimeout(transitionTimer.current);
      transitionTimer.current = window.setTimeout(() => {
        setProjectOpen(targetProjectOpen);
        requestAnimationFrame(() => {
          if (targetProjectOpen) {
            window.scrollTo({ top: 0, behavior: "instant" });
          } else if (window.location.hash === "#works") {
            document.querySelector("#works")?.scrollIntoView();
          }
          requestAnimationFrame(() => setPageVisible(true));
        });
      }, delay);
    };

    window.addEventListener("popstate", syncRoute);
    return () => {
      window.clearTimeout(transitionTimer.current);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  useEffect(() => {
    let active = true;

    void document.fonts.ready.then(() => {
      if (active) document.documentElement.classList.add("fonts-ready");
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let observer: IntersectionObserver | undefined;

    const frame = requestAnimationFrame(() => {
      const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

      if (prefersReducedMotion()) {
        elements.forEach((element) => element.classList.add("is-visible"));
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer?.unobserve(entry.target);
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -8% 0px" },
      );

      elements.forEach((element) => {
        element.style.setProperty("--reveal-delay", `${element.dataset.revealDelay ?? 0}ms`);
        observer?.observe(element);
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [projectOpen]);

  function switchRoute(targetProjectOpen: boolean, url: string, destination: "top" | "works") {
    if (targetProjectOpen === projectOpen) {
      if (destination === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document.querySelector("#works")?.scrollIntoView();
      }
      return;
    }

    const delay = prefersReducedMotion() ? 0 : 280;
    setPageVisible(false);
    window.clearTimeout(transitionTimer.current);
    transitionTimer.current = window.setTimeout(() => {
      window.history.pushState({}, "", url);
      setProjectOpen(targetProjectOpen);
      transitionTimer.current = undefined;

      requestAnimationFrame(() => {
        if (destination === "top") {
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          document.querySelector("#works")?.scrollIntoView();
        }
        requestAnimationFrame(() => setPageVisible(true));
      });
    }, delay);
  }

  function openProject() {
    switchRoute(true, "/project", "top");
  }

  function closeProject() {
    switchRoute(false, "/#works", "works");
  }

  function goHome() {
    if (!projectOpen) {
      if (window.location.hash) window.history.pushState({}, "", "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    switchRoute(false, "/", "top");
  }

  return (
    <div className={`page-transition-view ${pageVisible ? "is-active" : ""}`}>
      {projectOpen ? (
        <ProjectPage onBack={closeProject} onHome={goHome} />
      ) : (
        <LandingPage openProject={openProject} goHome={goHome} />
      )}
    </div>
  );
}
