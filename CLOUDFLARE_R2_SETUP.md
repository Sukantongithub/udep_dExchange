# Cloudflare R2 Setup Guide

**Why Cloudflare R2 instead of AWS S3?**

| Feature           | AWS S3 Free      | Cloudflare R2 Free   |
| ----------------- | ---------------- | -------------------- |
| Storage           | 5 GB/month       | 10 GB/month          |
| API Calls         | Paid             | 1M calls/month free  |
| Egress (Data Out) | **$0.09/GB** 💰  | **FREE** 🎉          |
| API Compatibility | AWS-specific     | S3-compatible        |
| Global CDN        | Separate service | Included             |
| Best For          | Large orgs       | Startups, developers |

**Verdict**: R2 is cheaper, has no egress fees, and uses S3 API (drop-in replacement).

---

## Step 1: Create Cloudflare Account

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Sign up (free account)
3. Verify email

---

## Step 2: Create R2 Bucket

1. In Cloudflare Dashboard → **R2**
2. Click **Create Bucket**
3. Bucket name: `udep-data`
4. Region: Auto (global edge)
5. Click **Create**

---

## Step 3: Generate API Token

### Create an API Token for R2

1. Go to **R2** → **Settings**
2. Scroll to **API Tokens**
3. Click **Create API Token**
4. Configuration:
   - Token name: `udep-api-key`
   - Permissions: **All permissions** (or `storage:read`, `storage:write`, `storage:delete`)
   - TTL: No expiration (or 1 year)
5. Click **Create API Token**

### Save Credentials

You'll see:

- **Access Key ID** (like AWS Access Key)
- **Secret Access Key** (like AWS Secret Key)

**Save these securely!** You won't see them again.

---

## Step 4: Get Account ID

1. In Cloudflare Dashboard → **R2**
2. Look for **Account ID** (under Settings or API Tokens)
3. Format: Usually a 32-character hex string

---

## Step 5: Configure Backend

Edit `backend/.env`:

```bash
# Storage - Cloudflare R2
STORAGE_TYPE=cloudflare-r2
R2_ACCOUNT_ID=your-32-char-account-id
R2_ACCESS_KEY_ID=your-access-key-from-api-token
R2_SECRET_ACCESS_KEY=your-secret-key-from-api-token
R2_BUCKET_NAME=udep-data
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
```

---

## Step 6: Use in Code

### Example: Upload to R2

```javascript
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: "auto",
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
  endpoint: process.env.R2_ENDPOINT,
});

const uploadFile = async (key, body) => {
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    Body: body,
  });

  return s3Client.send(command);
};
```

### Example: Get Signed URL

```javascript
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from "@aws-sdk/client-s3";

const getDownloadUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn: 3600 });
};
```

---

## Step 7: Test Connection

```bash
cd backend

# Test with AWS SDK (works with R2)
node -e "
const { S3Client, ListBucketsCommand } = require('@aws-sdk/client-s3');
const client = new S3Client({
  region: 'auto',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
  },
  endpoint: process.env.R2_ENDPOINT
});

client.send(new ListBucketsCommand({}))
  .then(result => console.log('✅ Connected!', result.Buckets))
  .catch(err => console.error('❌ Failed:', err.message));
"
```

---

## Local Development (MinIO Alternative)

For offline/local development without needing Cloudflare credentials:

### Option 1: Use MinIO Locally

```bash
# Install MinIO
brew install minio

# Start MinIO server
minio server ./minio-data

# In another terminal, set credentials:
export MINIO_ACCESS_KEY=minioadmin
export MINIO_SECRET_KEY=minioadmin
```

### Option 2: Docker

```bash
docker run \
  -p 9000:9000 \
  -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  minio/minio server /data --console-address ":9001"
```

Then update `.env`:

```
STORAGE_TYPE=minio
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=udep-data
```

---

## Production Deployment

### On Render (Backend)

Add environment variables in Render dashboard:

```
STORAGE_TYPE=cloudflare-r2
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret-key
R2_BUCKET_NAME=udep-data
R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
```

### Notes

- ✅ R2 API is S3-compatible (use AWS SDK)
- ✅ Endpoints are global (no region needed)
- ✅ Signed URLs work for public access
- ✅ Zero egress fees save you $$

---

## Pricing & Limits

### Free Tier

- **Storage**: 10 GB/month
- **Class A Operations**: 1,000,000/month (PUT, POST, DELETE)
- **Class B Operations**: 10,000,000/month (GET, HEAD)
- **Egress**: 0 GB/month (FREE - always!)

### Paid Tier (when you exceed)

- **Storage**: $0.015/GB
- **Class A**: $0.0000055 per 1,000 operations
- **Class B**: $0.0000004 per 1,000 operations
- **Egress**: $0 (never charged!)

---

## Troubleshooting

### ❌ "Invalid Access Key"

- Check `R2_ACCESS_KEY_ID` is correct
- Regenerate if forgotten (can't retrieve)

### ❌ "Bucket not found"

- Verify bucket name: `udep-data`
- Check R2 console for bucket existence

### ❌ "Access Denied"

- Token permissions too restrictive
- Regenerate with "All permissions"

### ❌ "Connection timeout"

- Check endpoint: `https://account-id.r2.cloudflarestorage.com`
- Verify internet connection

### ✅ "Connected!"

- You're good to go! 🎉

---

## Migration from S3

If moving from AWS S3 to R2:

```bash
# Sync S3 to local
aws s3 sync s3://old-bucket ./local-data

# Sync local to R2 (using AWS CLI with R2 endpoint)
aws s3 sync ./local-data s3://udep-data \
  --endpoint-url https://your-account-id.r2.cloudflarestorage.com \
  --region auto \
  --profile r2
```

---

## Security Best Practices

1. **Rotate Keys** — Every 6 months
2. **Least Privilege** — Use specific permissions (not "All")
3. **Encrypt** — R2 encrypts at rest by default
4. **Monitor** — Check Cloudflare Analytics
5. **Backup** — Regular exports of critical data
6. **Network** — Use VPC/private endpoints (paid feature)

---

## Resources

- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2/)
- [AWS SDK for JavaScript](https://docs.aws.amazon.com/sdk-for-javascript/)
- [S3 API Compatibility](https://developers.cloudflare.com/r2/api/s3/compatible-s3-api-endpoints/)
- [Pricing Calculator](https://www.cloudflare.com/pricing/r2/)

---

**Ready to store data? Let's go! 🚀**
