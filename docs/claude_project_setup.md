# Claude Project セットアップ手順（選択肢B：手動運用）

LMI採用評価ツールを Claude Pro/Team 内の Project として運用する手順。

---

## 1. Project 作成

1. claude.ai にログイン
2. 左サイドバー > 「Projects」 > 「Create Project」
3. プロジェクト名: `LMI 採用評価エージェント`
4. 説明: `面接議事録から4要件×10項目で評価し、合否判定とAOLコメントを生成`

## 2. システムプロンプト（Project Instructions）

`prompts/evaluation_prompt.md` の「## システムプロンプト」セクションを丸ごとコピーして、Project の "Custom Instructions" 欄に貼り付け。

**コピー対象**: ` ``` ` で囲まれたシステムプロンプト本体（「あなたはリンクアンドモチベーション...」から「上記フォーマットで評価結果を出力してください。」まで）

## 3. プロジェクトナレッジ（Project Knowledge）への登録

以下のファイルを Project Knowledge にアップロード：

- `docs/requirements.md` （採用要件マスタ。LMIの評価軸を参照する際の根拠資料）
- `templates/interview_minutes_template.md` （議事録テンプレ。学生が記入していない場合の補完用）

> ※ Project Knowledgeに置くと、毎回の会話で自動参照される。プロンプト内に全文を貼る必要がない。

## 4. Google Drive Connector 連携（推奨）

Project 内で Google Drive を Connector として接続すると、Sheets/Docsに保存した議事録を直接読み込ませられる。

### 接続手順
1. Project 画面右上 > 「Connect apps」または「Add knowledge」
2. Google Drive を選択して認証
3. 議事録を保存しているフォルダにアクセス権を付与

### 使い方
チャットで以下のように指示：
```
Google Drive の「面接議事録」フォルダにある「山田健太_1次選考_20260420.docx」を読み込んで評価してください。
```

---

## 5. 運用ワークフロー

### A. 議事録の作成
1. 面接実施
2. `templates/interview_minutes_template.md` に沿って議事録を作成
3. Google Drive または Google Docs に保存（命名規則: `{氏名}_{選考ステップ}_{日付}.docx`）

### B. 評価の実行
1. Claude Project を開く
2. 新規チャットで以下のいずれかを実行：
   - **A. ファイル添付**: 議事録ファイル（Word/PDF/Markdown）を直接アップロード
   - **B. テキスト貼り付け**: 議事録本文をチャット欄に貼り付け
   - **C. Drive参照**: 「Drive の〇〇というファイルを評価してください」と指示
3. プロンプト例：
   ```
   以下の議事録を評価してください。選考ステップ: 1次選考
   ```

### C. 結果の転記
1. Claude が評価結果を出力（`prompts/evaluation_prompt.md` の出力フォーマット準拠）
2. 出力結果をコピー
3. Google スプレッドシート「評価結果タブ」の該当行にペースト（`templates/spreadsheet_layout.md` 参照）

---

## 6. プロンプト改善時のメンテナンス

評価プロンプトを修正したい場合：
1. `prompts/evaluation_prompt.md` を編集（リポジトリ側）
2. 変更内容を Project の Custom Instructions にも反映（手動コピー）
3. `docs/requirements.md` の更新があれば Project Knowledge も差し替え

> Project Knowledge は同名ファイルを再アップロードすれば上書き可能。

---

## 7. 運用上のTips

- **複数選考ステップを跨ぐ評価**: 同じ候補者を1次選考・役員面接で評価する場合、両方の議事録を同じチャットに貼って「両方の議事録を踏まえて総合評価して」と指示すると、ステップ間の整合性も加味される
- **判定が割れた時の再評価**: 「志を△ではなく〇にすべき根拠は何か」と問い直すと、判定理由を再吟味してくれる
- **匿名化**: センシティブな個人情報（電話番号・住所等）は議事録から除外。氏名は採用判断上必要なので残してOK
- **チームでの共有**: Claude Team プランの場合、Project はチーム共有可能。同じ評価軸を全採用担当者で再現できる
