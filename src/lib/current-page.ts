/** The `aria-current` value for a link: "page" when it leads to the page it's on. */
export function ariaCurrent(href: string, page: URL) {
  // Builds report `/about.html` for `/about`, and the dev server may leave out the last slash.
  const normalize = (path: string) => path.replace(/\.html$|\/$/, "");
  return normalize(href) === normalize(page.pathname) ? "page" : undefined;
}
