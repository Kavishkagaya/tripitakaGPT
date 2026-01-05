import { SearchResult } from "./vector-search";

export function buildRAGContext(
  query: string,
  results: SearchResult[]
): string {
  if (!results || results.length === 0) {
    return `You are an expert assistant for the Tripitaka (Pali Canon).
No relevant references were found in the database for this query.
Please answer based on your general knowledge.

User Question: ${query}`;
  }

  const referenceText = results
    .map((result, index) => {
      const headers: string[] = [];

      // Build hierarchy chain
      if (result.h1Sin) headers.push(result.h1Sin);
      if (result.h2Sin) headers.push(result.h2Sin);
      if (result.h3Sin) headers.push(result.h3Sin);
      if (result.h4Sin) headers.push(result.h4Sin);
      if (result.h5Sin) headers.push(result.h5Sin);
      if (result.h6Sin) headers.push(result.h6Sin);

      const hierarchy =
        headers.length > 0 ? `Headers: ${headers.join(" > ")}` : "";

      const sinhalaContent = result.contentSin
        ? `Sinhala Content:\n${result.contentSin}`
        : "";
      const paliContent = result.contentPali
        ? `Pali Content:\n${result.contentPali}`
        : "";

      const content = [sinhalaContent, paliContent].filter(Boolean).join("\n");

      return `Reference ${index + 1} [Book: ${result.bookSlug}, Page: ${result.pageNumber}, Relevance: ${(result.similarity * 100).toFixed(1)}%]
${hierarchy}
${content}`;
    })
    .join("\n\n");

  return `You are an expert assistant for the Tripitaka (Pali Canon). Use the following references to answer questions accurately and faithfully.
If the answer is not found in the references, you may supplement with general knowledge but clearly indicate when you are doing so.

${referenceText}

---

User Question: ${query}`;
}
