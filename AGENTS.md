# ノートアプリの作業案内

- 現在の挙動と確認手順は [docs/spec.md](docs/spec.md)。
- AIノートの初期版を設計・実装・検証するときは [docs/ai-note-spec.md](docs/ai-note-spec.md) を参照する。
- 技術選定・AI利用・コストの方針は [docs/development-policy.md](docs/development-policy.md)。変更前に参照する。
- Next.js版の起動・合格条件は [docs/cloud-validation.md](docs/cloud-validation.md)。型確認とビルドは `npm run check`、`npm run build`。
- 旧試作品はこのフォルダで `python3 -m http.server 8765 --bind 127.0.0.1` を実行し、http://127.0.0.1:8765/ を開く。
- 旧試作品の画面と保存処理は index.html、style.css、app.js にある。外部依存はない。
- 変更後は仕様の確認手順をブラウザで実行する。仕様を変えたら、合格条件と変更理由も更新する。
- 動作確認はブラウザの新規プロファイルなど、普段使うノートに影響しない環境で行う。
- コミットは、目的と差分を個別に確認できる粒度に分ける。独立した変更は混ぜず、後続のコミットを前提にせず確認できる順に並べる。
