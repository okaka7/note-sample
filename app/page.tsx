import Link from "next/link";
import { auth, signIn, signOut } from "../auth";
import { db } from "../lib/db";
import { createNote } from "./actions";
import Editor from "./editor";

type Note = { id: string; title: string; body: string; version: number };

export default async function Page({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  const session = await auth();
  const owner = session?.ownerId;
  if (!owner) return <main className="welcome">
    <h1>ノート</h1>
    <form action={async () => { "use server"; await signIn("github", { redirectTo: "/" }); }}>
      <button>GitHubでログイン</button>
    </form>
  </main>;

  const { note } = await searchParams;
  let notes: Note[];
  try {
    notes = await db()<Note[]>`SELECT id, title, body, version FROM notes WHERE owner_id = ${owner} ORDER BY created_at DESC`;
  } catch {
    return <main className="welcome"><h1>ノート</h1><p role="alert">ノートを読み込めませんでした。</p><a href="/">再試行</a></main>;
  }
  const selected = note ? notes.find(item => item.id === note) : notes[0];
  return <div className="workspace">
    <aside>
      <h1>ノート</h1>
      <form action={createNote}><button>＋ 新規ノート</button></form>
      <nav aria-label="ノート一覧">{notes.map(item => <Link key={item.id} href={"/?note=" + item.id}
        aria-current={item.id === selected?.id ? "page" : undefined}>{item.title.trim() || "無題"}</Link>)}</nav>
      <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button>ログアウト</button></form>
    </aside>
    <main>
      {selected ? <Editor key={owner + ":" + selected.id} owner={owner} note={selected} />
        : <p>{note ? "ノートが見つかりません。" : "「新規ノート」から書き始めましょう。"}</p>}
    </main>
  </div>;
}
