import { db } from "./index";
import { tipitakaContent } from "./schema";
import { sql } from "drizzle-orm";
import { z } from "zod";

const SearchResultSchema = z.object({
  id: z.number(),
  contentSin: z.string(),
  similarity: z.number(),
});

export type SearchResult = z.infer<typeof SearchResultSchema>;

/**
 * Search for similar content using vector similarity search
 * @param embedding - 300-dimensional embedding vector
 * @param limit - Maximum number of results to return (default: 5)
 * @returns Array of similar content results
 */
export async function searchSimilarContent(
  embedding: number[],
  limit: number = 5
): Promise<SearchResult[]> {
  if (!embedding || embedding.length === 0) {
    throw new Error("Embedding vector cannot be empty");
  }

  if (embedding.length !== 300) {
    throw new Error(`Expected 300-dimensional embedding, got ${embedding.length}`);
  }

  try {
    // Convert embedding array to pgvector format
    const embeddingStr = `[${embedding.join(",")}]`;

    // Use raw SQL for vector similarity search
    const results = await db.execute(sql`
      SELECT
        id,
        content_sin as "contentSin",
        1 - (embedding <=> ${embeddingStr}::vector) as similarity
      FROM tipitaka_content
      ORDER BY embedding <=> ${embeddingStr}::vector
      LIMIT ${limit}
    `);

    // Validate results against schema
    const validatedResults = z.array(SearchResultSchema).parse(results);
    return validatedResults;
  } catch (error) {
    console.error("Vector search error:", error);
    throw new Error(
      `Failed to search similar content: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
