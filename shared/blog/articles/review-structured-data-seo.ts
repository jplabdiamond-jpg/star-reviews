import type { BlogPost } from "../types";

// 記事（自動公開キューの下書き）: 星評価の構造化データとレビューのSEO効果
export const post: BlogPost = {
  slug: "review-structured-data-seo",
  title: "星評価の構造化データとは？レビューのSEO効果",
  description:
    "レビューの構造化データ（Review / AggregateRating）とは何か、検索結果に星（リッチリザルト）を出す仕組みと効果、対象となるタイプ、自社サイトの口コミで星が出ない「セルフサービング」の制限、設置と確認の手順までをやさしく解説します。",
  date: "2099-01-01", // 自動公開スクリプトが公開日に書き換える（下書き中は未来日で非表示）
  published: false,
  queueOrder: 9,
  tags: ["構造化データ", "SEO", "リッチリザルト", "星評価"],
  author: "star-reviews 編集部",
  cover: "/blog/assets/review-structured-data-seo.png",
  coverPrompt:
    "a laptop on a bright clean desk showing a google search results page where a website listing displays golden star ratings underneath",
  emph: "構造化データ",
  lead: "構造化データは、レビューの星評価や件数を検索エンジンに伝えるHTMLの目印です。正しく設置すると、検索結果に星（リッチリザルト）が表示されることがあります。",
  faq: [
    {
      q: "構造化データを設置すれば必ず星が表示されますか？",
      a: "いいえ。構造化データは「星を出すための材料」を検索エンジンに渡すものです。実際に検索結果へ表示するかどうかはGoogleが判断するため、正しく設置しても必ず表示されるとは限りません。",
    },
    {
      q: "自社サイトに載せた自店の口コミで星は出ますか？",
      a: "原則として出ません。レビューされる側が自分のレビューを管理している場合、店舗（LocalBusiness）や組織（Organization）のページは星のリッチリザルトの対象外とされています（記事執筆時点）。商品（Product）など対象タイプは別です。",
    },
    {
      q: "どんな書き方（形式）が良いですか？",
      a: "GoogleはJSON-LDでの記述を推奨しています。HTMLの<head>または<body>に<script type=\"application/ld+json\">として埋め込むのが一般的で、本文の見た目を変えずに設置できます。",
    },
    {
      q: "設置したか確認する方法は？",
      a: "Googleの「リッチリザルト テスト」やSearch Consoleの「URL検査」で、構造化データが正しく認識されているか・エラーが無いかを確認できます。公開後のURLで必ず検証してください。",
    },
  ],
  bodyHtml: `
<p>「レビューを集めたのに、検索結果に星が出ない」——この差を生むのが<strong>構造化データ</strong>です。星（リッチリザルト）はただ口コミを載せれば出るものではなく、検索エンジンに内容を伝える決まった書き方が必要です。本記事では、仕組みと効果、対象タイプ、見落としがちな制限までを順にまとめます。</p>

<h2>構造化データとは何ですか？</h2>
<p>構造化データ（structured data）は、ページの内容を検索エンジンが理解しやすい形で伝えるための<strong>HTMLの目印</strong>です。レビューなら「誰が・何に・何点を付けたか」を、<a href="/blog/display-google-reviews-on-website">口コミの掲載</a>と合わせて <span class="mark">schema.org</span> という共通ルールに沿って記述します。書式はJSON-LD・Microdata・RDFaの3種類がありますが、GoogleはJSON-LDを推奨しています。</p>

<h2>レビューの構造化データにはどんな効果がありますか？</h2>
<ul>
<li><strong>検索結果に星や件数が出る可能性</strong>：リッチリザルトとして平均点やレビュー件数が表示されることがあります。</li>
<li><strong>視認性・クリック率の改善が期待できる</strong>：星が付くと一覧の中で目に留まりやすくなります。</li>
<li><strong>表示は保証されない</strong>：設置はあくまで材料の提供で、出すかどうかはGoogleが判断します。検索順位を直接押し上げる要素でもありません。</li>
</ul>

<h2>どのタイプが星評価の対象ですか？</h2>
<p>レビュー（Review / AggregateRating）を付けられる対象（itemReviewed）はGoogleが限定しています。代表的なものは次の通りです（記事執筆時点・最新は公式でご確認ください）。</p>
<table>
<thead><tr><th>タイプ</th><th>主な用途</th></tr></thead>
<tbody>
<tr><td>Product（商品）</td><td>ECの商品ページ</td></tr>
<tr><td>Recipe（レシピ）</td><td>料理・手順のページ</td></tr>
<tr><td>Course（講座）</td><td>オンライン講座・スクール</td></tr>
<tr><td>Event（イベント）</td><td>セミナー・公演</td></tr>
<tr><td>Book / Movie（書籍・映画）</td><td>作品レビュー</td></tr>
<tr><td>SoftwareApplication（アプリ）</td><td>ソフト・アプリ</td></tr>
<tr><td>LocalBusiness（店舗）／Organization（組織）</td><td>※下記の制限に注意</td></tr>
</tbody>
</table>

<h2>自社サイトの口コミでも星は出ますか？</h2>
<p>ここが最も誤解されやすい点です。<strong>レビューされる側が自分のレビューを管理している場合、店舗（LocalBusiness）や組織（Organization）のページは星のリッチリザルトの対象外</strong>とされています。つまり、自店・自社について集めた「お客様の声」を自社サイトに載せても、<span class="mark">LocalBusiness/Organizationとしては星が付きにくい</span>ということです。これは構造化データで直接書いた場合も、外部の口コミウィジェットを埋め込んだ場合も同様です（記事執筆時点）。</p>
<p>とはいえ、お客様の声を載せる価値が無くなるわけではありません。検索結果の星が付かなくても、サイト上の声は信頼感を高め、申し込みや購入の後押しになります。見せ方は<a href="/blog/display-google-reviews-on-website">Googleの口コミをサイトに掲載する方法</a>も参考にしてください。</p>

<h2>ReviewとAggregateRatingには何を書きますか？</h2>
<p>個別の口コミは<strong>Review</strong>、平均点＋件数は<strong>AggregateRating</strong>で表します。主な項目は次の通りです。</p>
<table>
<thead><tr><th>項目</th><th>役割</th><th>区分</th></tr></thead>
<tbody>
<tr><td>itemReviewed / name</td><td>何へのレビューか（対象と名称）</td><td>必須</td></tr>
<tr><td>ratingValue</td><td>評価点（例 4.5）</td><td>必須</td></tr>
<tr><td>author</td><td>投稿者名（100字以内）</td><td>Reviewで必須</td></tr>
<tr><td>ratingCount / reviewCount</td><td>件数（どちらか一方）</td><td>Aggregateで必須</td></tr>
<tr><td>bestRating / worstRating</td><td>満点・最低点（既定5・1）</td><td>推奨</td></tr>
<tr><td>datePublished</td><td>投稿日（ISO 8601）</td><td>推奨</td></tr>
</tbody>
</table>
<p>小数点は「4.5」のようにピリオドで書きます（カンマは不可）。</p>

<h2>設置と確認の手順は？</h2>
<ol>
<li>上記の項目を使ってJSON-LDを作成する</li>
<li>該当ページの<strong>&lt;head&gt;または&lt;body&gt;</strong>に<code>&lt;script type="application/ld+json"&gt;</code>として埋め込む</li>
<li>公開後のURLを<strong>「リッチリザルト テスト」</strong>やSearch Consoleの「URL検査」で検証する</li>
<li>エラーや警告が出たら項目を直し、Search Consoleで表示状況を見守る</li>
</ol>

<h2>構造化データで気をつけることは？</h2>
<ul>
<li><strong>表示と一致させる</strong>：ページに実際に見えていないレビューをマークアップしない。</li>
<li><strong>集計値を混ぜない</strong>：他サイトのレビューを自社の平均点に合算しない。</li>
<li><strong>公正さを保つ</strong>：報酬を伴うレビューは明示が必要。評価は利用者から直接集めたものを使う。</li>
<li><strong>必ず検証する</strong>：設置後はテストツールで確認してから運用する。</li>
</ul>

<h2>まずは声を集めるところから</h2>
<p>星のリッチリザルトは条件が限られますが、集めたお客様の声はサイトでもSNSでも使える資産になります。基本の使い方は<a href="/guide">使い方ガイド</a>、必要な機能やプランの違いは<a href="/plans">プランの詳細</a>をご覧ください。まずは声を集め、正しく見せる土台づくりから始めましょう。</p>
`,
};
