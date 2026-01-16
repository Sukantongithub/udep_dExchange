import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { logger } from "../config/logger.js";

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

/**
 * Upload file to Cloudflare R2
 */
export async function uploadToR2(fileBuffer, fileName, mimeType) {
  try {
    const key = `${Date.now()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: mimeType,
      Metadata: {
        "uploaded-by": "udep-backend",
        "uploaded-at": new Date().toISOString(),
      },
    });

    await s3Client.send(command);
    logger.info(`File uploaded to R2: ${key}`);

    return {
      key,
      url: `${process.env.R2_PUBLIC_URL}/${key}`,
      size: fileBuffer.length,
    };
  } catch (error) {
    logger.error("R2 upload error:", error);
    throw new Error("Failed to upload file to storage");
  }
}

/**
 * Generate signed download URL (valid for 1 hour)
 */
export async function generateDownloadUrl(fileKey) {
  try {
    const command = new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileKey,
    });

    const signedUrl = await getSignedUrl(s3Client, command, {
      expiresIn: 3600,
    });
    return signedUrl;
  } catch (error) {
    logger.error("Generate signed URL error:", error);
    throw new Error("Failed to generate download URL");
  }
}

/**
 * Delete file from R2
 */
export async function deleteFromR2(fileKey) {
  try {
    const command = new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileKey,
    });

    await s3Client.send(command);
    logger.info(`File deleted from R2: ${fileKey}`);
  } catch (error) {
    logger.error("R2 delete error:", error);
    throw new Error("Failed to delete file from storage");
  }
}

export { s3Client };
