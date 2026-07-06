import { Shrine } from '../types';

/**
 * Normalize text for Japanese search:
 * 1. Full-width alphanumeric, punctuation, spaces -> Half-width
 * 2. Half-width Katakana -> Full-width Katakana
 * 3. Katakana -> Hiragana (Hiragana/Katakana unification)
 * 4. Lowercase
 */
export function normalizeText(text: string): string {
  if (!text) return '';

  // 1. Full-width alphabetic and numeric to half-width
  let normalized = text.replace(/[！-～]/g, (s) => {
    return String.fromCharCode(s.charCodeAt(0) - 0xFEE0);
  });
  normalized = normalized.replace(/　/g, ' '); // Full-width space to half-width space

  // 2. Half-width Katakana to full-width Katakana
  const kanaMap: { [key: string]: string } = {
    'ｱ': 'ア', 'ｲ': 'イ', 'ｳ': 'ウ', 'ｴ': 'エ', 'ｵ': 'オ',
    'ｶ': 'カ', 'ｷ': 'キ', 'ｸ': 'ク', 'ｹ': 'ケ', 'ｺ': 'コ',
    'ｻ': 'サ', 'ｼ': 'シ', 'ｽ': 'ス', 'ｾ': 'セ', 'ｿ': 'ソ',
    'ﾀ': 'タ', 'ﾁ': 'チ', 'ﾂ': 'ツ', 'ﾃ': 'テ', 'ﾄ': 'ト',
    'ﾅ': 'ナ', 'ﾆ': 'ニ', 'ﾇ': 'ヌ', 'ﾈ': 'ネ', 'ﾉ': 'ノ',
    'ﾊ': 'ハ', 'ﾋ': 'ヒ', 'ﾌ': 'フ', 'ﾍ': 'ヘ', 'ﾎ': 'ホ',
    'ﾏ': 'マ', 'ﾐ': 'ミ', 'ﾑ': 'ム', 'ﾒ': 'メ', 'ﾓ': 'モ',
    'ﾔ': 'ヤ', 'ﾕ': 'ユ', 'ﾖ': 'ヨ',
    'ﾗ': 'ラ', 'ﾘ': 'リ', 'ﾙ': 'ル', 'ﾚ': 'レ', 'ﾛ': 'ロ',
    'ﾜ': 'ワ', 'ｦ': 'ヲ', 'ﾝ': 'ン',
    'ｧ': 'ァ', 'ｨ': 'ィ', 'ｩ': 'ゥ', 'ｪ': 'ェ', 'ｫ': 'ォ',
    'ｬ': 'ャ', 'ｭ': 'ュ', 'ｮ': 'ョ', 'ｯ': 'ッ',
    'ﾞ': '゛', 'ﾟ': '゜', 'ｰ': 'ー'
  };
  normalized = normalized.replace(/[ｱ-ﾝｧ-ｫｬ-ｮｯｰ]/g, (s) => kanaMap[s] || s);
  
  // Combine dakuten and handakuten (simple combination logic)
  normalized = normalized
    .replace(/カ゛/g, 'ガ').replace(/キ゛/g, 'ギ').replace(/ク゛/g, 'グ').replace(/ケ゛/g, 'ゲ').replace(/コ゛/g, 'ゴ')
    .replace(/サ゛/g, 'ザ').replace(/シ゛/g, 'ジ').replace(/ス゛/g, 'ズ').replace(/セ゛/g, 'ゼ').replace(/ソ゛/g, 'ゾ')
    .replace(/タ゛/g, 'ダ').replace(/チ゛/g, 'ヂ').replace(/ツ゛/g, 'ヅ').replace(/テ゛/g, 'デ').replace(/ト゛/g, 'ド')
    .replace(/ハ゛/g, 'バ').replace(/ヒ゛/g, 'ビ').replace(/フ゛/g, 'ブ').replace(/ヘ゛/g, 'ベ').replace(/ホ゛/g, 'ボ')
    .replace(/ハ゜/g, 'パ').replace(/ヒ゜/g, 'ピ').replace(/フ゜/g, 'プ').replace(/ヘ゜/g, 'ペ').replace(/ホ゜/g, 'ポ');

  // 3. Katakana to Hiragana (Hiragana/Katakana unification)
  normalized = normalized.replace(/[\u30a1-\u30f6]/g, (match) => {
    const chr = match.charCodeAt(0) - 0x60;
    return String.fromCharCode(chr);
  });

  // 4. Lowercase
  return normalized.toLowerCase();
}

/**
 * Searches local shrines prioritizing:
 * ① Exact Match (Perfect match) on kanjiName or name
 * ② Partial Match on names, address, region, lineage, benefits
 * ③ Keyword Match on search_keywords
 *
 * If no shrines are matched, it will return suggested candidate shrines (候補提示).
 */
export function searchLocalShrinesWithPriority(
  query: string,
  allShrines: Shrine[]
): { matches: Shrine[]; isSuggestion: boolean } {
  const queryNorm = normalizeText(query.trim());
  if (!queryNorm) {
    return { matches: [], isSuggestion: false };
  }

  const scoredShrines = allShrines.map((shrine) => {
    const normKanji = normalizeText(shrine.kanjiName);
    const normName = normalizeText(shrine.name);

    // ① Exact Match (Score 3)
    if (normKanji === queryNorm || normName === queryNorm) {
      return { shrine, score: 3 };
    }

    // ② Partial Match (Score 2)
    const targetTextParts = [
      shrine.kanjiName,
      shrine.name,
      shrine.address || '',
      shrine.region || '',
      shrine.lineage || '',
      ...(shrine.benefits || []),
    ];
    const isPartial = targetTextParts.some((part) => {
      const partNorm = normalizeText(part);
      return partNorm.includes(queryNorm);
    });
    if (isPartial) {
      return { shrine, score: 2 };
    }

    // ③ Keyword Match (Score 1)
    if (shrine.search_keywords && shrine.search_keywords.length > 0) {
      const isKeyword = shrine.search_keywords.some((kw) => {
        const kwNorm = normalizeText(kw);
        return kwNorm === queryNorm || kwNorm.includes(queryNorm) || queryNorm.includes(kwNorm);
      });
      if (isKeyword) {
        return { shrine, score: 1 };
      }
    }

    return { shrine, score: 0 };
  });

  const matched = scoredShrines
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.shrine);

  if (matched.length > 0) {
    return { matches: matched, isSuggestion: false };
  }

  // --- 候補提示 (Suggestions fallbacks) ---
  // 1. Partial characters matching (count how many characters of the query exist in name/keywords)
  const suggestionScores = allShrines.map((shrine) => {
    const normKanji = normalizeText(shrine.kanjiName);
    const normKeywords = (shrine.search_keywords || []).map(normalizeText).join(' ');
    
    let charMatchCount = 0;
    // Count unique characters of query that appear in shrine name/keywords
    const uniqueQueryChars = Array.from(new Set(queryNorm));
    uniqueQueryChars.forEach((char) => {
      if (normKanji.includes(char) || normKeywords.includes(char)) {
        charMatchCount++;
      }
    });

    return { shrine, score: charMatchCount };
  });

  const characterSuggestions = suggestionScores
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.shrine)
    .slice(0, 4); // Limit to top 4 overlapping shrines

  if (characterSuggestions.length > 0) {
    return { matches: characterSuggestions, isSuggestion: true };
  }

  // 2. Default popular shrines as absolute fallback
  const defaultPopularIds = ['ise_jingu', 'fushimi_inari', 'izumo_taisha', 'kitano_tenmangu'];
  const popularFallbacks = allShrines.filter((shrine) => defaultPopularIds.includes(shrine.id));

  return { matches: popularFallbacks.slice(0, 4), isSuggestion: true };
}
