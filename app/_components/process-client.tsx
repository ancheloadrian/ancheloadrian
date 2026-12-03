"use client";

import { Children, cloneElement, isValidElement, useSyncExternalStore, type ReactElement, type ReactNode } from "react";
import type { Chapter } from "../_lib/chapters";
import { getTimeline, scrollToChapter, subscribe } from "../_scene/timeline";
import { cx } from "./ui";

/** The active chapter index, re-rendering only when it changes. */
export function useActiveChapter() {
  return useSyncExternalStore(
    subscribe,
    () => getTimeline().active,
    () => 0,
  );
}

/**
 * The editorial chapter list from the reference: a small number and label,
 * then a large light title. The active chapter is in ink, the rest recede.
 * Each item is a link, so it works with a keyboard and without JavaScript.
 */
export function ChapterNav({ chapters }: { chapters: ReadonlyArray<Chapter> }) {
  const active = useActiveChapter();
  return (
    <nav aria-label="Chapters" className="chapter-nav">
      <ol className="chapter-list">
        {chapters.map((chapter, index) => {
          const current = index === active;
          return (
            <li key={chapter.id}>
              <a
                href={`#chapter-${chapter.id}`}
                aria-current={current ? "step" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToChapter(index);
                  history.replaceState(null, "", `#${chapter.id}`);
                }}
                className={cx("chapter-link group", current ? "is-current" : "")}
              >
                <span className="chapter-link-meta type-label">
                  <span className="font-mono text-[0.6875rem] tracking-normal">{chapter.number}</span>
                  <span className="chapter-link-label">{chapter.label}</span>
                </span>
                <span className="chapter-link-title">
                  {chapter.title}
                  <span aria-hidden="true" className="chapter-link-dot" />
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Marks the active chapter's article; CSS shows one at a time in the live layout. */
export function ChapterPanels({ children }: { children: ReactNode }) {
  const active = useActiveChapter();
  return (
    <div className="chapter-panels">
      {Children.map(children, (child, index) =>
        isValidElement(child)
          ? cloneElement(child as ReactElement<{ "data-active"?: string }>, { "data-active": index === active ? "true" : "false" })
          : child,
      )}
    </div>
  );
}
