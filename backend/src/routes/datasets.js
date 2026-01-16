import express from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import { authenticateToken } from "../middleware/errorHandler.js";
import { supabase } from "../config/supabase.js";
import { logger } from "../config/logger.js";
import { uploadToR2, deleteFromR2 } from "../utils/r2Storage.js";

const router = express.Router();

// Wrapper for async middleware
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Multer configuration for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "text/csv",
      "application/json",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "application/parquet",
      "application/octet-stream",
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Allow: CSV, JSON, Excel, Parquet"));
    }
  },
});

// GET ALL DATASETS
router.get("/", asyncHandler(authenticateToken), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("datasets")
      .select("*")
      .eq("user_id", req.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      logger.error("Fetch datasets error:", error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ datasets: data || [] });
  } catch (err) {
    logger.error("Get datasets error:", err);
    res.status(500).json({ error: "Failed to fetch datasets" });
  }
});

// GET DATASET BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("datasets")
      .select("*")
      .eq("id", req.params.id)
      .eq("user_id", req.user.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: "Dataset not found" });
    }

    res.json({ dataset: data });
  } catch (err) {
    logger.error("Get dataset error:", err);
    res.status(500).json({ error: "Failed to fetch dataset" });
  }
});

// CREATE DATASET
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, description, privacy_type, file_size } = req.body;

    if (!name || !privacy_type) {
      return res.status(400).json({ error: "Name and privacy_type required" });
    }

    const datasetId = uuidv4();

    const { data, error } = await supabase.from("datasets").insert([
      {
        id: datasetId,
        user_id: req.user.id,
        name,
        description,
        privacy_type,
        file_size: file_size || 0,
        status: "active",
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      logger.error("Create dataset error:", error);
      return res.status(400).json({ error: error.message });
    }

    logger.info(`Dataset created: ${datasetId} by user ${req.user.id}`);
    res.status(201).json({ message: "Dataset created", datasetId });
  } catch (err) {
    logger.error("Create dataset error:", err);
    res.status(500).json({ error: "Failed to create dataset" });
  }
});

// UPDATE DATASET
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { name, description, privacy_type } = req.body;

    const { data, error } = await supabase
      .from("datasets")
      .update({ name, description, privacy_type })
      .eq("id", req.params.id)
      .eq("user_id", req.user.id);

    if (error) {
      logger.error("Update dataset error:", error);
      return res.status(400).json({ error: error.message });
    }

    logger.info(`Dataset updated: ${req.params.id}`);
    res.json({ message: "Dataset updated" });
  } catch (err) {
    logger.error("Update dataset error:", err);
    res.status(500).json({ error: "Failed to update dataset" });
  }
});

// UPLOAD DATASET
router.post(
  "/upload",
  authenticateToken,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file provided" });
      }

      const {
        title,
        description,
        category,
        priceModel,
        priceAmount,
        isPublic,
        tags,
      } = req.body;

      if (!title) {
        return res.status(400).json({ error: "Dataset title required" });
      }

      // Upload to R2
      const r2Upload = await uploadToR2(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      // Parse tags
      const parsedTags = tags
        ? typeof tags === "string"
          ? tags.split(",")
          : tags
        : [];

      // Create dataset record
      const datasetId = uuidv4();
      const { error: insertError } = await supabase.from("datasets").insert({
        id: datasetId,
        owner_id: req.user.id,
        title,
        description: description || null,
        category: category || "general",
        size_bytes: req.file.size,
        row_count: 0, // Will be calculated later
        schema: null, // Will be detected later
        tags: parsedTags,
        license: "proprietary",
        price_model: priceModel || "free",
        price_amount: parseFloat(priceAmount) || 0,
        is_public: isPublic === "true" || isPublic === true,
        storage_path: r2Upload.key,
        file_type: req.file.mimetype,
      });

      if (insertError) {
        logger.error("Dataset creation error:", insertError);
        // Cleanup R2 upload
        await deleteFromR2(r2Upload.key);
        return res.status(400).json({ error: insertError.message });
      }

      logger.info(`Dataset uploaded: ${datasetId} by ${req.user.id}`);
      res.status(201).json({
        message: "Dataset uploaded successfully",
        dataset: {
          id: datasetId,
          title,
          size: req.file.size,
          url: r2Upload.url,
        },
      });
    } catch (err) {
      logger.error("Upload dataset error:", err);
      res
        .status(500)
        .json({ error: err.message || "Failed to upload dataset" });
    }
  }
);

// DELETE DATASET
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    // Get dataset to retrieve storage path
    const { data: dataset, error: fetchError } = await supabase
      .from("datasets")
      .select("storage_path")
      .eq("id", req.params.id)
      .eq("owner_id", req.user.id)
      .single();

    if (fetchError || !dataset) {
      return res.status(404).json({ error: "Dataset not found" });
    }

    // Delete from database
    const { error: deleteError } = await supabase
      .from("datasets")
      .delete()
      .eq("id", req.params.id)
      .eq("owner_id", req.user.id);

    if (deleteError) {
      logger.error("Delete dataset error:", deleteError);
      return res.status(400).json({ error: deleteError.message });
    }

    // Delete from R2
    if (dataset.storage_path) {
      await deleteFromR2(dataset.storage_path);
    }

    logger.info(`Dataset deleted: ${req.params.id}`);
    res.json({ message: "Dataset deleted" });
  } catch (err) {
    logger.error("Delete dataset error:", err);
    res.status(500).json({ error: "Failed to delete dataset" });
  }
});

export default router;
