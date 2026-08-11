import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";
import { eq } from "drizzle-orm";
import {
  UPLOAD_DIR,
  MAX_FILE_SIZE,
  isAllowedMimeType,
  isAllowedExtension,
  sanitizeFilename,
  ensureUploadDir,
} from "@/lib/uploadConfig";
import { parseResume } from "@/lib/services/resumeParser";
import { analyzeResume } from "@/lib/services/resumeAnalyzer";
import { db } from "@/db";
import { resumes } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    ensureUploadDir();

    const formData = await req.formData();
    const file = formData.get("resume") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate MIME type
    if (!isAllowedMimeType(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file type. Please upload a PDF or DOCX file.`,
        },
        { status: 400 }
      );
    }

    // Validate file extension
    if (!isAllowedExtension(file.name)) {
      return NextResponse.json(
        {
          success: false,
          error: "Unsupported file extension. Please upload a .pdf or .docx file.",
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: `File too large. Maximum size is 5MB. Your file is ${(
            file.size /
            1024 /
            1024
          ).toFixed(2)}MB.`,
        },
        { status: 400 }
      );
    }

    // Generate unique filename
    const ext = path.extname(file.name).toLowerCase();
    const uniqueId = uuidv4();
    const sanitizedOriginal = sanitizeFilename(path.basename(file.name, ext));
    const uniqueFilename = `${sanitizedOriginal}-${uniqueId}${ext}`;
    const filePath = path.join(UPLOAD_DIR, uniqueFilename);

    // Write file to disk
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(filePath, buffer);

    const fileUrl = `/uploads/resumes/${uniqueFilename}`;
    const resumeId = uniqueId;

    // Save initial record to database
    await db.insert(resumes).values({
      id: resumeId,
      originalName: file.name,
      filename: uniqueFilename,
      mimetype: file.type,
      size: file.size,
      url: fileUrl,
      filePath: filePath,
      status: "uploaded",
    });

    // Parse resume text
    let extractedText = "";
    let parseError: string | undefined;

    const parseResult = await parseResume(filePath, file.type);
    if (parseResult.success) {
      extractedText = parseResult.text;
      await db
        .update(resumes)
        .set({ extractedText, status: "parsed", updatedAt: new Date() })
        .where(eq(resumes.id, resumeId));
    } else {
      parseError = parseResult.error;
      console.warn(`[Upload] Parse warning: ${parseError}`);
    }

    // Run AI analysis if we have text
    let analysisResult = null;
    let analysisError: string | undefined;

    if (extractedText) {
      try {
        analysisResult = await analyzeResume(extractedText);
        await db
          .update(resumes)
          .set({
            analysisResult: analysisResult as unknown as Record<string, unknown>,
            score: analysisResult.score,
            status: "analyzed",
            updatedAt: new Date(),
          })
          .where(eq(resumes.id, resumeId));
      } catch (err) {
        analysisError = err instanceof Error ? err.message : "Analysis failed";
        console.error(`[Upload] Analysis error: ${analysisError}`);
      }
    }

    // Fetch the saved record
    const savedResume = await db
      .select()
      .from(resumes)
      .where(eq(resumes.id, resumeId))
      .limit(1);

    return NextResponse.json({
      success: true,
      message: parseError
        ? "Resume uploaded. Text extraction had issues."
        : "Resume uploaded and analyzed successfully",
      resume: {
        id: resumeId,
        originalName: file.name,
        filename: uniqueFilename,
        mimetype: file.type,
        size: file.size,
        url: fileUrl,
        status: savedResume[0]?.status || "uploaded",
        parseError,
        analysisError,
        analysisResult,
        score: analysisResult?.score ?? null,
        createdAt: savedResume[0]?.createdAt,
      },
    });
  } catch (err) {
    console.error("[Upload] Unhandled error:", err);
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
