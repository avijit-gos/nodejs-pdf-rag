/** @format */

function removeDuplicateContent(docs, thresholdRatio = 0.1) {
  let linecount = new Set();
  const pageLine = docs.map((doc) =>
    doc.pageContent.split("\n").map((line) => line.trim())
  );

  pageLine.map((lines) => {
    new Set(lines).forEach((line) => {
      if (line) linecount[line] = (linecount[line] || 0) + 1;
    });
  });

  const threshold = docs.length * thresholdRatio;

  const boilerplate = new Set(
    Object.entries(linecount)
      .filter(([line, count]) => {
        count >= threshold;
      })
      .map((line) => line)
  );
  return docs.map((doc, i) => ({
    ...doc,
    pageContent: pageLine[i]
      .filter((line) => !boilerplate.has(line))
      .join("\n"),
  }));
}

function sanitizeText(text) {
  return text
    .normalize("NFKC")
    .replace(/(\w)-\n(\w)/g, "$1$2")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/([^\n])\n([^\n])/g, "$1 $2")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
    .trim();
}

export const sanitizeDocument = (docs) => {
  try {
    // remove duplicate content
    const afterRemoval = removeDuplicateContent(docs);

    return afterRemoval.map((doc) => ({
      ...doc,
      pageContent: sanitizeText(doc.pageContent),
    }));
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};
