import { pgTable, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const resumes = pgTable("resumes", {
  id: text("id").primaryKey(),
  originalName: text("original_name").notNull(),
  filename: text("filename").notNull(),
  mimetype: text("mimetype").notNull(),
  size: integer("size").notNull(),
  url: text("url").notNull(),
  filePath: text("file_path").notNull(),
  extractedText: text("extracted_text"),
  analysisResult: jsonb("analysis_result"),
  score: integer("score"),
  status: text("status").notNull().default("uploaded"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Resume = typeof resumes.$inferSelect;
export type NewResume = typeof resumes.$inferInsert;
