// The pages of the site, in the contents column: the current page lists
// its sections under it. The guide's chapters show their titles, the
// blocks and Live their `nav`, and the API its groups, each group with
// its entries.

const linkOf = (section) => <li key={section.slug}><a href={`#${section.slug}`}>{section.front.nav ?? section.title}</a></li>;

/** The API's groups: a section of `api/` itself is a group, a section of a sub-folder is an entry of the group before it. */
function Groups({ sections }) {
  const groups = [];
  for (const section of sections) {
    if (section.file.split("/").length === 2) groups.push({ section, entries: [] });
    else groups.at(-1)?.entries.push(section);
  }
  return groups.flatMap(({ section, entries }) => [
    <p key={`${section.slug}-group`} className="contents__group">{section.title}</p>,
    <ol key={`${section.slug}-entries`} className="contents__sections contents__sections--plain">
      {entries.map((entry) => <li key={entry.slug}><a href={`#${entry.slug}`}>{entry.front.name ?? entry.title}</a></li>)}
    </ol>,
  ]);
}

function Sections({ page }) {
  if (page.front.template === "api") return <Groups sections={page.sections} />;
  return (
    <ol className="contents__sections">
      {page.sections.map(linkOf)}
      {page.front.template === "guide" ? <li><a href="#built-with">Built with minidoc</a></li> : null}
    </ol>
  );
}

export default function Pages({ page, pages }) {
  return (
    <ol className="contents__pages">
      {pages.map((one) => (
        <li key={one.href}>
          <a href={one.href} aria-current={one.href === page.href ? "page" : undefined}>{one.nav ?? one.title}</a>
          {one.href === page.href ? <Sections page={page} /> : null}
        </li>
      ))}
    </ol>
  );
}
