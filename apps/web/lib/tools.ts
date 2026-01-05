import { z } from 'zod';
import { getEmbedding } from './embedding';
import { searchSimilarContent } from './vector-search';

// Global embedding cache - cleared immediately after use
const embeddingCache = new Map<string, number[]>();

export const tools = {
  embedding: {
    description: 'Generate an embedding vector for Sinhala text. Returns a unique key to use with vectorSearch.',
    inputSchema: z.object({
      text: z.string().describe('The Sinhala text to embed'),
    }),
  },
  vectorSearch: {
    description: 'Search the Tripitaka content database using an embedding key from the embedding tool',
    inputSchema: z.object({
      embeddingKey: z.string().describe('The embedding key returned from the embedding tool'),
      limit: z.number().optional().default(5).describe('Maximum number of results to return (default: 5)'),
    }),
  },
};

// Separate handler functions for tool execution
export async function handleEmbeddingTool(input: { text: string }) {
  try {
    if (!input.text || input.text.trim().length === 0) {
      return {
        success: false,
        error: 'Text cannot be empty',
      };
    }

    const embedding = await getEmbedding(input.text);

    // Generate a unique key and store the embedding
    const key = `emb_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    embeddingCache.set(key, embedding);

    return {
      success: true,
      embeddingKey: key,
      dimensions: embedding.length,
      message: `Generated ${embedding.length}-dimensional embedding. Use this key with vectorSearch.`,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate embedding',
    };
  }
}

export async function handleVectorSearchTool(input: { embeddingKey: string; limit?: number }) {
  try {
    const limit = input.limit ?? 5;

    // Retrieve embedding from cache
    const embedding = embeddingCache.get(input.embeddingKey);

    if (!embedding) {
      return {
        success: false,
        error: `Embedding key '${input.embeddingKey}' not found. Please call the embedding tool first.`,
      };
    }

    // Perform the search
    const results = await searchSimilarContent(embedding, limit);

    // Clear the cache immediately after use
    embeddingCache.delete(input.embeddingKey);

    return {
      success: true,
      results: results.map(r => ({
        id: r.id,
        content: {
          sinhala: r.contentSin,
        },
        similarity: Number((r.similarity * 100).toFixed(2)),
      })),
      count: results.length,
    };
  } catch (error) {
    // Clean up on error too
    embeddingCache.delete(input.embeddingKey);

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to search content',
    };
  }
}
