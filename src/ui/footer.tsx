import { footerNote, hero, navLinks, profile } from "../content";

/** `home` is the address of the page the section links belong to, when this footer is on another. */
export function Footer({ home = "" }: { home?: string }) {
  return (
    <footer className="footer">
      <div className="footer-in">
        <a className="logo" href={home || "#top"}>
          {hero.logo} <b>{hero.badge}</b>
          <span className="sr-only">{home ? ", to the home page" : ", back to the top"}</span>
        </a>
        <nav aria-label="Footer">
          {navLinks.map((l) => (
            <a key={l.href} href={`${home}${l.href}`}>
              {l.label}
            </a>
          ))}
        </nav>
        <small>
          © {profile.fullName}.{home ? "" : ` ${footerNote}`}
        </small>
      </div>
    </footer>
  );
}
