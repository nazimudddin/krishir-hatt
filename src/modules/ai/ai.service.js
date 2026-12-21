import { createHttpError } from "../../utils/helpers.js";
import { Batch } from "../batch/batch.model.js";
import { Crop } from "../crop/crop.model.js";

const DEFAULT_MODEL = "gemini-flash-lite-latest";
// Tried in order when the configured model is retired, overloaded or rate-limited.
const FALLBACK_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
];
// Models that Gemini reported as retired (404); skipped on later calls.
const retiredModels = new Set();

const getConfig = () => {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  const configured = String(process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  const models = [...new Set([configured, ...FALLBACK_MODELS].filter(Boolean))];
  return { apiKey, models };
};

async function requestGemini({ apiKey, model, systemInstruction, contents }) {
  let response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 700,
          },
        }),
        signal: AbortSignal.timeout(30000),
      }
    );
  } catch (error) {
    return {
      retryable: true,
      error: createHttpError(
        503,
        error?.name === "TimeoutError"
          ? "The AI assistant took too long to respond. Please try again."
          : "Could not reach the Gemini AI service right now."
      ),
    };
  }

  const data = await response.json().catch(() => null);

  if (response.status === 429) {
    return {
      retryable: true,
      error: createHttpError(
        429,
        "The AI assistant has reached its free-tier limit. Please wait a moment and try again."
      ),
    };
  }
  if (response.status === 404) {
    // Model retired for this API key - remember it and try the next one.
    retiredModels.add(model);
    return { retryable: true, retired: true };
  }
  if (!response.ok) {
    const reason =
      data?.error?.message || `Gemini returned an error (${response.status}).`;
    // 503/500/502/504 (e.g. "high demand") and other server-side faults: try the next model.
    const retryable = response.status >= 500;
    return {
      retryable,
      error: createHttpError(
        retryable ? 503 : 502,
        `AI service error: ${reason}`
      ),
    };
  }

  const text = (data?.candidates?.[0]?.content?.parts || [])
    .map((part) => part?.text || "")
    .join("")
    .trim();

  if (!text) {
    return {
      retryable: true,
      error: createHttpError(502, "The AI assistant returned an empty reply."),
    };
  }
  return { text };
}

async function callGemini({ systemInstruction, contents }) {
  const { apiKey, models } = getConfig();

  if (!apiKey) {
    throw createHttpError(
      503,
      "The AI assistant is not configured yet. Add GEMINI_API_KEY to the server environment."
    );
  }

  const candidates = models.filter((model) => !retiredModels.has(model));
  // If everything was marked retired, retry the configured list once.
  const modelsToTry = candidates.length ? candidates : models;

  let lastError = null;
  for (const model of modelsToTry) {
    const result = await requestGemini({
      apiKey,
      model,
      systemInstruction,
      contents,
    });
    if (result.text) return result.text;
    if (result.error) lastError = result.error;
    if (!result.retryable) break;
  }

  throw (
    lastError ||
    createHttpError(503, "The AI assistant is temporarily unavailable. Please try again.")
  );
}

/** Buyer: Harvest Assistant chatbot with live open-batch context from MongoDB. */
export async function chatWithAssistant(message, history = []) {
  const text = String(message || "").trim();
  if (!text) throw createHttpError(400, "Please type a message.");
  if (text.length > 1200) {
    throw createHttpError(400, "Message is too long. Keep it under 1200 characters.");
  }

  const [batches, crops] = await Promise.all([
    Batch.find({ status: "open", availableKg: { $gt: 0 } })
      .sort({ harvestDate: 1 })
      .limit(30)
      .select({
        title: 1,
        cropName: 1,
        category: 1,
        district: 1,
        farmName: 1,
        harvestDate: 1,
        availableKg: 1,
        totalKg: 1,
        pricePerKg: 1,
        minOrderKg: 1,
        deliveryCharge: 1,
      })
      .lean(),
    Crop.find({ isActive: true }).select({ name: 1, category: 1, season: 1 }).lean(),
  ]);

  const batchLines = batches.length
    ? batches
        .map(
          (b, index) =>
            `${index + 1}. "${b.title}" — ${b.cropName} (${b.category}) from ${
              b.farmName || "a local farm"
            }, ${b.district}. Harvest ${new Date(b.harvestDate).toLocaleDateString(
              "en-GB",
              { day: "numeric", month: "short", year: "numeric" }
            )}. ${b.availableKg} kg available of ${b.totalKg} kg. BDT ${
              b.pricePerKg
            }/kg, min order ${b.minOrderKg} kg, delivery BDT ${b.deliveryCharge}.`
        )
        .join("\n")
    : "No open batches are available right now.";

  const cropLines = crops.length
    ? crops.map((c) => `${c.name} (${c.category}, season: ${c.season || "n/a"})`).join("; ")
    : "No crops listed.";

  const systemInstruction = `You are "Krishi Assistant", a friendly, concise farm-produce assistant for KrishiHaat, a Bangladeshi farm-to-home harvest pre-order platform. Buyers pre-order upcoming harvests in kg and pay online. Only answer questions about KrishiHaat, its open harvest batches, crops, districts, pricing, delivery, storage tips and simple recipes. Use ONLY the live data below when recommending batches; never invent batches, prices or availability. If nothing matches, say so and suggest what is available. Keep answers short (under 160 words), warm and practical, in the user's language (English or Bangla). Money is in BDT (৳).\n\nLIVE OPEN BATCHES:\n${batchLines}\n\nCROPS ON KRISHIHAAT:\n${cropLines}`;

  const safeHistory = Array.isArray(history)
    ? history
        .slice(-6)
        .filter((item) => item && (item.role === "user" || item.role === "model"))
        .map((item) => ({
          role: item.role,
          parts: [{ text: String(item.text || item.content || "").slice(0, 1000) }],
        }))
        .filter((item) => item.parts[0].text.trim())
    : [];

  const reply = await callGemini({
    systemInstruction,
    contents: [
      ...safeHistory,
      { role: "user", parts: [{ text }] },
    ],
  });

  return { reply, batchesConsidered: batches.length };
}

/** Operator: AI batch description writer (optional second AI feature). */
export async function writeBatchDescription(payload = {}) {
  const cropName = String(payload.cropName || "").trim();
  const district = String(payload.district || "").trim();
  const keywords = String(payload.keywords || "").trim();

  if (!cropName) throw createHttpError(400, "Crop name is required.");

  const systemInstruction = `You write attractive, honest product descriptions for KrishiHaat harvest batches (Bangladeshi farm pre-order platform). Return only 2-3 sentences (35-70 words), no markdown, no emojis, emphasising freshness, traceability, farm quality and packing. Do not invent certifications or prices.`;

  const prompt = `Write a batch description for ${cropName}${
    district ? ` grown in ${district}, Bangladesh` : ""
  }.${keywords ? ` Include these details: ${keywords}.` : ""}`;

  const description = await callGemini({
    systemInstruction,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  return { description };
}
