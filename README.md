# blog

[blog.hpprc.dev](https://blog.hpprc.dev) のソースです。[Astro](https://astro.build) で静的 HTML を生成し、GitHub Pages で配信しています。

```sh
npm ci
npm run dev    # 開発サーバー
npm run check  # 型チェック
npm run build  # dist/ に出力
```

- 記事は `contents/posts/*.md`、画像は `contents/assets/` に置きます。`main` に push すると公開されます。
- CSS は HTML にインライン展開し、リンク先は Speculation Rules で prerender、2 回目以降の訪問は `public/sw.js` のキャッシュから表示します。
- X の投稿は埋め込みコードを記事に貼るだけで、本文がカードとして表示されます。`src/data/tweet-heights.json` に幅ごとの高さを登録した投稿だけ、公式の埋め込みを重ねます。高さを先に確保するので、レイアウトシフトは起きません。
