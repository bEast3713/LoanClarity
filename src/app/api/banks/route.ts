import { NextResponse } from "next/server";

import { createSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({
      banks: [
        {
          id: "seed-sbi",
          bank_name: "SBI Scholar Loan",
          min_rate: 8.15,
          max_rate: 10.5,
          processing_fee: 0,
          moratorium_months: 12,
          max_amount: 2000000,
          updated_at: new Date().toISOString(),
        },
        {
          id: "seed-axis",
          bank_name: "Axis Bank Education Loan",
          min_rate: 13.7,
          max_rate: 15.2,
          processing_fee: 15000,
          moratorium_months: 12,
          max_amount: 4000000,
          updated_at: new Date().toISOString(),
        },
        {
          id: "seed-hdfc",
          bank_name: "HDFC Credila",
          min_rate: 11.0,
          max_rate: 13.5,
          processing_fee: 10000,
          moratorium_months: 12,
          max_amount: 5000000,
          updated_at: new Date().toISOString(),
        },
        {
          id: "seed-canara",
          bank_name: "Canara Bank Vidya Turant",
          min_rate: 9.5,
          max_rate: 11.0,
          processing_fee: 0,
          moratorium_months: 12,
          max_amount: 2000000,
          updated_at: new Date().toISOString(),
        },
        {
          id: "seed-pnb",
          bank_name: "Punjab National Bank",
          min_rate: 8.65,
          max_rate: 10.75,
          processing_fee: 0,
          moratorium_months: 12,
          max_amount: 2000000,
          updated_at: new Date().toISOString(),
        },
      ],
      cached_for_seconds: 0,
    });
  }

  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from("bank_loan_rates")
    .select("*")
    .order("bank_name", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (!data || data.length === 0) {
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "No bank data found, and GOOGLE_GEMINI_API_KEY is missing for live search." },
        { status: 404 }
      );
    }

    try {
      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `Search the internet for the exact latest education loan interest rates in India for these 5 major banks: SBI Scholar Loan, Axis Bank Education Loan, HDFC Credila, Canara Bank Vidya Turant, and Punjab National Bank. Find their minimum interest rate, maximum interest rate, standard processing fee (in INR), maximum loan amount (in INR), and standard moratorium months. Return the data as a JSON array matching the schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "An array of exactly 5 bank loan rate objects.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                bank_name: { type: Type.STRING },
                min_rate: { type: Type.NUMBER },
                max_rate: { type: Type.NUMBER },
                processing_fee: { type: Type.NUMBER },
                moratorium_months: { type: Type.INTEGER },
                max_amount: { type: Type.NUMBER },
              },
              required: ["id", "bank_name", "min_rate", "max_rate", "processing_fee", "moratorium_months", "max_amount"],
            }
          }
        }
      });

      const generatedText = response.text;
      if (!generatedText) throw new Error("No response from AI");
      const aiBanks = JSON.parse(generatedText);

      const res = NextResponse.json({ banks: aiBanks, cached_for_seconds: 3600, source: "Live AI Search" });
      res.headers.set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=60");
      return res;

    } catch (aiError) {
      console.error("Bank AI Search Failed:", aiError);
      return NextResponse.json(
        { error: "No bank data in DB, and Live AI Search failed.", details: String(aiError) },
        { status: 404 }
      );
    }
  }

  const res = NextResponse.json({ banks: data ?? [], cached_for_seconds: 3600, source: "Supabase" });
  res.headers.set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=60");
  return res;
}


