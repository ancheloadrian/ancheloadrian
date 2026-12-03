import { contact, profile } from "../_lib/content";
import { ArrowUpIcon, ArrowUpRightIcon, SparkleIcon } from "./ui";

/**
 * The closing invitation in the display serif, and a graphite footer whose
 * raised corner steps up beside the second line, mirroring the hero panel.
 */
export default function ContactFooter() {
  const year = 2026;
  return (
    <section id="contact" aria-labelledby="contact-title" className="contact relative mt-[clamp(7rem,14vw,13rem)] @container">
      <div className="px-gutter">
        <h2 id="contact-title" className="contact-title type-display">
          <span className="block whitespace-nowrap">
            Let<span className="type-apostrophe">’</span>s build
          </span>{" "}
          <span className="block w-fit whitespace-nowrap">Something.</span>
        </h2>
      </div>

      <footer className="contact-panel on-dark relative mx-gutter mb-gutter text-paper">
        {/* Raised corner beside "SOMETHING." (wide screens). */}
        <div aria-hidden="true" className="contact-raise absolute right-0 bg-graphite">
          <SparkleIcon className="absolute top-[30%] left-[30%] size-3 text-paper/40" />
          <SparkleIcon className="absolute top-[55%] left-[62%] size-2 text-paper/30" />
        </div>
        <div aria-hidden="true" className="contact-fillet absolute" />

        <div className="relative rounded-[clamp(1.5rem,4cqw,4.5rem)] bg-graphite px-[clamp(1.25rem,4cqw,4rem)] pt-[clamp(2.5rem,5cqw,4.5rem)] pb-8 md:rounded-tr-none">
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="type-label text-smoke">Email</h3>
              <a
                href={`mailto:${contact.email}`}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-[0.9375rem] font-medium break-all text-ink transition-transform duration-300 hover:-translate-y-0.5"
              >
                {contact.email}
              </a>
            </div>
            <div>
              <h3 className="type-label text-smoke">Telephone</h3>
              <a href={`tel:${contact.phoneTel}`} className="mt-3 block text-[1.0625rem] font-normal underline decoration-paper/30 decoration-[0.5px] underline-offset-[0.3em] hover:decoration-paper">
                {contact.phoneDisplay}
              </a>
            </div>
            <div>
              <h3 className="type-label text-smoke">Based in</h3>
              <p className="mt-3 text-[1.0625rem] font-normal">{contact.location}</p>
            </div>
            <div>
              <h3 className="type-label text-smoke">Links</h3>
              <ul className="mt-3 grid gap-2 text-[1.0625rem] font-normal">
                <li>
                  <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 underline decoration-paper/30 decoration-[0.5px] underline-offset-[0.3em] hover:decoration-paper">
                    LinkedIn
                    <span className="sr-only"> (opens in a new tab)</span>
                    <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
                <li>
                  <a href={contact.cvUrl} download={contact.cvDownloadName} className="underline decoration-paper/30 decoration-[0.5px] underline-offset-[0.3em] hover:decoration-paper">
                    CV (PDF)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-[clamp(3rem,7cqw,6rem)] flex flex-wrap items-center justify-between gap-4 border-t border-graphite-line pt-6 text-[0.8125rem] font-normal text-smoke">
            <p>
              © {year} {profile.fullName}
            </p>
            <p className="max-sm:order-3 max-sm:w-full">Set in Bodoni Moda and Outfit.</p>
            <a href="#top" className="inline-flex items-center gap-2 text-paper hover:opacity-70">
              Back to top
              <ArrowUpIcon className="size-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </section>
  );
}
