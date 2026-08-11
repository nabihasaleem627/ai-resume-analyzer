import { NextResponse } from "next/server";
import { db } from "@/db";
import { resumes } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const allResumes = await db
      .select({
        id: resumes.id,
        originalName: resumes.originalName,
        filename: resumes.filename,
        mimetype: resumes.mimetype,
        size: resumes.size,
        url: resumes.url,
        score: resumes.score,
        status: resumes.status,
        analysisResult: resumes.analysisResult,
        createdAt: resumes.createdAt,
      })
      .from(resumes)
      .orderBy(desc(resumes.createdAt));

    return NextResponse.json({
      success: true,
      resumes: allResumes,
    });
  } catch (err) {
    console.error("[Resumes] Error fetching resumes:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch resumes" },
      { status: 500 }
    );
  }
}
