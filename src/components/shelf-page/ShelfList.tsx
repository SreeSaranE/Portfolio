import { getAppLogo, getAppLogoFit } from './shelfData';
import type { NodeDef } from './shelfData';
import './ShelfList.css';

interface ShelfSection {
  title: string;
  items: Array<NodeDef>;
}

interface ShelfListProps {
  sections: Array<ShelfSection>;
}

export function ShelfList({ sections }: ShelfListProps) {
  return (
    <div className="shelf-list">
      {sections.map((section) => (
        <section key={section.title} className="shelf-list-section">
          <h2 className="shelf-list-section-title">{section.title}</h2>
          <ul className="shelf-list-items">
            {section.items.map((item) => {
              const logo = getAppLogo(item.id);
              const fit = getAppLogoFit(item.id);

              const content = (
                <>
                  {logo && (
                    <div
                      className="shelf-row-logo-wrap"
                      style={fit && { backgroundColor: fit.bg }}
                    >
                      <img
                        src={logo}
                        alt=""
                        className="shelf-row-logo"
                        style={fit && { transform: `scale(${fit.zoom})` }}
                      />
                    </div>
                  )}
                  <div className="shelf-row-body">
                    <div className="shelf-row-top">
                      <h3 className="shelf-row-name">{item.name}</h3>
                      <span className="shelf-row-tag">{item.role}</span>
                    </div>
                    <p className="shelf-row-desc">{item.description}</p>
                  </div>
                </>
              );

              return (
                <li key={item.id} className="shelf-list-item">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shelf-list-link"
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="shelf-list-link">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default ShelfList;
