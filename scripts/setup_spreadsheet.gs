/**
 * LMI採用評価ツール スプレッドシート構築スクリプト
 *
 * 使い方:
 * 1. 新規Googleスプレッドシートを作成
 * 2. メニュー「拡張機能」→「Apps Script」を開く
 * 3. このコード全文を貼り付けて保存
 * 4. 関数 setupSheets を実行
 * 5. 初回実行時のみ権限承認が求められるので許可
 *
 * 完了すると:
 * - 「候補者一覧」「議事録」「評価結果」の3タブが作成される
 * - 各タブにヘッダー、条件付き書式、データ検証が設定される
 * - 不要な「シート1」は削除される
 */

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 既存シートを記録（最後に削除するため）
  const existingSheets = ss.getSheets().map(s => s.getName());

  // 3タブを作成
  setupCandidateListSheet(ss);
  setupMinutesSheet(ss);
  setupEvaluationSheet(ss);

  // 元の「シート1」など不要なシートを削除
  existingSheets.forEach(name => {
    if (!['候補者一覧', '議事録', '評価結果'].includes(name)) {
      const sheet = ss.getSheetByName(name);
      if (sheet && ss.getSheets().length > 1) {
        ss.deleteSheet(sheet);
      }
    }
  });

  // タブ順を整える
  ss.setActiveSheet(ss.getSheetByName('候補者一覧'));
  ss.moveActiveSheet(1);
  ss.setActiveSheet(ss.getSheetByName('議事録'));
  ss.moveActiveSheet(2);
  ss.setActiveSheet(ss.getSheetByName('評価結果'));
  ss.moveActiveSheet(3);

  ss.setActiveSheet(ss.getSheetByName('候補者一覧'));

  SpreadsheetApp.getUi().alert('セットアップ完了！3タブが構築されました。');
}

// ============================================================
// タブ1: 候補者一覧
// ============================================================
function setupCandidateListSheet(ss) {
  let sheet = ss.getSheetByName('候補者一覧');
  if (!sheet) {
    sheet = ss.insertSheet('候補者一覧');
  } else {
    sheet.clear();
    sheet.clearConditionalFormatRules();
  }

  const headers = [
    '候補者ID', '氏名', '大学・学部', '学年', '選考ルート',
    '直近選考ステップ', '直近実施日', '議事録リンク', '評価結果リンク',
    '総合判定', '総合スコア', '推奨インターン枠', 'ステータス', '担当面接官', '備考'
  ];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // ヘッダー書式
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#1f4e79').setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
  sheet.setFrozenRows(1);

  // 列幅
  sheet.setColumnWidth(1, 110);  // ID
  sheet.setColumnWidth(2, 120);  // 氏名
  sheet.setColumnWidth(3, 180);  // 大学・学部
  sheet.setColumnWidth(4, 60);   // 学年
  sheet.setColumnWidth(5, 100);  // 選考ルート
  sheet.setColumnWidth(6, 130);  // 選考ステップ
  sheet.setColumnWidth(7, 100);  // 実施日
  sheet.setColumnWidth(8, 120);  // 議事録リンク
  sheet.setColumnWidth(9, 120);  // 評価結果リンク
  sheet.setColumnWidth(10, 90);  // 総合判定
  sheet.setColumnWidth(11, 90);  // 総合スコア
  sheet.setColumnWidth(12, 130); // インターン枠
  sheet.setColumnWidth(13, 110); // ステータス
  sheet.setColumnWidth(14, 110); // 担当面接官
  sheet.setColumnWidth(15, 200); // 備考

  // データ検証：選考ルート (E列)
  setDataValidation(sheet, 'E2:E1000', ['ISルート', 'イベントルート']);
  // 選考ステップ (F列)
  setDataValidation(sheet, 'F2:F1000', ['説明選考会', 'BRIDGE判定', 'IS選考', 'IS本番', '1次選考', '人事面談', '役員面接', '最終面接']);
  // 総合判定 (J列)
  setDataValidation(sheet, 'J2:J1000', ['合格', '補欠', '不合格']);
  // 推奨インターン枠 (L列)
  setDataValidation(sheet, 'L2:L1000', ['RiSE', 'UNITE', 'SPiRAL', '-']);
  // ステータス (M列)
  setDataValidation(sheet, 'M2:M1000', ['評価待ち', '評価完了', '動機付け中', '辞退', '保留']);

  // 条件付き書式：総合判定
  applyConditionalFormat(sheet, 'J2:J1000', [
    { value: '合格', bg: '#b6d7a8' },
    { value: '補欠', bg: '#ffe599' },
    { value: '不合格', bg: '#ea9999' },
  ]);

  // 実施日の書式
  sheet.getRange('G2:G1000').setNumberFormat('yyyy/mm/dd');
}

// ============================================================
// タブ2: 議事録
// ============================================================
function setupMinutesSheet(ss) {
  let sheet = ss.getSheetByName('議事録');
  if (!sheet) {
    sheet = ss.insertSheet('議事録');
  } else {
    sheet.clear();
    sheet.clearConditionalFormatRules();
  }

  const headers = [
    '候補者ID', '氏名', '選考ステップ', '実施日', '面接官', '議事録要旨', 'Driveリンク', '備考'
  ];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#1f4e79').setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
  sheet.setFrozenRows(1);

  // 列幅
  sheet.setColumnWidth(1, 110);
  sheet.setColumnWidth(2, 120);
  sheet.setColumnWidth(3, 130);
  sheet.setColumnWidth(4, 100);
  sheet.setColumnWidth(5, 110);
  sheet.setColumnWidth(6, 400);
  sheet.setColumnWidth(7, 250);
  sheet.setColumnWidth(8, 200);

  setDataValidation(sheet, 'C2:C1000', ['説明選考会', 'BRIDGE判定', 'IS選考', 'IS本番', '1次選考', '人事面談', '役員面接', '最終面接']);

  sheet.getRange('D2:D1000').setNumberFormat('yyyy/mm/dd');
  sheet.getRange('F2:F1000').setWrap(true);
}

// ============================================================
// タブ3: 評価結果
// ============================================================
function setupEvaluationSheet(ss) {
  let sheet = ss.getSheetByName('評価結果');
  if (!sheet) {
    sheet = ss.insertSheet('評価結果');
  } else {
    sheet.clear();
    sheet.clearConditionalFormatRules();
  }

  const headers = [
    '候補者ID', '氏名', '選考ステップ', '評価実施日',
    '総合判定', '総合スコア',
    '賢さ', '賢さ点数', '強さ', '強さ点数', '熱さ', '熱さ点数', '気持ちよさ', '気持ちよさ点数',
    '構想力', '本質理解', '知的好奇心',
    '責任者意識', '実践者意識', 'しなやかさ', 'プロフェッショナル',
    '志', 'リーダーシップ', '心情理解',
    '【賢さ】コメント', '【強さ】コメント', '【熱さ】コメント', '【気持ちよさ】コメント', '【就活】コメント',
    '推奨インターン枠', '追加で確認すべき点', '評価原文'
  ];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#1f4e79').setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(2);

  // 列幅（識別系は狭く、コメント系は広く）
  sheet.setColumnWidth(1, 110);  // ID
  sheet.setColumnWidth(2, 120);  // 氏名
  sheet.setColumnWidth(3, 130);  // ステップ
  sheet.setColumnWidth(4, 100);  // 評価日
  sheet.setColumnWidth(5, 90);   // 判定
  sheet.setColumnWidth(6, 80);   // スコア
  for (let i = 7; i <= 14; i++) sheet.setColumnWidth(i, 70);   // 4要件評価＆点数
  for (let i = 15; i <= 24; i++) sheet.setColumnWidth(i, 70);  // 10項目
  for (let i = 25; i <= 29; i++) sheet.setColumnWidth(i, 350); // AOLコメント
  sheet.setColumnWidth(30, 130); // インターン枠
  sheet.setColumnWidth(31, 300); // 追加確認
  sheet.setColumnWidth(32, 400); // 原文

  // データ検証
  setDataValidation(sheet, 'C2:C1000', ['説明選考会', 'BRIDGE判定', 'IS選考', 'IS本番', '1次選考', '人事面談', '役員面接', '最終面接']);
  setDataValidation(sheet, 'E2:E1000', ['合格', '補欠', '不合格']);

  // 4要件評価記号と10項目評価記号のデータ検証
  const evalCols = ['G', 'I', 'K', 'M', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'];
  evalCols.forEach(col => {
    setDataValidation(sheet, `${col}2:${col}1000`, ['◎', '〇', '△', '×', '-']);
  });

  setDataValidation(sheet, 'AD2:AD1000', ['RiSE', 'UNITE', 'SPiRAL', '-']);

  // 条件付き書式：総合判定
  applyConditionalFormat(sheet, 'E2:E1000', [
    { value: '合格', bg: '#b6d7a8' },
    { value: '補欠', bg: '#ffe599' },
    { value: '不合格', bg: '#ea9999' },
  ]);

  // 評価記号の色分け
  const allEvalCols = evalCols.map(c => `${c}2:${c}1000`).join(',');
  evalCols.forEach(col => {
    applyConditionalFormat(sheet, `${col}2:${col}1000`, [
      { value: '◎', bg: '#38761d', fontColor: '#ffffff' },
      { value: '〇', bg: '#b6d7a8' },
      { value: '△', bg: '#ffe599' },
      { value: '×', bg: '#ea9999' },
    ]);
  });

  // 評価実施日
  sheet.getRange('D2:D1000').setNumberFormat('yyyy/mm/dd');

  // コメント列の折り返し
  sheet.getRange('Y2:AC1000').setWrap(true);
  sheet.getRange('AE2:AF1000').setWrap(true);
}

// ============================================================
// ユーティリティ
// ============================================================
function setDataValidation(sheet, rangeA1, values) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(values, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(rangeA1).setDataValidation(rule);
}

function applyConditionalFormat(sheet, rangeA1, conditions) {
  const range = sheet.getRange(rangeA1);
  const rules = sheet.getConditionalFormatRules();

  conditions.forEach(c => {
    const builder = SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(c.value)
      .setBackground(c.bg)
      .setRanges([range]);
    if (c.fontColor) builder.setFontColor(c.fontColor);
    rules.push(builder.build());
  });

  sheet.setConditionalFormatRules(rules);
}
