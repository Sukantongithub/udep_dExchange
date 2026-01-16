import express from "express";
import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";
import { authenticateToken } from "./errorHandler.js";

const router = express.Router();

// GET POLICIES FOR DATASET
router.get("/:datasetId", authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("policies")
      .select("*")
      .eq("dataset_id", req.params.datasetId);

    if (error) {
      logger.error("Fetch policies error:", error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ policies: data || [] });
  } catch (err) {
    logger.error("Get policies error:", err);
    res.status(500).json({ error: "Failed to fetch policies" });
  }
});

// CREATE POLICY
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { dataset_id, type, definition } = req.body;

    if (!dataset_id || !type || !definition) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const { data, error } = await supabase.from("policies").insert([
      {
        dataset_id,
        type,
        definition,
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      logger.error("Create policy error:", error);
      return res.status(400).json({ error: error.message });
    }

    logger.info(`Policy created for dataset ${dataset_id}`);
    res.status(201).json({ message: "Policy created", data });
  } catch (err) {
    logger.error("Create policy error:", err);
    res.status(500).json({ error: "Failed to create policy" });
  }
});

export default router;
