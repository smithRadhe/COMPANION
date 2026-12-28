import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const maxDuration = 30;
const MAX_BYTES = 12 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "audio/mpeg", "audio/mp4", "audio/wav", "audio/ogg", "video/mp4", "video/webm"]);

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Sign in to upload media." }, { status: 401 });
  const owned = await prisma.character.findFirst({ where: { id: params.id, userId }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Character not found." }, { status: 404 });
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !apiKey || !secret) return NextResponse.json({ error: "Uploads need CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in your deployment environment. You can still paste an HTTPS media URL." }, { status: 503 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  if (file.size <= 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "File must be between 1 byte and 12 MB." }, { status: 413 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "Supported formats: JPG, PNG, WebP, GIF, MP3, M4A, WAV, OGG, MP4 and WebM." }, { status: 415 });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = `companion/${userId}/${params.id}`;
  const signatureBase = `folder=${folder}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(`${signatureBase}${secret}`).digest("hex");
  const payload = new FormData();
  payload.set("file", file);
  payload.set("api_key", apiKey);
  payload.set("timestamp", timestamp);
  payload.set("folder", folder);
  payload.set("signature", signature);
  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/auto/upload`, { method: "POST", body: payload, cache: "no-store" });
    const result = await response.json();
    if (!response.ok || typeof result.secure_url !== "string") {
      console.error("Cloudinary upload rejected", result.error?.message || response.status);
      return NextResponse.json({ error: "The media provider rejected this upload. Check your Cloudinary configuration and account limits." }, { status: 502 });
    }
    return NextResponse.json({ url: result.secure_url, resourceType: result.resource_type, bytes: result.bytes });
  } catch (error) {
    console.error("Cloudinary upload failed", error);
    return NextResponse.json({ error: "Media upload service is temporarily unavailable." }, { status: 502 });
  }
}
