"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function value(form: FormData, key: string, max = 8000) {
  const raw = form.get(key);
  return typeof raw === "string" ? raw.trim().slice(0, max) : "";
}
async function ownedCharacter(id: string) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const character = await prisma.character.findFirst({ where: { id, userId: session.user.id }, select: { id: true } });
  if (!character) throw new Error("Character not found.");
  return session.user.id;
}
export async function saveCharacterProfile(form: FormData) {
  const id = value(form, "id", 100);
  const userId = await ownedCharacter(id);
  const name = value(form, "name", 80);
  if (!name) throw new Error("Character name is required.");
  const mediaRaw = value(form, "mediaUrls", 12000);
  let mediaUrls: string[] = [];
  if (mediaRaw) {
    try {
      const parsed = JSON.parse(mediaRaw);
      if (!Array.isArray(parsed) || parsed.some((x) => typeof x !== "string")) throw new Error();
      mediaUrls = parsed.slice(0, 30).map((x) => { if (typeof x !== "string" || !/^https:\/\//i.test(x)) throw new Error(); return x.slice(0, 2000); });
    } catch { throw new Error("Media URLs must be a JSON array of URLs, e.g. [\\\"https://example.com/photo.jpg\\\"]"); }
  }
  const avatarUrl = value(form, "avatarUrl", 2000);
  const favouriteMusicUrl = value(form, "favouriteMusicUrl", 2000);
  for (const url of [avatarUrl, favouriteMusicUrl]) if (url && !/^https:\/\//i.test(url)) throw new Error("Image and music URLs must use HTTPS.");
  const characterCode = value(form, "characterCode", 80) || null;
  if (characterCode) {
    const duplicate = await prisma.character.findFirst({ where: { characterCode, NOT: { id } }, select: { id: true } });
    if (duplicate) throw new Error("That character ID is already in use. Choose another one.");
  }
  await prisma.character.updateMany({ where: { id, userId }, data: {
    name,
    about: value(form, "about"),
    characterCode,
    identity: value(form, "identity", 1000),
    role: value(form, "role", 200),
    personality: value(form, "personality"),
    appearance: value(form, "appearance"),
    backstory: value(form, "backstory"),
    notes: value(form, "notes"),
    boundaries: value(form, "boundaries"),
    avatarUrl: avatarUrl || null,
    favouriteMusicTitle: value(form, "favouriteMusicTitle", 200),
    favouriteMusicUrl: favouriteMusicUrl || null,
    mediaUrls: JSON.stringify(mediaUrls),
    location: value(form, "location", 300),
    bioData: value(form, "bioData"),
    desires: value(form, "desires"),
  }});
  revalidatePath(`/characters/${id}`);
  revalidatePath("/characters");
  redirect(`/characters/${id}`);
}
export async function toggleCharacterFlag(form: FormData) {
  const id = value(form, "id", 100);
  const flag = value(form, "flag", 20);
  const userId = await ownedCharacter(id);
  const current = await prisma.character.findFirst({ where: { id, userId }, select: { isFavorite: true, isBlocked: true } });
  if (!current) throw new Error("Character not found.");
  if (flag === "favorite") await prisma.character.update({ where: { id }, data: { isFavorite: !current.isFavorite } });
  else if (flag === "blocked") await prisma.character.update({ where: { id }, data: { isBlocked: !current.isBlocked } });
  else throw new Error("Unknown profile action.");
  revalidatePath(`/characters/${id}`);
  revalidatePath("/characters");
}
