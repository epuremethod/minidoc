// The open words: each page whose frontmatter says `state: open`, with its question.
export default function Open({ pages }) {
  const open = pages.filter((page) => page.front.state === "open");
  if (open.length === 0) return <p>Nothing is open.</p>;
  return (
    <ul>
      {open.map((page) => (
        <li key={page.href}>
          <a href={page.href}>{page.nav ?? page.title}</a>: {page.front.question}
        </li>
      ))}
    </ul>
  );
}
