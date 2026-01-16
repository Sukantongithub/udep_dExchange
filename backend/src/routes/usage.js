import express from "express";
import { v4 as uuidv4 } from "uuid";
import { authenticateToken } from "../middleware/errorHandler.js";
import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";

const router = express.Router();

// LOG USAGE EVENT
router.post("/log", authenticateToken, async (req, res) => {
  try {
    const { dataset_id, event_type, amount } = req.body;

    if (!dataset_id || !event_type || !amount) {
      return res
        .status(400)
        .json({ error: "dataset_id, event_type, and amount required" });
    }

    const usageId = uuidv4();

    const { data, error } = await supabase.from("usage_events").insert([
      {
        id: usageId,
        user_id: req.user.id,
        dataset_id,
        event_type,
        amount,
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      logger.error("Log usage error:", error);
      return res.status(400).json({ error: error.message });
    }

    logger.info(`Usage logged: ${event_type} for dataset ${dataset_id}`);
    res.status(201).json({ message: "Usage logged", usageId });
  } catch (err) {
    logger.error("Log usage error:", err);
    res.status(500).json({ error: "Failed to log usage" });
  }
});

// GET USAGE SUMMARY
router.get("/summary", authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("usage_events")
      .select("event_type, amount")
      .eq("user_id", req.user.id);

    if (error) {
      logger.error("Fetch usage error:", error);
      return res.status(400).json({ error: error.message });
    }

    const summary = {
      total_api_calls: 0,
      total_storage_gb: 0,
      total_egress_gb: 0,
    };

    data?.forEach((event) => {
      if (event.event_type === "api_call")
        summary.total_api_calls += event.amount;
      if (event.event_type === "storage")
        summary.total_storage_gb += event.amount;
      if (event.event_type === "egress")
        summary.total_egress_gb += event.amount;
    });

    res.json(summary);
  } catch (err) {
    logger.error("Get usage summary error:", err);
    res.status(500).json({ error: "Failed to fetch usage summary" });
  }
});

export default router;
