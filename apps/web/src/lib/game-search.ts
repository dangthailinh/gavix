/** Fold accents and punctuation so Vietnamese keyboards and publisher spellings both work. */
export function searchKey(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d")
    .replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function matchesGame(tokens: readonly string[], ...fields: string[]) {
  const text = fields.map(searchKey).join(" ");
  return tokens.every(token => text.includes(token));
}
