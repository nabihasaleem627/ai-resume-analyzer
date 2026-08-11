import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { resumes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { analyzeResume } from "@/lib/services/resumeAnalyzer";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result = await db
      .select()
      .from(resumes)
      .where(eq(resumes.id, id))
      .limit(1);

    if (!result.length) {
      return NextResponse.json(
        { success: false, error: "Resume not found" },
        { status: 404 }
      );
    }

    const resume = result[0];

    if (!resume.extractedText) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No extracted text available. Cannot analyze resume without text content.",
        },
        { status: 400 }
      );
    }

    const analysisResult = await analyzeResume(resume.extractedText);

    await db
      .update(resumes)
      .set({
        analysisResult: analysisResult as unknown as Record<string, unknown>,
        score: analysisResult.score,
        status: "analyzed",
        updatedAt: new Date(),
      })
      .where(eq(resumes.id, id));

    return NextResponse.json({
      success: true,
      analysisResult,
      score: analysisResult.score,
    });
  } catch (err) {
    console.error("[Analyze] Error:", err);
    return NextResponse.json(
      { success: false, error: "Analysis failed" },
      { status: 500 }
    );
  }
}
