import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
} from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { getAppLogo, getAppLogoFit } from './shelfData';
import type { NodeDef } from './shelfData';
import './ExpandableShelfList.css';

interface ShelfSection {
  title: string;
  items: Array<NodeDef>;
}

interface ExpandableShelfListProps {
  sections: Array<ShelfSection>;
}

function parentLabel(parent?: string): string {
  if (parent === 'mobile') {
    return 'Mobile Ecosystem';
  }
  if (parent === 'lap') {
    return 'Lap & Workstation';
  }
  if (parent === 'docker') {
    return 'Docker & Self-Hosted';
  }
  return parent ?? '';
}

function formatHost(url?: string): string {
  if (!url) {
    return '';
  }
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function isNode(target: EventTarget | null): target is Node {
  return target !== null && 'nodeType' in target && typeof target.nodeType === 'number';
}

function isElement(target: EventTarget | null): target is Element {
  return isNode(target) && target.nodeType === Node.ELEMENT_NODE;
}

interface ModalDragState {
  pointerId: number;
  startX: number;
  startY: number;
  baseOffsetY: number;
  currentY: number;
  lastY: number;
  lastT: number;
  velY: number;
  locked: boolean;
}

export function ExpandableShelfList({ sections }: ExpandableShelfListProps) {
  const [activeItem, setActiveItem] = useState<NodeDef | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const sourceElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const originRectRef = useRef<DOMRect | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const dragStateRef = useRef<ModalDragState | null>(null);
  const snapAnimRef = useRef<Animation | null>(null);

  const handleOpen = useCallback((item: NodeDef) => {
    if (closingRef.current) {
      return;
    }
    originRectRef.current =
      sourceElsRef.current.get(item.id)?.getBoundingClientRect() ?? null;
    setIsOpen(false);
    setActiveItem(item);
  }, []);

  const finishSwipeClose = useCallback(
    (closingId: string) => {
      setActiveItem(null);
      setIsOpen(false);
      setIsClosing(false);
      closingRef.current = false;
      requestAnimationFrame(() => {
        sourceElsRef.current.get(closingId)?.focus();
      });
    },
    [],
  );

  const handleClose = useCallback(() => {
    if (!activeItem || closingRef.current) {
      return;
    }
    snapAnimRef.current?.cancel();
    snapAnimRef.current = null;
    closingRef.current = true;
    setIsClosing(true);

    const closingId = activeItem.id;
    let done = false;
    const finishClose = () => {
      if (done) {
        return;
      }
      done = true;
      finishSwipeClose(closingId);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetRect = sourceElsRef.current.get(closingId)?.getBoundingClientRect();

    if (!reduced && modalRef.current && targetRect) {
      const from = modalRef.current.getBoundingClientRect();
      const dx =
        targetRect.left + targetRect.width / 2 - (from.left + from.width / 2);
      const dy =
        targetRect.top + targetRect.height / 2 - (from.top + from.height / 2);
      const sx = Math.max(0.45, Math.min(1, targetRect.width / from.width));
      const sy = Math.max(0.25, Math.min(1, targetRect.height / from.height));

      const anim = modalRef.current.animate(
        [
          { transform: 'translate(0, 0) scale(1, 1)', opacity: 1 },
          {
            transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
            opacity: 0.25,
          },
        ],
        {
          duration: 240,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fill: 'forwards',
        },
      );
      anim.onfinish = finishClose;
      anim.oncancel = finishClose;
    } else if (reduced) {
      window.setTimeout(finishClose, 120);
    } else {
      finishClose();
    }
  }, [activeItem, finishSwipeClose]);

  useLayoutEffect(() => {
    if (!activeItem) {
      return;
    }

    const modalEl = modalRef.current;
    const origin = originRectRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduced && modalEl && origin) {
      const to = modalEl.getBoundingClientRect();
      const dx = origin.left + origin.width / 2 - (to.left + to.width / 2);
      const dy = origin.top + origin.height / 2 - (to.top + to.height / 2);
      const sx = Math.max(0.45, Math.min(1, origin.width / to.width));
      const sy = Math.max(0.25, Math.min(1, origin.height / to.height));

      modalEl.animate(
        [
          {
            transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
            opacity: 0.35,
          },
          { transform: 'translate(0, 0) scale(1, 1)', opacity: 1 },
        ],
        {
          duration: 360,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        },
      );
    }

    closeBtnRef.current?.focus();
    const rafId = requestAnimationFrame(() => {
      setIsOpen(true);
    });
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [activeItem]);

  const handleModalPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || closingRef.current) {
      return;
    }
    if (isElement(e.target) && e.target.closest('a, button')) {
      return;
    }

    const modalEl = e.currentTarget;
    let baseOffsetY = 0;
    if (snapAnimRef.current) {
      const computedTransform = getComputedStyle(modalEl).transform;
      if (computedTransform && computedTransform !== 'none') {
        baseOffsetY = new DOMMatrixReadOnly(computedTransform).m42;
      }
      snapAnimRef.current.cancel();
      snapAnimRef.current = null;
      modalEl.style.transform = `translate3d(0, ${baseOffsetY}px, 0)`;
    }

    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseOffsetY,
      currentY: baseOffsetY,
      lastY: e.clientY,
      lastT: performance.now(),
      velY: 0,
      locked: baseOffsetY !== 0,
    };
  }, []);

  const handleModalPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId || closingRef.current) {
      return;
    }

    const modalEl = e.currentTarget;
    const overlayEl = overlayRef.current;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.locked) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) {
        return;
      }
      if (Math.abs(dx) > Math.abs(dy) || modalEl.scrollTop > 0 || dy <= 0) {
        dragStateRef.current = null;
        return;
      }
      drag.locked = true;
      modalEl.setPointerCapture(e.pointerId);
      if (overlayEl) {
        overlayEl.dataset.swiping = 'true';
      }
    }

    const rawY = drag.baseOffsetY + dy;
    const y = rawY < 0 ? rawY * 0.18 : rawY;
    drag.currentY = y;

    const now = performance.now();
    const dt = Math.max(4, now - drag.lastT);
    const instantVel = (e.clientY - drag.lastY) / dt;
    drag.velY = drag.velY * 0.45 + instantVel * 0.55;
    drag.lastY = e.clientY;
    drag.lastT = now;

    modalEl.style.transform = `translate3d(0, ${y}px, 0)`;
    if (overlayEl) {
      overlayEl.style.opacity = String(Math.max(0, 1 - Math.max(0, y) / 320));
    }
  }, []);

  const handleModalPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag || drag.pointerId !== e.pointerId) {
        return;
      }
      dragStateRef.current = null;

      const modalEl = e.currentTarget;
      const overlayEl = overlayRef.current;
      try {
        modalEl.releasePointerCapture(e.pointerId);
      } catch {
        /* ok */
      }
      if (overlayEl) {
        delete overlayEl.dataset.swiping;
      }

      if (!drag.locked) {
        return;
      }

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const recentMove = performance.now() - drag.lastT < 80;
      const effectiveVelY = recentMove ? drag.velY : 0;

      if (activeItem && (drag.currentY > 110 || effectiveVelY > 0.55)) {
        closingRef.current = true;
        setIsClosing(true);

        const closingId = activeItem.id;
        const targetY = Math.max(modalEl.getBoundingClientRect().height + 64, 280);
        const speed = Math.max(0.6, effectiveVelY);
        const duration = reduced
          ? 120
          : Math.max(140, Math.min(240, Math.round((targetY - drag.currentY) / speed)));

        if (overlayEl) {
          overlayEl.style.opacity = '0';
        }

        const exitAnim = modalEl.animate(
          [
            { transform: `translate3d(0, ${drag.currentY}px, 0)`, opacity: 1 },
            { transform: `translate3d(0, ${targetY}px, 0)`, opacity: 0 },
          ],
          {
            duration,
            easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
            fill: 'forwards',
          },
        );
        let done = false;
        const complete = () => {
          if (done) {
            return;
          }
          done = true;
          finishSwipeClose(closingId);
        };
        exitAnim.onfinish = complete;
        exitAnim.oncancel = complete;
        return;
      }

      if (overlayEl) {
        overlayEl.style.opacity = '';
      }

      const snapAnim = modalEl.animate(
        [
          { transform: `translate3d(0, ${drag.currentY}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: reduced ? 140 : 240,
          easing: reduced ? 'ease-out' : 'cubic-bezier(0.22, 1.15, 0.36, 1)',
        },
      );
      snapAnimRef.current = snapAnim;
      snapAnim.onfinish = () => {
        if (snapAnimRef.current === snapAnim) {
          snapAnimRef.current = null;
          modalEl.style.transform = '';
        }
      };
    },
    [activeItem, finishSwipeClose],
  );

  useEffect(() => {
    if (!activeItem) {
      return;
    }

    const isModalScrollable = (el: HTMLDivElement | null) =>
      Boolean(el && el.scrollHeight > el.clientHeight);

    const onWheel = (e: WheelEvent) => {
      const modalEl = modalRef.current;
      if (
        modalEl &&
        isNode(e.target) &&
        modalEl.contains(e.target) &&
        isModalScrollable(modalEl)
      ) {
        const canScrollUp = e.deltaY < 0 && modalEl.scrollTop > 0;
        const canScrollDown =
          e.deltaY > 0 &&
          modalEl.scrollTop + modalEl.clientHeight < modalEl.scrollHeight;
        if (canScrollUp || canScrollDown) {
          return;
        }
      }
      e.preventDefault();
    };

    const scrollKeys = new Set([
      'ArrowUp',
      'ArrowDown',
      'PageUp',
      'PageDown',
      'Home',
      'End',
      ' ',
    ]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }

      if (!scrollKeys.has(e.key)) {
        return;
      }
      if (e.key === ' ' && e.target !== null && 'tagName' in e.target && e.target.tagName === 'BUTTON') {
        return;
      }
      if (!isModalScrollable(modalRef.current)) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeItem, handleClose]);

  const activeLogo = activeItem ? getAppLogo(activeItem.id) : undefined;
  const activeFit = activeItem ? getAppLogoFit(activeItem.id) : undefined;
  const host = activeItem ? formatHost(activeItem.url) : '';

  return (
    <div className="shelf-list-view">
      {sections.map((section) => (
        <section key={section.title} className="shelf-section">
          <h2 className="shelf-section-title">{section.title}</h2>
          <div className="expand-card-list" role="list">
            {section.items.map((item) => {
              const logo = getAppLogo(item.id);
              const fit = getAppLogoFit(item.id);

              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    if (el) {
                      sourceElsRef.current.set(item.id, el);
                    } else {
                      sourceElsRef.current.delete(item.id);
                    }
                  }}
                  type="button"
                  role="listitem"
                  className={`expand-row ${activeItem?.id === item.id ? 'is-active-source' : ''}`}
                  onClick={() => handleOpen(item)}
                >
                  <div className="expand-row-left">
                    {logo && (
                      <div
                        className="expand-row-icon-wrap"
                        style={fit && { backgroundColor: fit.bg }}
                      >
                        <img
                          src={logo}
                          alt={item.name}
                          className="expand-row-icon"
                          style={fit && { transform: `scale(${fit.zoom})` }}
                        />
                      </div>
                    )}
                    <div className="expand-row-meta">
                      <span className="expand-row-name">{item.name}</span>
                      <span className="expand-row-role">{item.role}</span>
                    </div>
                  </div>
                  <span className="expand-row-cta" aria-hidden="true">
                    View
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {activeItem &&
        createPortal(
          <div
            ref={overlayRef}
            className={`expand-overlay ${isOpen ? 'is-open' : ''} ${isClosing ? 'is-closing' : ''}`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                handleClose();
              }
            }}
          >
            <div
              ref={modalRef}
              className="expand-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="expand-modal-title"
              onPointerDown={handleModalPointerDown}
              onPointerMove={handleModalPointerMove}
              onPointerUp={handleModalPointerUp}
              onPointerCancel={handleModalPointerUp}
            >
              <div className="expand-modal-hero">
                <div className="expand-modal-handle" aria-hidden="true" />
                {activeLogo && (
                  <div
                    className="expand-modal-logo-wrap"
                    style={activeFit && { backgroundColor: activeFit.bg }}
                  >
                    <img
                      src={activeLogo}
                      alt={activeItem.name}
                      className="expand-modal-logo"
                      style={
                        activeFit && { transform: `scale(${activeFit.zoom})` }
                      }
                    />
                  </div>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="expand-modal-close"
                  onClick={handleClose}
                  aria-label="Close details"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="expand-modal-header">
                <div className="expand-modal-title-group">
                  <span className="expand-modal-category">
                    {activeItem.category}
                  </span>
                  <h3 id="expand-modal-title" className="expand-modal-title">
                    {activeItem.name}
                  </h3>
                  <span className="expand-modal-role">{activeItem.role}</span>
                </div>

                {activeItem.url && (
                  <a
                    href={activeItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="expand-modal-cta"
                  >
                    <span>Visit</span>
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>

              <div className="expand-modal-body">
                <p className="expand-modal-desc">{activeItem.description}</p>
              </div>

              <div className="expand-modal-footer">
                {activeItem.parent && (
                  <span className="expand-modal-meta-item">
                    Section: <strong>{parentLabel(activeItem.parent)}</strong>
                  </span>
                )}
                {host && <span className="expand-modal-domain">{host}</span>}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default ExpandableShelfList;
