import { pgTable, serial, text, timestamp, integer, index, vector } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const tipitakaContent = pgTable(
  "tipitaka_content",
  {
    id: serial("id").primaryKey(),
    bookSlug: text("book_slug").notNull(),
    pageNumber: integer("page_number").notNull(),

    // Sinhala Content (Primary for decisions)
    h1Sin: text("h1_sin"),
    h2Sin: text("h2_sin"),
    h3Sin: text("h3_sin"),
    h4Sin: text("h4_sin"),
    h5Sin: text("h5_sin"),
    h6Sin: text("h6_sin"),
    contentSin: text("content_sin").notNull(),

    // Pali Content (Kept nullable for reference/display, ignored for decisions)
    h1Pali: text("h1_pali"),
    h2Pali: text("h2_pali"),
    h3Pali: text("h3_pali"),
    h4Pali: text("h4_pali"),
    h5Pali: text("h5_pali"),
    h6Pali: text("h6_pali"),
    contentPali: text("content_pali"),

    // Vector Embedding
    // Note: 300 dimensions is standard for FastText.
    // If using OpenAI (text-embedding-3-small), change to 1536.
    embedding: vector("embedding", { dimensions: 300 }).notNull(),
    
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    // Composite index for fast lookups by book page
    bookPageIndex: index("idx_book_page").on(table.bookSlug, table.pageNumber),
    
    // HNSW Index for Vector Search
    // Ensure you have run: CREATE EXTENSION IF NOT EXISTS vector;
    embeddingIndex: index("idx_embedding").using(
      "hnsw",
      sql`${table.embedding} vector_cosine_ops`
    ),
  })
);