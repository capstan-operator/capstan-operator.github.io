import { Brand } from './brand';

export interface FooterItem {
  label: string;
  href?: string;
}

export interface FooterColumn {
  heading: string;
  items: FooterItem[];
}

export interface FooterProps {
  brand: string;
  tagline: string;
  columns: FooterColumn[];
  legal: string;
}

export function Footer({ brand, tagline, columns, legal }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="footer-shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand name={brand} />
            <p className="footer-tag">{tagline}</p>
          </div>
          {columns.map((column) => (
            <div className="footer-col" key={column.heading}>
              <h3>{column.heading}</h3>
              <ul>
                {column.items.map((item) => (
                  <li key={item.label}>{item.href ? <a href={item.href}>{item.label}</a> : <span>{item.label}</span>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p>{legal}</p>
        </div>
      </div>
    </footer>
  );
}
