import sanitizeHtml from "sanitize-html";

export const renderSafeHtml = (htmlString) => {
  // Allow only certain tags and attributes
  const clean = sanitizeHtml(htmlString, {
    allowedTags: ["b", "i", "em", "strong", "a", "p", "br"],
    allowedAttributes: {
      a: ["href", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto"],
  });

  return clean;
};
