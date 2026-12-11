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

type VideoState = "closed" | "open" | "closing";

const VIDEO_CLOSE_MS = 300;

function ProjectPage({ onBack, onHome }: { onBack: () => void; onHome: () => void }) {
  const [videoState, setVideoState] = useState<VideoState>("closed");
  const [videoLoaded, setVideoLoaded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  function openVideo() {
    window.clearTimeout(closeTimer.current);
    setVideoLoaded(false);
    setVideoState("open");
  }

  function closeVideo() {
    if (videoState !== "open") return;
    setVideoState("closing");
    closeTimer.current = window.setTimeout(
      () => {
        setVideoState("closed");
        triggerRef.current?.focus({ preventScroll: true });
      },
      prefersReducedMotion() ? 0 : VIDEO_CLOSE_MS,
    );
  }

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (videoState === "closed") return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [videoState === "closed"]);

  useEffect(() => {
    if (videoState !== "open") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeVideo();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = [closeRef.current, iframeRef.current].filter(
        (element): element is HTMLButtonElement | HTMLIFrameElement => Boolean(element),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !focusable.includes(active as never))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !focusable.includes(active as never))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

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
          <button
            ref={triggerRef}
            className="video-trigger"
            type="button"
            aria-label="Play the High Five campaign video"
            onClick={openVideo}
          >
            <img
              className="video-poster"
              src={`${assets}/e4321.png`}
              alt="High Five campaign film still"
            />
            <span className="play-group">
              <img
                className="play-icon"
                src={`${assets}/6f718.svg`}
                width="107"
                height="107"
                alt=""
              />
              <span className="play-label">Watch the film</span>
            </span>
          </button>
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

      {videoState !== "closed" && (
        <div
          className={`video-modal ${videoState === "closing" ? "is-closing" : ""}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeVideo();
          }}
        >
          <div
            className="video-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-video-title"
          >
            <h2 className="sr-only" id="project-video-title">
              High Five campaign video
            </h2>
            <button
              ref={closeRef}
              className="video-close"
              type="button"
              aria-label="Close video"
              autoFocus
              onClick={closeVideo}
            >
              <svg viewBox="7 7 34 34" width="34" height="34" aria-hidden="true">
                <path
                  d="M12.0607 36.9884C12.0462 36.9901 12.0372 36.973 12.0468 36.9619C12.4288 36.5215 12.8065 36.0547 13.181 35.6059L15.9483 32.2607C16.8214 31.2061 17.6838 30.1411 18.5353 29.066C18.8946 28.608 19.2651 28.1354 19.6034 27.6588C20.2503 26.7475 20.9495 25.7288 21.1547 24.5752C21.4558 22.8826 20.3638 21.3291 19.4537 20.0849C18.8334 19.2505 18.1942 18.433 17.5365 17.6333C16.2218 16.0142 14.8979 14.4039 13.5649 12.8025L12.5145 11.5392C12.4 11.4015 12.451 11.3538 12.5766 11.4814C12.6012 11.5064 12.622 11.5275 12.6373 11.5428L13.7034 12.5972C15.03 13.9026 16.3634 15.1999 17.7035 16.4889C18.3967 17.1573 19.097 17.8168 19.8044 18.4673C20.6525 19.2391 21.6565 20.126 22.6716 20.6166C23.332 20.9357 24.1228 21.0163 24.8208 20.8066C25.4016 20.6321 25.9482 20.3081 26.4473 19.9401C27.1885 19.3938 27.8925 18.7595 28.5742 18.1278C29.2825 17.4714 29.9835 16.806 30.6774 16.1317C32.396 14.4753 34.1027 12.8043 35.7971 11.1187C35.8669 11.0487 35.8842 11.0737 35.8227 11.151C35.6615 11.3538 35.4515 11.595 35.3085 11.7678L33.9687 13.379C32.4844 15.169 31.0025 16.9603 29.552 18.7832C29.0024 19.4739 28.5039 20.1544 28.0028 20.8726C26.6873 22.7585 26.3202 24.3963 27.619 26.4768C28.4097 27.7433 29.2687 28.8193 30.2013 29.9791C31.3467 31.3941 32.4996 32.8017 33.6601 34.2018C34.1898 34.8451 34.7229 35.4849 35.2593 36.1213C35.4106 36.3027 35.8066 36.8085 35.9666 36.9666C35.9737 36.9736 35.9729 36.9854 35.9648 36.9913C35.9581 36.9962 35.9487 36.9951 35.9432 36.9887C35.8444 36.8747 35.652 36.6937 35.5451 36.5878L34.7873 35.8364C33.9651 35.0163 33.1371 34.2031 32.3034 33.397C31.0273 32.164 29.7585 30.9166 28.4591 29.7138C27.7057 29.0167 26.9545 28.3595 26.1246 27.779C24.8634 26.8965 23.554 26.7412 22.2286 27.5664C21.348 28.1048 20.606 28.7611 19.832 29.4633C18.9777 30.2427 18.1363 31.0386 17.3082 31.8508C15.5492 33.5461 13.8031 35.2571 12.0702 36.9838C12.0677 36.9864 12.0643 36.988 12.0607 36.9884Z"
                  fill="currentColor"
                />
              </svg>
            </button>
            <div className={`video-frame ${videoLoaded ? "is-loaded" : ""}`}>
              <img className="video-frame-poster" src={`${assets}/e4321.png`} alt="" />
              <iframe
                ref={iframeRef}
                src="https://www.youtube-nocookie.com/embed/ScMzIvxBSi4?autoplay=1&rel=0&playsinline=1"
                title="High Five campaign video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                onLoad={() => setVideoLoaded(true)}
              />
            </div>
          </div>
        </div>
      )}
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
