import supabase, {
  databaseConfigured,
  databaseError,
} from "./db-client.js";
import {
  cors,
  admin,
  fail,
  result,
  randomUUID,
  handleError,
} from "../lib/store-server.js";
export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!databaseConfigured)
    return res.status(503).json({ error: databaseError });
  try {
    await admin(req);
    if (req.method !== "POST") fail("Method not allowed", 405);
    const { fileBase64, contentType } = req.body || {};
    const ext = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    }[contentType];
    if (!ext || typeof fileBase64 !== "string" || fileBase64.length > 3900000)
      fail("Choose a JPG, PNG or WebP image smaller than 2.8 MB.");
    const buf = Buffer.from(fileBase64, "base64");
    const valid =
      ext === "jpg"
        ? buf[0] === 255 && buf[1] === 216
        : ext === "png"
          ? buf
              .subarray(0, 8)
              .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
          : buf.toString("ascii", 0, 4) === "RIFF" &&
            buf.toString("ascii", 8, 12) === "WEBP";
    if (!valid) fail("The file is not a supported image.");
    const name = `catalog/${randomUUID()}.${ext}`;
    result(
      await supabase.storage
        .from("produce-images")
        .upload(name, buf, { contentType, upsert: false }),
    );
    return res
      .status(201)
      .json({
        url: supabase.storage.from("produce-images").getPublicUrl(name).data
          .publicUrl,
      });
  } catch (e) {
    return handleError(res, e);
  }
}
