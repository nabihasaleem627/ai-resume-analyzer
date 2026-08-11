import fs from "fs";
import path from "path";

export interface ParseResult {
  text: string;
  success: boolean;
  error?: string;
}

export async function parsePDF(filePath: string): Promise<ParseResult> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require("pdf-parse");
    const buffer = fs.readFileSync(filePath);
    // pdf-parse may be either a function or have a default
    const parseFn = typeof pdfParse === "function" ? pdfParse : pdfParse.default;
    const data = await parseFn(buffer);
    const text = (data.text as string)?.trim();
    if (!text || text.length < 10) {
      return {
        text: "",
        success: false,
        error:
          "Could not extract readable text from PDF. The file may be scanned or image-based.",
      };
    }
    return { text, success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      text: "",
      success: false,
      error: `PDF parsing failed: ${message}`,
    };
  }
}

export async function parseDOCX(filePath: string): Promise<ParseResult> {
  try {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ path: filePath });
    const text = result.value?.trim();
    if (!text || text.length < 10) {
      return {
        text: "",
        success: false,
        error: "Could not extract readable text from DOCX file.",
      };
    }
    return { text, success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      text: "",
      success: false,
      error: `DOCX parsing failed: ${message}`,
    };
  }
}

export async function parseResume(
  filePath: string,
  mimetype: string
): Promise<ParseResult> {
  const ext = path.extname(filePath).toLowerCase();

  if (mimetype === "application/pdf" || ext === ".pdf") {
    return parsePDF(filePath);
  } else if (
    mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimetype === "application/msword" ||
    ext === ".docx" ||
    ext === ".doc"
  ) {
    return parseDOCX(filePath);
  } else {
    return {
      text: "",
      success: false,
      error: `Unsupported file type: ${mimetype}`,
    };
  }
}
