// The HTML of the file the element names, as it is: a chapter's figure,
// or the gallery under the guide.
export default function Raw({ file }) {
  return file ? <div dangerouslySetInnerHTML={{ __html: file.text }} /> : null;
}
