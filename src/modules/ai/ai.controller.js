import { asyncHandler } from "../../utils/helpers.js";
import * as aiService from "./ai.service.js";

/** POST /api/ai/chat (buyer) */
export const chat = asyncHandler(async (req, res) => {
  const data = await aiService.chatWithAssistant(
    req.body?.message,
    req.body?.history
  );
  res.json({ success: true, data });
});

/** POST /api/ai/batch-description (operator) */
export const batchDescription = asyncHandler(async (req, res) => {
  const data = await aiService.writeBatchDescription(req.body || {});
  res.json({ success: true, data });
});
