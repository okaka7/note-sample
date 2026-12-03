"use server";

import { redirect } from "next/navigation";
import { auth } from "../auth";
import { db } from "../lib/db";

export async function createNote() {
  const owner = (await auth())?.ownerId;
  if (!owner) redirect("/");
  const [note] = await db()`INSERT INTO notes (owner_id) VALUES (${owner}) RETURNING id`;
  redirect("/?note=" + note.id);
}

export async function saveNote(id: string, version: number, title: string, body: string) {
  const owner = (await auth())?.ownerId;
  if (!owner || typeof id !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) ||
    !Number.isSafeInteger(version) || version < 1 || version >= 2147483647 ||
    typeof title !== "string" || title.length > 200 || typeof body !== "string" || body.length > 50000) {
    return { status: "failed" } as const;
  }
  try {
    const [saved] = await db()`
      UPDATE notes SET title = ${title}, body = ${body}, version = version + 1, updated_at = now()
      WHERE owner_id = ${owner} AND id = ${id} AND version = ${version}
      RETURNING version
    `;
    return saved ? { status: "saved", version: Number(saved.version) } as const
      : { status: "conflict" } as const;
  } catch {
    return { status: "failed" } as const;
  }
}
