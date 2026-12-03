"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { saveNote } from "./actions";

type Draft = { title: string; body: string; version: number };
type Note = Draft & { id: string };
type Status = "saved" | "pending" | "saving" | "failed" | "conflict";

export default function Editor({ owner, note }: { owner: string; note: Note }) {
  const key = "note-draft:" + owner + ":" + note.id;
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(note);
  const [status, setStatus] = useState<Status>("saved");
  const [ready, setReady] = useState(false);
  const [durable, setDurable] = useState(true);
  const latest = useRef<Draft>(note);
  const serverVersion = useRef(note.version);
  const active = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const restored = JSON.parse(raw) as Draft;
        if (typeof restored.title === "string" && typeof restored.body === "string" &&
          Number.isSafeInteger(restored.version)) {
          latest.current = restored;
          setDraft(restored);
          setStatus(restored.version === serverVersion.current ? "pending" : "conflict");
        }
      }
    } catch {
      setDurable(false);
    }
    setReady(true);
  }, [key]);

  function persist(value: Draft | null) {
    try {
      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
      setDurable(true);
    } catch {
      setDurable(false);
    }
  }

  function edit(field: "title" | "body", value: string) {
    const next = { ...latest.current, [field]: value };
    latest.current = next;
    setDraft(next);
    persist(next);
    if (status !== "conflict" && !active.current) setStatus("pending");
  }

  async function save() {
    if (active.current) return;
    active.current = true;
    setStatus("saving");
    const sent = latest.current;
    try {
      const result = await saveNote(note.id, sent.version, sent.title, sent.body);
      if (result.status === "saved") {
        serverVersion.current = result.version;
        const latestBeforeUpdate = latest.current;
        const newer = latestBeforeUpdate !== sent;
        const updated = { ...latest.current, version: result.version };
        latest.current = updated;
        setDraft(updated);
        // A different tab or a remounted editor may have written a newer draft.
        try {
          const stored = localStorage.getItem(key);
          if (!stored || stored === JSON.stringify(latestBeforeUpdate)) {
            persist(newer ? updated : null);
          }
        } catch {
          setDurable(false);
        }
        setStatus(newer ? "pending" : "saved");
        if (!newer) router.refresh();
      } else {
        setStatus(result.status);
      }
    } catch {
      setStatus("failed");
    } finally {
      active.current = false;
    }
  }

  useEffect(() => {
    if (status !== "pending") return;
    const timer = setTimeout(() => void save(), 500);
    return () => clearTimeout(timer);
  });

  const labels: Record<Status, string> = {
    saved: "保存済み", pending: "未保存", saving: "保存中",
    failed: "未保存。サーバーに保存できませんでした。",
    conflict: "未保存。別のタブで更新されたか、ノートを利用できません。",
  };

  return <section className="editor" aria-label="ノート編集">
    <label htmlFor="title">タイトル</label>
    <input id="title" value={draft.title} disabled={!ready} maxLength={200}
      onChange={event => edit("title", event.target.value)} placeholder="無題" />
    <label htmlFor="body">本文</label>
    <textarea id="body" value={draft.body} disabled={!ready} maxLength={50000}
      onChange={event => edit("body", event.target.value)} />
    <p role="status">{labels[status]}</p>
    {status === "failed" && <button onClick={() => void save()}>再試行</button>}
    {status === "conflict" && <details><summary>サーバーに保存された内容を確認</summary>
      <p>{note.title || "無題"}</p><pre>{note.body}</pre>
      <button onClick={() => router.refresh()}>サーバーの内容を再取得</button>
    </details>}
    {!durable && status !== "saved" && <p role="alert">ブラウザに下書きを保存できません。入力内容をコピーしてください。</p>}
  </section>;
}
