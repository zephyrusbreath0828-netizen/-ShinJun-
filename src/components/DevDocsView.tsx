import React, { useState } from 'react';
import { Database, Layout, Smartphone, Compass, ListTodo, Code } from 'lucide-react';

export default function DevDocsView() {
  const [activeDoc, setActiveDoc] = useState<number>(0);

  const docsList = [
    {
      title: '1. システムアーキテクチャ',
      icon: Smartphone,
      content: `
### 📱 システムアーキテクチャ構成図 (ShinJun Log)

本アプリ「神巡ログ」は、神社巡りファン向けのオフライン・ファーストのモバイル体験を提供するために、以下の3層レイヤーで設計されています。

[クライアント層 (モバイルアプリ)]
  - React Native / Flutter UI
  - Home, Map, Record, Encyclopedia, MyPage
       | (JSON Sync / Auth)     | (Binary Upload)
       v                        v
[バックエンド層 (Firebase クラウド)]
  - Firebase Authentication (ログイン連携)
  - Cloud Firestore (プロファイル・参拝ログ・神様開放データ)
  - Firebase Storage (参拝写真・御朱印画像保存)
       |
       v
[外部API・外部サービス接続層]
  - Google Maps API (地図描画, GPS距離計算)

#### 【構成要素の説明】
1. **モバイルクライアント (Frontend)**
   - **React Native / Flutter**を使用し、単一コードベースでiOS/Androidアプリを同時構築。
   - 地図、カメラ操作、GPSトラッキング、ローカル永続ストレージ（AsyncStorage / Hive）を用いたオフライン参拝記録。
2. **バックエンドサービス (Backend as a Service - Firebase)**
   - **Firestore**: ドキュメント指向データベース。ユーザーごとの参拝ログ、ミッション進捗、神様図鑑のアンロック状態を格納。
   - **Storage**: ユーザーが撮影した御朱印や境内の写真を高解像度かつ圧縮して保存。
   - **Auth**: ソーシャルログイン及び端末連携認証。
3. **外部API (Services)**
   - **Google Maps API**: GPS現在地情報の補正、最寄りの神社一覧の座標マッピング、およびナビゲーション機能。
      `
    },
    {
      title: '2. データベース設計',
      icon: Database,
      content: `
### 🗄️ Firestore データベース設計 (JSON Schema)

Firebase Firestore向けの非構造化ドキュメントモデルの物理設計です。セキュリティルールとリレーショナル整合性を担保。

#### ① /users/{userId} (ユーザープロフィール)
{
  "userId": "usr_94f8b2a1a",
  "displayName": "神巡 太郎",
  "email": "shinjunj-user@example.com",
  "avatarUrl": "https://example.com/avatars/user1.png",
  "interests": ["縁結び", "商売繁盛"],
  "createdAt": "2026-06-25T08:25:00Z",
  "updatedAt": "2026-06-25T08:25:00Z"
}

#### ② /shrines/{shrineId} (マスタ：神社データ)
{
  "shrineId": "fushimi_inari",
  "name": "Fushimi Inari Taisha",
  "kanjiName": "伏見稲荷大社",
  "coordinates": {
    "latitude": 34.9671,
    "longitude": 135.7727
  },
  "mainDeityIds": ["ukanomitama"],
  "benefits": ["商売繁盛", "五穀豊穣", "家内安全"],
  "history": "711年（和銅4年）に伊奈利山の三ヶ峰に神々を祀ったのが始まり...",
  "lineage": "稲荷系",
  "region": "関西 (京都)",
  "imageUrl": "https://example.com/assets/fushimi_inari.jpg",
  "address": "京都府京都市伏見区深草藪之内町68"
}

#### ③ /users/{userId}/visit_logs/{logId} (サブコレクション：参拝ログ)
{
  "logId": "log_77d2fa91b",
  "shrineId": "fushimi_inari",
  "shrineName": "伏見稲荷大社",
  "date": "2026-06-25",
  "photoUrl": "gs://shinjunj-app.appspot.com/users/usr_1/logs/goshuin_fushimi.jpg",
  "emotionalTags": ["静寂", "神聖", "爽快"],
  "memo": "早朝に参拝。千本鳥居を通って奥社まで登り、神聖な静けさに心が洗われました。",
  "createdAt": "2026-06-25T08:30:00Z"
}

#### ④ /deities/{deityId} (マスタ：神様データ)
{
  "deityId": "ukanomitama",
  "name": "Ukanomitama-no-Mikoto",
  "kanjiName": "宇迦之御魂神",
  "title": "お稲荷様として親しまれる五穀豊穣の神",
  "story": "須佐之男命の娘であり、食物を司る代表的な女神...",
  "benefits": ["商売繁盛", "五穀豊穣", "家内安全"],
  "lineage": "稲荷系",
  "relatedShrineIds": ["fushimi_inari"]
}
      `
    },
    {
      title: '3. 主要画面のUI構造',
      icon: Layout,
      content: `
### 🎨 主要5画面のUI構造（ワイヤーフレーム）

#### 1. ホーム画面 (Home)
- [ヘッダー]：ユーザーランク、合計参拝数、今日の日付、神社の鳥居グラフィック
- [セクション1: 本日のご神威提案]（カルーセルカード）：
  - ユーザーの関心（例：良縁、合格）にマッチした、未訪問の神社を1社提案。
  - 「参拝を記録する」「地図で見る」のショートカット。
- [セクション2: ミッション（バッジ）]：
  - 現在進行中のミッション（例：稲荷神社を3つ巡る [1/3]）の進捗インジケータ。
- [セクション3: 最近の活動履歴]：
  - 直近 of 参拝写真、感情タグ、メモのプレビュー。

#### 2. 地図画面 (Map)
- [トップバー]：検索バー、GPS現在地補正ボタン。
- [メインステージ]：
  - 地図コンポーネント。訪問済みは「緑の鳥居」、未訪問は「赤の鳥居」でマッピング。
- [ボトムシート（詳細表示）]：
  - ピンをタップすると、その神社の詳細情報（直線距離、祀神、ご利益）が浮き上がり、そのまま「参拝記録」「ルート詳細」にジャンプ可能。

#### 3. 記録入力画面 (Record)
- [入力フォーム]：
  - 神社選択（タップで地図連動のGPS近隣候補から自動選択 or 検索）。
  - 参拝日（デフォルトは当日）。
  - 写真アップロード（カメラ起動 or ギャラリーから御朱印・境内写真を選択）。
  - 感情タグ（ワンタップ選択）（「静か」「神聖」「活気」「癒やし」「荘厳」など）。
  - 参拝メモ（自由入力テキスト）。
- [アクション]：画面最下部に固定された「参拝ログを保存する」巨大な赤い1タップボタン。

#### 4. 神様図鑑・つながり画面 (Encyclopedia)
- [タブ切替]：「神様図鑑」/「神話のつながり（相関図）」。
- [図鑑リスト]：
  - 未訪問の神様は「鍵マーク付きのモノクロ表示 🔒」となり、タップすると「〇〇神社に参拝するとストーリーが解放されます」とガイド。
  - 解放済みの神様をタップすると、美しい物語形式の由緒エピソードが表示。
- [相関図キャンバス]：
  - 親子、夫婦、同盟関係（例：大国主と少彦名の義兄弟、天照と須佐之男の姉弟）を線で結んだ神話のダイナミックネットワーク図。

#### 5. マイページ・統計 (MyPage)
- [トップカード]：ユーザーID、バッジコンプリート率。
- [データ統計]：
  - 系列別訪問サマリー（例：稲荷系：80%、天神系：40%、八幡系：10%）。
  - 感情タグの偏り円グラフ（どの精神状態で参拝しているかをビジュアル化）。
- [タイムライン]：全ての参拝ログの一覧（スクロール表示、ログの編集・削除が可能）。
      `
    },
    {
      title: '4. コア機能のコード例',
      icon: Code,
      content: `
### 💻 コア機能の実装コード例 (React Native & TypeScript)

実際のモバイル開発（React Native / Expo / Firebase SDK）における参拝ログ作成と、感情タグの保存を実行する、型安全なプロダクション用コードの雛形です。

(React Native Code Block Snippet)
--------------------------------------------------
export default function RecordVisitScreen() {
  const [shrine, setShrine] = useState({ id: "fushimi_inari", name: "伏見稲荷大社" });
  const [memo, setMemo] = useState("");
  const [tags, setTags] = useState([]);

  const handleSaveLog = async () => {
    // Firebase Firestoreへ保存
    const user = auth.currentUser;
    const logsRef = collection(db, "users", user.uid, "visit_logs");
    await addDoc(logsRef, {
      shrineId: shrine.id,
      shrineName: shrine.name,
      date: new Date().toISOString().split("T")[0],
      photoUrl: "placeholder_url",
      emotionalTags: tags,
      memo: memo,
      createdAt: serverTimestamp()
    });
    Alert.alert("参拝完了", "参拝記録が保存されました。");
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>参拝した神社: {shrine.name}</Text>
      <TextInput
        style={styles.input}
        multiline
        placeholder="参拝の感想を記入..."
        value={memo}
        onChangeText={setMemo}
      />
      <TouchableOpacity style={styles.saveButton} onPress={handleSaveLog}>
        <Text style={styles.saveText}>参拝を1タップ保存</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
--------------------------------------------------
      `
    },
    {
      title: '5. 神社おすすめアルゴリズム',
      icon: Compass,
      content: `
### 🧠 パーソナライズドおすすめ神社・生成ロジック

「神巡ログ」の最大の特徴は、ユーザーの歴史と関心を分析し、次の参拝目的を生み出す「おすすめロジック」です。

#### 1. 類似度スコアリング計算式
ユーザーのご利益興味 (UserInterests)、現在地からの距離 (Distance)、および過去の訪問済履歴 (VisitedLogs) から、各神社 (Shrine) に対する「おすすめ期待値」 S を以下のアルゴリズムで算出します。

S = (W_i * MatchCount) + (W_d * DistanceScore) - (W_v * VisitedPenalty)

- MatchCount：神社の benefits (ご利益リスト) とユーザーの interests (関心リスト) の共通要素数。
- DistanceScore：距離に応じた段階スコア。近場（10km以内）は満点、遠方（100km超）は適度な旅行刺激として中スコア。
- VisitedPenalty：すでに訪問した神社の場合はスコアを大幅減算。未訪問の神社が自然と優先して表示されるようフィルタリング（未訪問優遇：W_v = 10）。

#### 2. 実装手順（簡易コード表現）
1. ユーザーが設定した関心キーワード（例：["縁結び", "学業成就"]）を取得。
2. 過去の参拝ログを取得し、訪問済み神社IDのセット（visitedSet）を作成。
3. すべての神社データに対しスコア計算：

  SHRINES.map(shrine => {
    // ① ご利益の一致度 (1タグ = +5点)
    const matchCount = shrine.benefits.filter(b => userInterests.includes(b)).length;
    let score = matchCount * 5;

    // ② 未訪問の場合はボーナス点付与 (+15点)、訪問済は減点
    if (!visitedSet.has(shrine.id)) {
      score += 15;
    } else {
      score -= 20; // 既訪の優先度は大幅ダウン
    }
    return { shrine, score };
  });

4. リストの先頭にある最もスコアが高い神社を「今日のおすすめ社」としてホーム画面に提示。
      `
    },
    {
      title: '6. MVP開発ステップ',
      icon: ListTodo,
      content: `
### 🚀 MVP (最小限の製品) 開発ステップ＆ロードマップ

限られた期間で「神巡ログ」を高品質でリリースするための、優先順位付き3フェーズ開発計画です。

#### 🟦 フェーズ 1: 基本機能の確立 (2週間 - 優先度：高)
- **神社マスタDB整備**：主要神社20社の位置情報、祀神、ご利益、物語を定義。
- **1タップ参拝ログ入力**：カメラ/アルバム連携、日付、感情タグ、メモの保存。
- **ローカル永続化**：AsyncStorageによるローカルデータ保持（Firebase接続準備）。
- **マイページ統計**：参拝総数と系列別割合の算出表示。

#### 🟧 フェーズ 2: ゲーミフィケーション＆学習 (1.5週間 - 優先度：中)
- **神様図鑑アンロックエンジン**：参拝した神社の祀神が自動的に図鑑でカラー解放される仕組みの実装。
- **相関図ネットワークUI**：神様同士の関連（親子、夫婦）のグラフィカル表示。
- **ミッション（バッジ）機能**：3社巡りや特定の神様の系統をコンプリートした際のバッジ・称号付与ロジック。

#### 🟥 フェーズ 3: リテンション＆マップ (1.5週間 - 優先度：低/機能拡張)
- **Google Maps API連携**：実際の地図上で「行ったことのある神社（緑）」と「未訪問（赤）」を描画。
- **テーマ別巡りルート案内**：「縁結びルート」「商売繁盛ルート」に沿って地図上で鳥居同士を線で結び、道順をナビゲーション。
- **Firebase同期**：Authログインの追加と、Firestoreクラウドデータベースとのリアルタイム二重同期、マルチ端末対応。
      `
    }
  ];

  return (
    <div id="devdocs_view_container" className="flex flex-col gap-5 pb-24">
      <div className="flex flex-col">
        <h2 id="devdocs_title" className="text-xl font-bold text-slate-900 font-sans flex items-center gap-2">
          <Code className="w-5 h-5 text-[#C93B2B]" />
          <span>システム設計 & 開発仕様書</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">PM成果物の仕様書がすべて格納されています。タブを選択して各ドキュメントを表示できます。</p>
      </div>

      {/* Docs Tabs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {docsList.map((doc, idx) => {
          const Icon = doc.icon;
          const isSelected = activeDoc === idx;
          return (
            <button
              key={idx}
              onClick={() => setActiveDoc(idx)}
              className={`p-3 rounded-xl border text-left flex flex-col gap-1.5 transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#C93B2B] bg-[#C93B2B]/5 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className={`p-1.5 rounded-lg w-fit ${isSelected ? 'bg-[#C93B2B] text-white' : 'bg-slate-50 text-[#C93B2B]'}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 tracking-tight leading-tight line-clamp-1">
                {doc.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Doc Body Rendered in a clean styled card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-150 shadow-xs text-slate-800">
        <div className="prose prose-slate prose-sm max-w-none text-xs leading-relaxed">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
            <span className="text-lg">📜</span>
            <h3 className="text-sm font-extrabold text-slate-900">
              {docsList[activeDoc].title} - 詳細仕様
            </h3>
          </div>
          
          <div className="whitespace-pre-line text-slate-700 text-xs">
            {docsList[activeDoc].content}
          </div>
        </div>
      </div>
    </div>
  );
}
