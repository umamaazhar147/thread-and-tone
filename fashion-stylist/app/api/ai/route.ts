import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({ action:z.string().min(1), prompt:z.string().max(5000).default(""), extra:z.string().max(2000).default("") });
const openai = new OpenAI({ apiKey:process.env.OPENAI_API_KEY });

export async function POST(request: NextRequest) {
  const auth = await requireUser(request);
  if (auth.error) return auth.error;
  try {
    const body = schema.parse(await request.json());
    const instructions = `You are a thoughtful, inclusive personal fashion stylist. Give practical, respectful advice. Never shame bodies, budgets, cultures, religions, or personal preferences. Do not assume gender or body type. Be specific about garments, colours, proportions, layering, footwear and accessories. If information is missing, state reasonable assumptions. Avoid claiming that an outfit is objectively correct.`;
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      instructions,
      input: `Task: ${body.action}\nUser request: ${body.prompt}\nAdditional preferences: ${body.extra}\nReturn a clear, useful answer with short headings and actionable outfit suggestions.`
    });
    return NextResponse.json({result:response.output_text});
  } catch (error:any) {
    return NextResponse.json({error:error?.message || "AI request failed."},{status:400});
  }
}
