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
