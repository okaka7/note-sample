import { auth, signIn, signOut } from "../auth";

export default async function Page() {
  const session = await auth();
  const owner = session?.ownerId;
  if (!owner) return <main className="welcome">
    <h1>ノート</h1>
    <form action={async () => { "use server"; await signIn("github", { redirectTo: "/" }); }}>
      <button>GitHubでログイン</button>
    </form>
  </main>;

  return <main className="welcome">
    <h1>ノート</h1>
    <p>ログイン済み</p>
    <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
      <button>ログアウト</button>
    </form>
  </main>;
}
