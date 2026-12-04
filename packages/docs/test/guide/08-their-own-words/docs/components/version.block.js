// `::: version <path>`: the name and the version of a package.json, by
// its path from the page. The version on the page is the one in the file.
export default (info, body, { read }) => {
  const path = info.trim();
  const text = read(path);
  if (text === undefined) throw new Error(`${path} leads to no file`);
  const { name, version } = JSON.parse(text);
  return `<p class="version"><code>${name}</code> ${version}</p>`;
};
