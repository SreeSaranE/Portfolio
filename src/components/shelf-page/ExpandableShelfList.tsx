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
  if (parent === 'mobile') {return 'Mobile Ecosystem';}
  if (parent === 'lap') {return 'Lap & Workstation';}
  if (parent === 'docker') {return 'Docker & Self-Hosted';}
  return parent ?? '';
}

function formatHost(url?: string): string {
  if (!url) {return '';}
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function ExpandableShelfList({ sections }: ExpandableShelfListProps) {
  const [activeItem, setActiveItem] = useState<NodeDef | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const sourceElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const originRectRef = useRef<DOMRect | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);

  const handleOpen = useCallback((item: NodeDef) => {
    if (closingRef.current) {return;}
    originRectRef.current =
      sourceElsRef.current.get(item.id)?.getBoundingClientRect() ?? null;
    setActiveItem(item);
  }, []);

  const handleClose = useCallback(() => {
    if (!activeItem || closingRef.current) {return;}
    closingRef.current = true;
    setIsClosing(true);

    const closingId = activeItem.id;
    let done = false;
    const finishClose = () => {
      if (done) {return;}
      done = true;
      setActiveItem(null);
      setIsClosing(false);
      closingRef.current = false;
      requestAnimationFrame(() => {
        sourceElsRef.current.get(closingId)?.focus();
      });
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
  }, [activeItem]);

  useLayoutEffect(() => {
    if (!activeItem) {return;}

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
  }, [activeItem]);

  useEffect(() => {
    if (!activeItem) {return;}

    const isModalScrollable = (el: HTMLDivElement | null) =>
      Boolean(el && el.scrollHeight > el.clientHeight);

    const isNode = (target: EventTarget | null): target is Node =>
      target !== null && 'nodeType' in target && typeof target.nodeType === 'number';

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

    const onTouchMove = (e: TouchEvent) => {
      const modalEl = modalRef.current;
      if (
        !(
          modalEl &&
          isNode(e.target) &&
          modalEl.contains(e.target) &&
          isModalScrollable(modalEl)
        )
      ) {
        e.preventDefault();
      }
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

      if (scrollKeys.has(e.key)) {
        if (e.key === ' ' && e.target !== null && 'tagName' in e.target && e.target.tagName === 'BUTTON') {
          return;
        }
        if (!isModalScrollable(modalRef.current)) {
          e.preventDefault();
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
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
            className={`expand-overlay ${isClosing ? 'is-closing' : ''}`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {handleClose();}
            }}
          >
            <div
              ref={modalRef}
              className="expand-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="expand-modal-title"
            >
              <div className="expand-modal-hero">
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
