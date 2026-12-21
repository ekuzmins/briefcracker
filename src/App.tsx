import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import {
  type MediaItem,
  type Project,
  findProject,
  lines,
  paragraphs,
  projectCredits,
  projectMedia,
  projects,
  fallbackToOriginal,
  webImage,
} from "./projects";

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

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToSection(event: { preventDefault: () => void }, id: string) {
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

/**
 * Hero nutcracker turns towards the mouse: a sequence of frames from two short
 * turntable videos (24 frames to each side), drawn on a canvas over the photo.
 * Desktop with a mouse only; frames load in the background after the page.
 */
const TURN_STEPS = 24;
const TURN_FRAMES = [
  ...Array.from({ length: TURN_STEPS }, (_, i) => `l${String(TURN_STEPS - i).padStart(2, "0")}`),
  "f00",
  ...Array.from({ length: TURN_STEPS }, (_, i) => `r${String(i + 1).padStart(2, "0")}`),
].map((name) => `${assets}/hero-turn/${name}.webp`);
// Phones / touch screens: lighter frames, left turn only (turns as you scroll down)
const TURN_FRAMES_SCROLL = [
  ...Array.from({ length: TURN_STEPS }, (_, i) => `l${String(TURN_STEPS - i).padStart(2, "0")}`),
  "f00",
].map((name) => `${assets}/hero-turn/m/${name}.webp`);
// frames are a centre crop (1244px wide) of the 1660 x 1244 video
const TURN_FULL_W = 1660;
const TURN_CROP_X = 208;
const TURN_SIZE = 1244;

function useHeroTurn(heroRef: { current: HTMLElement | null }) {
  useEffect(() => {
    const hero = heroRef.current;
    const box = hero?.querySelector(".hero-image") as HTMLElement | null;
    const canvas = hero?.querySelector(".hero-turn") as HTMLCanvasElement | null;
    const photo = box?.querySelector("img") as HTMLImageElement | null;
    if (!hero || !box || !canvas || !photo || prefersReducedMotion()) return;
    // Mouse: turns towards the pointer. Touch screens: turns left as you scroll down.
    const mouseMode = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 621px)").matches;

    const context = canvas.getContext("2d");
    if (!context) return;
    let frames: HTMLImageElement[] = [];
    let ready = false;
    let cancelled = false;
    let target = 0;
    let current = 0;
    let velocity = 0;
    let animation = 0;
    let lastTime = 0;

    const draw = () => {
      const width = box.clientWidth;
      const height = box.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      // same framing as the photo element (object-fit: cover + its object-position)
      // (on very wide windows the photo underneath shows at the far edges: plain wall and floor)
      const boxRect = box.getBoundingClientRect();
      const photoRect = photo.getBoundingClientRect();
      const [posX, posY] = getComputedStyle(photo)
        .objectPosition.split(" ")
        .map((value) => (value.endsWith("%") ? parseFloat(value) / 100 : 0.5));
      const scale = Math.max(photoRect.width / TURN_FULL_W, photoRect.height / TURN_SIZE);
      const left = photoRect.left - boxRect.left + (photoRect.width - TURN_FULL_W * scale) * (posX ?? 0.5);
      const top = photoRect.top - boxRect.top + (photoRect.height - TURN_SIZE * scale) * (posY ?? 0);
      const x = left + TURN_CROP_X * scale;
      const y = top;
      const size = TURN_SIZE * scale;
      const position = current + TURN_STEPS;
      const index = Math.max(0, Math.min(frames.length - 1, Math.floor(position)));
      const next = Math.min(frames.length - 1, index + 1);
      const blend = position - index;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.globalAlpha = 1;
      context.drawImage(frames[index], x, y, size, size);
      if (blend > 0.01 && next !== index) {
        context.globalAlpha = blend;
        context.drawImage(frames[next], x, y, size, size);
      }
    };

    // Soft spring: starts gently, speeds up, settles without overshooting.
    // Runs in fixed 60 fps steps so it feels the same on every screen.
    const tick = (time: number) => {
      const steps = lastTime ? Math.min(6, Math.max(1, Math.round((time - lastTime) / (1000 / 60)))) : 1;
      lastTime = time;
      for (let i = 0; i < steps; i++) {
        velocity += (target - current) * (mouseMode ? 0.005 : 0.014);
        velocity *= mouseMode ? 0.86 : 0.77;
        current += velocity;
      }
      if (Math.abs(target - current) < 0.02 && Math.abs(velocity) < 0.005) {
        current = target;
        velocity = 0;
      }
      draw();
      fade();
      if (current === target) {
        animation = 0;
        lastTime = 0;
      } else {
        animation = requestAnimationFrame(tick);
      }
    };
    const start = () => {
      if (ready && !animation) animation = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const bounds = box.getBoundingClientRect();
      const centre = bounds.left + bounds.width / 2;
      const amount = (event.clientX - centre) / (bounds.width / 2);
      target = Math.max(-1, Math.min(1, amount)) * TURN_STEPS;
      start();
    };
    const onLeave = () => {
      target = 0;
      start();
    };
    // Facing forward = the sharp photo underneath; the video frames fade in as it turns
    const fade = () => {
      canvas.style.opacity = String(Math.min(1, Math.abs(current) / 1.5));
    };
    const onScroll = () => {
      const end = box.offsetTop + box.offsetHeight;
      const progress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, end)));
      target = -progress * TURN_STEPS;
      start();
    };
    const onResize = () => ready && draw();

    const load = () => {
      frames = (mouseMode ? TURN_FRAMES : TURN_FRAMES_SCROLL).map((src) => {
        const image = new Image();
        image.decoding = "async";
        image.src = src;
        return image;
      });
      Promise.all(frames.map((image) => image.decode()))
        .then(() => {
          if (cancelled) return;
          ready = true;
          draw();
          fade();
          box.classList.add("is-turning");
          if (!mouseMode) onScroll();
          start();
        })
        .catch(() => {
          /* frames failed to load: keep the normal photo */
        });
    };
    const timer = window.setTimeout(load, 800);

    if (mouseMode) {
      // Only the picture itself reacts; leaving it turns the figure back to face you
      box.addEventListener("pointermove", onMove);
      box.addEventListener("pointerleave", onLeave);
    } else {
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(animation);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      box.classList.remove("is-turning");
    };
  }, [heroRef]);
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
      <p className="contact-intro">
        Here’s me, the Briefcracker.
        <br />
        Let’s get in touch and crack your next creative brief!
      </p>
      <a href="https://www.linkedin.com/in/klinta-verbele-41279a3a/" target="_blank" rel="noreferrer">
        LinkedIn
      </a>
      <p className="contact-email">klinta.verbele@gmail.com</p>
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
            src={`${assets}/klinta-portrait.webp`}
            alt="Klinta Verbele"
            data-reveal="media"
            data-reveal-delay="180"
          />
        </div>
      </section>
      <FooterMarquee />
    </>
  );
}

function LandingPage({
  openProject,
  goHome,
}: {
  openProject: (slug: string) => void;
  goHome: () => void;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  useHeroTurn(heroRef);

  return (
    <main>
      <section className="hero" aria-labelledby="page-title" ref={heroRef}>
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
            <a href="#works" onClick={(event) => scrollToSection(event, "works")}>
              WORK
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
          <canvas className="hero-turn" aria-hidden="true" />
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
        <div className="about-character" data-reveal="peek">
          {/* Three stacked layers of the same picture: body, moving jaw, paper in front */}
          <img src={`${assets}/about-nutcracker.webp`} alt="Nutcracker close-up" />
          <img className="about-jaw" src={`${assets}/about-jaw.webp`} alt="" />
          <img src={`${assets}/about-front.webp`} alt="" />
        </div>
        <div className="about-copy">
          <p className="about-first" data-reveal="text">
            Klinta Verbele – independent creative director and writer with more than 10 years of
            experience in cracking advertising briefs – will be at your service.
          </p>
          <p className="about-second" data-reveal="text" data-reveal-delay="100">
            Let the Briefcracker help you not to go nuts in 2027. May your next year be more of a
            dream than a nightmare!
          </p>
        </div>
      </section>

      <section className="works" id="works">
        <p className="section-label" data-reveal="text">
          WORK
        </p>
        <p className="works-intro" data-reveal="text" data-reveal-delay="80">
          Take a look at some nuts I cracked
          <br />
          open in recent years.
        </p>
        <img className="works-star" src={`${assets}/1d81a.svg`} width="25" height="25" alt="" />
        <div className="project-grid">
          {projects.map((project, index) => (
            <article
              className="project"
              key={project.slug}
              data-reveal="card"
              data-reveal-delay={String((index % 2) * 100)}
            >
              <a
                href={`/projects/${project.slug}`}
                onClick={(event) => {
                  event.preventDefault();
                  openProject(project.slug);
                }}
              >
                <div className={`project-image ${project.cover ? "" : "project-image-empty"}`}>
                  {project.cover ? (
                    <img
                      src={webImage(project.cover)}
                      alt={project.coverAlt || project.title}
                      loading="lazy"
                      onError={fallbackToOriginal(project.cover)}
                    />
                  ) : (
                    <img className="project-image-star" src={`${assets}/1d81a.svg`} alt="" />
                  )}
                </div>
                <h2>{project.title}</h2>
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

function ProjectVideo({
  videoId,
  poster,
  title,
}: {
  videoId: string;
  poster?: string;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // No preview image chosen -> use the video's own YouTube thumbnail
  const [still, setStill] = useState(
    webImage(poster) || `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
  );
  const fallBack = () => {
    const original = poster;
    const small = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    if (original && still !== original && still === webImage(original)) setStill(original);
    else if (still !== small) setStill(small);
  };
  // YouTube answers a missing HD thumbnail with a tiny grey 120px image
  const checkSize = (event: SyntheticEvent<HTMLImageElement>) => {
    if (!poster && event.currentTarget.naturalWidth <= 120) fallBack();
  };

  return (
    <div className="featured-media" data-reveal="media">
      {playing ? (
        <div className={`video-inline ${loaded ? "is-loaded" : ""}`}>
          <img className="video-inline-poster" src={still} alt="" onError={fallBack} onLoad={checkSize} />
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            onLoad={() => setLoaded(true)}
          />
        </div>
      ) : (
        <button
          className="video-trigger"
          type="button"
          aria-label={`Play ${title}`}
          onClick={() => setPlaying(true)}
        >
          <img className="video-poster" src={still} alt="" loading="lazy" onError={fallBack} onLoad={checkSize} />
          <img className="play-icon" src={`${assets}/play-dark.svg`} width="107" height="107" alt="" />
        </button>
      )}
    </div>
  );
}

function ProjectMediaItem({ item, title }: { item: MediaItem; title: string }) {
  if (item.kind === "video") {
    return <ProjectVideo videoId={item.id} poster={item.poster} title={`${title} video`} />;
  }
  return (
    <img
      className="campaign-posters"
      src={webImage(item.src)}
      onError={fallbackToOriginal(item.src)}
      alt={item.alt ?? ""}
      loading="lazy"
      data-reveal="media"
    />
  );
}

function ProjectPage({
  project,
  onBack,
  onHome,
}: {
  project: Project;
  onBack: () => void;
  onHome: () => void;
}) {
  const media = projectMedia(project);
  const story = paragraphs(project.story);
  const credits = projectCredits(project);
  const awards = lines(project.awards);
  const hasMedia = media.length > 0;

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
              href="/#works"
              onClick={(event) => {
                event.preventDefault();
                onBack();
              }}
            >
              WORK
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
          {project.pageTitle || project.title}
        </h1>

        <div className="project-columns">
          <div className="project-text">
            {story.length > 0 && (
              <div className="project-story" data-reveal="text" data-reveal-delay="140">
                {story.map((text, index) => (
                  <p key={index}>{text}</p>
                ))}
              </div>
            )}
            {credits.length > 0 && (
              <div className="project-credits" data-reveal="text">
                <h2>Credits:</h2>
                <ul>
                  {credits.map((credit, index) => (
                    <li key={index}>{credit}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="project-side">
            {project.cover && (
              <div className="project-hero-image" data-reveal="media" data-reveal-delay="160">
                <img
                  src={webImage(project.cover)}
                  alt={project.coverAlt || project.title}
                  onError={fallbackToOriginal(project.cover)}
                />
              </div>
            )}
            {awards.length > 0 && (
              <div className="project-awards" data-reveal="text">
                <h2>Awards:</h2>
                <ul>
                  {awards.map((award, index) => (
                    <li key={index}>{award}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {hasMedia && (
      <section className="project-media">
        {media.map((block, index) => (
          <div className={`media-block ${block.kind === "row" ? "media-block-row" : ""}`} key={index}>
            {block.label && <p className="media-label">{block.label}</p>}
            {block.kind === "row" ? (
              <div className="media-pair">
                {block.items.map((item, itemIndex) => (
                  <div className="media-item" key={itemIndex}>
                    {item.label && <p className="media-label">{item.label}</p>}
                    <ProjectMediaItem item={item} title={item.label || block.label || project.title} />
                  </div>
                ))}
              </div>
            ) : (
              <ProjectMediaItem item={block.item} title={block.label || project.title} />
            )}
          </div>
        ))}
        <BackLink onBack={onBack} dark />
      </section>
      )}

      <ProjectFooter />
    </main>
  );
}

type Route = { name: "home" } | { name: "project"; slug: string };

function readRoute(): Route {
  const path = window.location.pathname.replace(/\/+$/, "");
  const match = path.match(/^\/projects\/([^/]+)$/);
  if (match && findProject(decodeURIComponent(match[1]))) {
    return { name: "project", slug: decodeURIComponent(match[1]) };
  }
  // Old single-project link (/project) -> first project
  if (path === "/project" && projects[0]) {
    window.history.replaceState({}, "", `/projects/${projects[0].slug}`);
    return { name: "project", slug: projects[0].slug };
  }
  return { name: "home" };
}

const routeKey = (route: Route) => (route.name === "project" ? `project:${route.slug}` : "home");

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [pageVisible, setPageVisible] = useState(true);
  const transitionTimer = useRef<number | undefined>(undefined);
  const routeRef = useRef(route);
  routeRef.current = route;

  // Tab title follows the page, matching what search engines and link previews show
  useEffect(() => {
    const project = route.name === "project" ? findProject(route.slug) : undefined;
    document.title = project ? `${project.title} – Klinta Verbele` : "Klinta Verbele – Briefcracker";
  }, [route]);

  useEffect(() => {
    const syncRoute = () => {
      const target = readRoute();
      if (routeKey(target) === routeKey(routeRef.current)) return;
      const delay = prefersReducedMotion() ? 0 : 280;

      setPageVisible(false);
      window.clearTimeout(transitionTimer.current);
      transitionTimer.current = window.setTimeout(() => {
        setRoute(target);
        requestAnimationFrame(() => {
          if (target.name === "project") {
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
            // The About nutcracker rises only once most of its spot is on screen
            const element = entry.target as HTMLElement;
            if (element.dataset.reveal === "peek" && entry.intersectionRatio < 0.75) return;
            entry.target.classList.add("is-visible");
            observer?.unobserve(entry.target);
          });
        },
        { threshold: [0.14, 0.5, 0.75, 1], rootMargin: "0px 0px -8% 0px" },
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
  }, [routeKey(route)]);

  function switchRoute(target: Route, url: string, destination: "top" | "works") {
    if (routeKey(target) === routeKey(route)) {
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
      setRoute(target);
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

  function openProject(slug: string) {
    switchRoute({ name: "project", slug }, `/projects/${slug}`, "top");
  }

  function closeProject() {
    switchRoute({ name: "home" }, "/#works", "works");
  }

  function goHome() {
    if (route.name === "home") {
      if (window.location.hash) window.history.pushState({}, "", "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    switchRoute({ name: "home" }, "/", "top");
  }

  const project = route.name === "project" ? findProject(route.slug) : undefined;

  return (
    <div className={`page-transition-view ${pageVisible ? "is-active" : ""}`}>
      {project ? (
        <ProjectPage key={project.slug} project={project} onBack={closeProject} onHome={goHome} />
      ) : (
        <LandingPage openProject={openProject} goHome={goHome} />
      )}
    </div>
  );
}
