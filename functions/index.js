import { onObjectFinalized } from "firebase-functions/v2/storage";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import path from "path";
import sharp from "sharp";
import { Document, Matrix, ColorSpace } from "mupdf";

initializeApp();

// ---------------------------------------------------------------------------
// Cloud Function: Storage trigger
// ---------------------------------------------------------------------------
export const generateBulletinThumbnail = onObjectFinalized(
  {
    cpu: 1,
    memory: "1GiB",
    timeoutSeconds: 120,
    region: "europe-west3",
  },
  async (event) => {
    const { name: filePath, contentType } = event.data;

    if (
      !filePath?.startsWith("bulletins/") ||
      filePath.startsWith("bulletins/thumbnails/") ||
      contentType !== "application/pdf"
    )
      return null;

    const fileName = path.basename(filePath).normalize("NFC");
    const baseName = path.basename(fileName, ".pdf");

    console.log(`[thumbnail] processing: ${filePath}`);

    try {
      const bucket = getStorage().bucket();

      // 1. Download PDF into memory
      const [pdfBuffer] = await bucket.file(filePath).download();

      // 2. Render page 1 via MuPDF WASM — pure JS, zero system dependencies
      const pdfDoc = Document.openDocument(
        new Uint8Array(pdfBuffer),
        "application/pdf",
      );
      const page = pdfDoc.loadPage(0); // 0-indexed
      const zoom = 150 / 72; // ~150 DPI
      const matrix = Matrix.scale(zoom, zoom);
      const pixmap = page.toPixmap(
        matrix,
        ColorSpace.DeviceRGB,
        false, // no alpha
      );
      const pngBuffer = Buffer.from(pixmap.asPNG());

      // 3. Downscale + JPEG compress via sharp
      const jpegBuffer = await sharp(pngBuffer)
        .resize({ width: 600, withoutEnlargement: true })
        .jpeg({ quality: 82 })
        .toBuffer();

      console.log(
        `[thumbnail] rendered ${(jpegBuffer.byteLength / 1024).toFixed(1)} KB`,
      );

      // 4. Upload thumbnail to Storage
      const thumbPath = `bulletins/thumbnails/${baseName}.jpg`;
      const thumbFile = bucket.file(thumbPath);
      await thumbFile.save(jpegBuffer, {
        contentType: "image/jpeg",
        metadata: { cacheControl: "public,max-age=31536000" },
      });
      await thumbFile.makePublic();

      const thumbnailUrl = `https://storage.googleapis.com/${bucket.name}/${thumbPath}`;

      // 5. Patch the Firestore bulletin document
      const db = getFirestore();

      const findDoc = async () => {
        let snap = await db
          .collection("bulletins")
          .where("storagePath", "==", filePath)
          .limit(1)
          .get();
        if (!snap.empty) return snap.docs[0];

        snap = await db
          .collection("bulletins")
          .where("fileName", "==", fileName)
          .limit(1)
          .get();
        return snap.empty ? null : snap.docs[0];
      };

      let firestoreDoc = await findDoc();
      if (!firestoreDoc) {
        await new Promise((r) => setTimeout(r, 3000));
        firestoreDoc = await findDoc();
      }

      if (firestoreDoc) {
        await firestoreDoc.ref.update({ thumbnailUrl });
        console.log(`[thumbnail] patched Firestore doc: ${firestoreDoc.id}`);
      } else {
        console.warn(
          `[thumbnail] no doc found — filePath: ${filePath} / fileName: ${fileName}`,
        );
      }

      return null;
    } catch (err) {
      console.error("[thumbnail] error:", err);
      return null;
    }
  },
);
