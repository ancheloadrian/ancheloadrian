import { navLinks, profile } from "../_lib/content";

/**
 * Small, quiet labels across the top: name on the left, a two-by-two anchor
 * grid in the middle and Contact on the right, as in the reference.
 */
export default function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-40 text-ink">
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-4 px-gutter pt-4 sm:pt-5">
        <a href="#top" className="type-label justify-self-start py-1 whitespace-nowrap">
          <span className="sm:hidden" aria-hidden="true">
            {profile.initials}
          </span>
          <span className="max-sm:sr-only">{profile.fullName}</span>
        </a>

        <nav aria-label="Main">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:gap-x-10">
            {navLinks.map((link, index) => (
              <li key={link.href} className="relative">
                {index === 0 && (
                  <span aria-hidden="true" className="absolute top-1/2 -left-3 -translate-y-1/2 text-[0.5rem]">
                    ▶
                  </span>
                )}
                <a
                  href={link.href}
                  className="type-label block py-1 transition-opacity duration-200 hover:opacity-60"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href="#contact"
          className="type-label justify-self-end py-1 transition-opacity duration-200 hover:opacity-60"
        >
          Contact
        </a>
      </div>
    </header>
  );
}
