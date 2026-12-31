import { NextResponse, type NextRequest } from "next/server";
import axios from "axios";

export async function POST(request: NextRequest) {
  if (!process?.env?.NEXT_PUBLIC_API_URL) {
    return NextResponse.json(
      {
        error: "API URL is not defined",
      },
      {
        status: 500,
      },
    );
  }
  try {
    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (!text) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }
    const locale = body?.locale === "es" ? "es" : "en";
    const language = locale === "es" ? "Spanish" : "English";
    const { data } = await axios.post(
      process?.env?.NEXT_PUBLIC_API_URL,
      {
        text: `${text}\n\nReply in ${language}.`,
        locale,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        { error: error.message },
        { status: error.response?.status || 500 },
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
