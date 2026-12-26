// Escape special regex characters so user input like "+91 987" matches literally
export const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
