import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Maximize2, Minimize2, Plus } from 'lucide-react';
import { PROJECTS } from './projectsData';
import './ProjectPage.css';

const FLIP_DURATION_MS = 680;
const FLIP_STAGGER_MS = 35;

function isElement(target: EventTarget | null): target is Element {
  return target !== null && 'closest' in target && typeof target.closest === 'function';
}

function ProjectPage() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const listRef = useRef<HTMLUListElement | null>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const sentinelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const firstRectsRef = useRef<Array<DOMRect | null> | null>(null);
  const expandOpenTimerRef = useRef<number | null>(null);
  const suppressScrollUntilRef = useRef<number>(0);

  const handleExpandToProject = (targetIndex: number) => {
    if (expandOpenTimerRef.current !== null) {
      window.clearTimeout(expandOpenTimerRef.current);
      expandOpenTimerRef.current = null;
    }

    firstRectsRef.current = itemRefs.current.map((el) =>
      el ? el.getBoundingClientRect() : null,
    );

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const totalFlipMs = FLIP_DURATION_MS + (PROJECTS.length - 1) * FLIP_STAGGER_MS;
    suppressScrollUntilRef.current =
      performance.now() + (reducedMotion ? 150 : totalFlipMs + 950);
    setIsPreviewMode(false);
    setIsExpanded(true);

    if (reducedMotion) {
      setActiveIndex(targetIndex);
      if (targetIndex > 0) {
        requestAnimationFrame(() => {
          itemRefs.current[targetIndex]?.scrollIntoView({
            behavior: 'auto',
            block: 'start',
          });
        });
      }
      return;
    }

    setActiveIndex(-1);
    expandOpenTimerRef.current = window.setTimeout(() => {
      expandOpenTimerRef.current = null;
      setActiveIndex(targetIndex);
      if (targetIndex > 0) {
        requestAnimationFrame(() => {
          itemRefs.current[targetIndex]?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        });
      }
    }, totalFlipMs + 10);
  };

  const handleToggleExpand = () => {
    if (!isExpanded) {
      handleExpandToProject(0);
      return;
    }

    if (expandOpenTimerRef.current !== null) {
      window.clearTimeout(expandOpenTimerRef.current);
      expandOpenTimerRef.current = null;
    }

    firstRectsRef.current = itemRefs.current.map((el) =>
      el ? el.getBoundingClientRect() : null,
    );
    setIsPreviewMode(false);
    setIsExpanded(false);
  };

  useLayoutEffect(() => {
    const prevRects = firstRectsRef.current;
    if (!prevRects) {
      return;
    }
    firstRectsRef.current = null;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const animatedItems: Array<{
      el: HTMLLIElement;
      dx: number;
      dy: number;
      delay: number;
    }> = [];

    itemRefs.current.forEach((el, index) => {
      const prevRect = prevRects[index];
      if (!el || !prevRect) {
        return;
      }
      const nextRect = el.getBoundingClientRect();
      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;

      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
        return;
      }

      el.style.transition = 'none';
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;

      const delay = isExpanded
        ? index * FLIP_STAGGER_MS
        : (PROJECTS.length - 1 - index) * FLIP_STAGGER_MS;
      animatedItems.push({ el, dx, dy, delay });
    });

    if (animatedItems.length === 0) {
      return;
    }

    // Force layout so inverted transforms are committed before transitioning.
    void listRef.current?.offsetHeight;

    const cleanups: Array<() => void> = [];
    const rafId = requestAnimationFrame(() => {
      for (const { el, delay } of animatedItems) {
        const duration = FLIP_DURATION_MS;
        el.style.transition = `transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`;
        el.style.transform = 'translate3d(0, 0, 0)';

        const clearStyles = () => {
          el.style.transform = '';
          el.style.transition = '';
        };

        const onTransitionEnd = (event: TransitionEvent) => {
          if (event.target === el && event.propertyName === 'transform') {
            clearStyles();
            el.removeEventListener('transitionend', onTransitionEnd);
          }
        };

        el.addEventListener('transitionend', onTransitionEnd);
        const timeoutId = window.setTimeout(() => {
          clearStyles();
          el.removeEventListener('transitionend', onTransitionEnd);
        }, duration + delay + 80);

        cleanups.push(() => {
          window.clearTimeout(timeoutId);
          el.removeEventListener('transitionend', onTransitionEnd);
          clearStyles();
        });
      }
    });

    return () => {
      cancelAnimationFrame(rafId);
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [isExpanded]);

  useEffect(() => {
    return () => {
      if (expandOpenTimerRef.current !== null) {
        window.clearTimeout(expandOpenTimerRef.current);
        expandOpenTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isExpanded || isPreviewMode) {
      return;
    }

    let rafId = 0;

    const updateActiveByProximity = () => {
      rafId = 0;
      if (performance.now() < suppressScrollUntilRef.current) {
        return;
      }

      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollTop <= 16) {
        setActiveIndex((prev) => (prev === 0 ? prev : 0));
        return;
      }
      if (window.innerHeight + scrollTop >= docHeight - 24) {
        const lastIndex = PROJECTS.length - 1;
        setActiveIndex((prev) => (prev === lastIndex ? prev : lastIndex));
        return;
      }

      const targetY = window.innerHeight / 3;
      let bestIndex = 0;
      let bestDist = Infinity;

      sentinelRefs.current.forEach((node, index) => {
        if (!node) {
          return;
        }
        const rect = node.getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        const dist = Math.abs(mid - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIndex = index;
        }
      });

      setActiveIndex((prev) => (prev === bestIndex ? prev : bestIndex));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) {
        return;
      }
      rafId = requestAnimationFrame(updateActiveByProximity);
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isExpanded, isPreviewMode]);

  const handleSelectItem = (index: number) => {
    if (expandOpenTimerRef.current !== null) {
      window.clearTimeout(expandOpenTimerRef.current);
      expandOpenTimerRef.current = null;
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    suppressScrollUntilRef.current = performance.now() + (reducedMotion ? 150 : 1050);
    setIsPreviewMode(false);
    setActiveIndex(index);
    requestAnimationFrame(() => {
      itemRefs.current[index]?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  return (
    <div className="home-container">
      <div className="works-contain">
        <div className="works-heading">
          <h1 className="h2-tag">( Works )</h1>
          <button
            type="button"
            className="works-expand-btn"
            onClick={handleToggleExpand}
            aria-expanded={isExpanded}
          >
            {isExpanded ? (
              <>
                <Minimize2 size={15} aria-hidden="true" />
                <span>Collapse</span>
              </>
            ) : (
              <>
                <Maximize2 size={15} aria-hidden="true" />
                <span>Expand</span>
              </>
            )}
          </button>
        </div>

        <ul
          ref={listRef}
          className={isExpanded ? 'works-timeline' : 'works-grid'}
        >
          {PROJECTS.map((project, index) => {
            if (!isExpanded) {
              return (
                <li
                  key={project.slug}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                >
                  <button
                    type="button"
                    className="work-card"
                    onClick={() => handleExpandToProject(index)}
                  >
                    <div className="work-card-media" aria-hidden="true">
                      <img
                        src={project.logo}
                        alt=""
                        width={800}
                        height={800}
                        className="work-card-logo"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>

                    <div className="work-card-footer">
                      <h2 className="work-card-title">
                        <span className="work-card-number">{project.number}.</span>
                        {project.title}
                      </h2>
                      <span className="work-card-plus" aria-hidden="true">
                        <Plus size={15} />
                      </span>
                    </div>
                  </button>
                </li>
              );
            }

            const isActive = index === activeIndex;

            return (
              <li
                key={project.slug}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                className={`works-timeline-item ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <div
                  ref={(el) => {
                    sentinelRefs.current[index] = el;
                  }}
                  aria-hidden="true"
                  className="timeline-sentinel"
                />

                <button
                  type="button"
                  className="timeline-meta"
                  onClick={() => handleSelectItem(index)}
                  aria-expanded={isActive}
                >
                  <span className="timeline-meta-icon" aria-hidden="true">
                    <img
                      src={project.logo}
                      alt=""
                      width={800}
                      height={800}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="timeline-meta-text">
                    <span className="timeline-meta-title">
                      <span className="timeline-meta-number">{project.number}.</span>
                      {project.title}
                    </span>
                    <span className="timeline-meta-subtitle">{project.category}</span>
                  </span>
                </button>

                <article
                  className="timeline-card"
                  onClick={(event) => {
                    if (isActive) {
                      return;
                    }
                    if (isElement(event.target) && event.target.closest('a, button')) {
                      return;
                    }
                    handleSelectItem(index);
                  }}
                >
                  <div className="timeline-card-body">
                    <div className="timeline-card-header">
                      <div className="timeline-card-title-row">
                        <h2 className="timeline-card-title">{project.title}</h2>
                        <button
                          type="button"
                          className="timeline-card-plus"
                          aria-label={isActive ? `Collapse ${project.title}` : `Expand ${project.title}`}
                          aria-expanded={isActive}
                          onClick={(event) => {
                            event.stopPropagation();
                            if (isActive) {
                              if (expandOpenTimerRef.current !== null) {
                                window.clearTimeout(expandOpenTimerRef.current);
                                expandOpenTimerRef.current = null;
                              }
                              setIsPreviewMode(true);
                              setActiveIndex(-1);
                            } else {
                              handleSelectItem(index);
                            }
                          }}
                        >
                          <Plus size={15} aria-hidden="true" />
                        </button>
                      </div>
                      <p className="timeline-card-desc">{project.description}</p>
                    </div>

                    <div className="timeline-card-expand" aria-hidden={!isActive}>
                      <div className="timeline-card-expand-inner">
                        <div className="timeline-card-details">
                          <div className="timeline-card-media" aria-hidden="true">
                            {project.mediaKind === 'mobile' ? (
                              <div className="timeline-mobile-grid">
                                {project.images.map((src, imgIdx) => (
                                  <div
                                    key={`${project.slug}-tl-${imgIdx}`}
                                    className="timeline-mobile-frame"
                                  >
                                    <img
                                      src={src}
                                      alt=""
                                      width={540}
                                      height={1196}
                                      loading="lazy"
                                      decoding="async"
                                    />
                                  </div>
                                ))}
                              </div>
                            ) : (
                              project.images[0] && (
                                <div className="timeline-desktop-frame">
                                  <img
                                    src={project.images[0]}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                  />
                                </div>
                              )
                            )}
                          </div>

                          {project.highlights.length > 0 && (
                            <div className="timeline-highlights-box">
                              <ul className="timeline-highlights">
                                {project.highlights.map((item) => (
                                  <li key={item} className="timeline-highlight-item">
                                    <span className="timeline-highlight-dot" aria-hidden="true" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="timeline-card-actions">
                            <ul className="timeline-tags" aria-label="Technologies used">
                              {project.tags.map((tag) => (
                                <li key={tag} className="timeline-tag">
                                  {tag}
                                </li>
                              ))}
                            </ul>

                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="timeline-cta"
                              tabIndex={isActive ? undefined : -1}
                            >
                              <span>View on GitHub</span>
                              <ArrowUpRight size={15} aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default ProjectPage;
