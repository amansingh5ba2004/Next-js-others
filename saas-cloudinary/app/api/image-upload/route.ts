import { v2 as cloudinary } from "cloudinary";
import Busboy from "busboy";
import { NextRequest } from "next/server";
import { join } from "path";
import fs from "fs/promises";
import { createWriteStream, existsSync, mkdirSync } from "fs";
import { randomUUID } from "crypto";
import { Readable } from "stream";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export async function POST(req: NextRequest): Promise<Response> {
  return new Promise(async (resolve, reject) => {
    const contentType = req.headers.get("content-type") || "";
    const busboy = Busboy({ headers: { "content-type": contentType } });

    // ✅ Ensure /tmp directory exists
    const tmpDir = join(process.cwd(), "tmp");
    if (!existsSync(tmpDir)) {
      mkdirSync(tmpDir);
    }

    const tmpFilePath = join(tmpDir, `${randomUUID()}.jpg`);
    const fileWritePromises: Promise<void>[] = [];

    busboy.on(
      "file",
      (
        _fieldname: string,
        file: NodeJS.ReadableStream,
        _filename: string,
        _encoding: string,
        mimetype: string | undefined
      ) => {
        if (!mimetype?.startsWith("image/")) {
          file.resume();
          return reject(new Error("Invalid file type"));
        }

        const writeStream = createWriteStream(tmpFilePath);
        file.pipe(writeStream);

        fileWritePromises.push(
          new Promise((res, rej) => {
            writeStream.on("finish", res);
            writeStream.on("error", rej);
          })
        );
      }
    );

    busboy.on("finish", async () => {
      try {
        await Promise.all(fileWritePromises);

        const result = await cloudinary.uploader.upload(tmpFilePath, {
          folder: "social-share",
        });

        await fs.unlink(tmpFilePath); // Cleanup temp file

        resolve(
          new Response(JSON.stringify({ publicId: result.public_id }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          })
        );
      } catch (err) {
        console.error("Upload error:", err);
        reject(new Response("Failed to upload image", { status: 500 }));
      }
    });

    const reader = req.body?.getReader();
    if (!reader) {
      return resolve(new Response("No request body", { status: 400 }));
    }

    const stream = new Readable({
      async read() {
        const { done, value } = await reader.read();
        if (done) return this.push(null);
        this.push(value);
      },
    });

    stream.pipe(busboy);
  });
}
