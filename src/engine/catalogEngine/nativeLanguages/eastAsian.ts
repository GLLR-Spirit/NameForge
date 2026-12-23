import type { NativeLanguagePack, OfficialLocale16 } from '../types';

/**
 * East Asian Native Language Naming Packs:
 * - ja (Japanese): Authentic kanji semantic compounds, native surname+given order,
 *   〜の〜 epithets, and mora-structured katakana/hiragana coinages.
 * - zh-CN (Simplified Chinese): Natural 2–4 character Hanzi compounds and surname+given order.
 * - ko (Korean): Native/Sino-Korean Hangul syllable compounds and surname+given order.
 */

const CJK_FORBIDDEN = ['  ', 'undefined', 'null', 'NaN', '{', '}', '()', '・の', 'のの', '的的', '의의', '  '];

function joinCjk(a: string, b: string): string {
  const x = a.trim();
  const y = b.trim();
  if (!x) return y;
  if (!y) return x;
  if (x === y) return x;
  // Avoid repeating trailing character at boundary
  if (x.slice(-1) === y.slice(0, 1)) return x + y.slice(1);
  return x + y;
}

function cleanEastAsian(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s\-・·,.;:!?/\\]+|[\s\-・·,.;:!?/\\]+$/g, '')
    .trim();
}

export const JAPANESE_PACK: NativeLanguagePack = {
  locale: 'ja',
  nativeName: '日本語',
  scriptFamily: 'CJK',
  dir: 'ltr',
  syllableOnsets: ['カ', 'キ', 'ク', 'ケ', 'コ', 'サ', 'シ', 'ス', 'セ', 'ソ', 'タ', 'チ', 'ツ', 'テ', 'ト', 'ナ', 'ニ', 'ヌ', 'ネ', 'ノ', 'ハ', 'ヒ', 'フ', 'ヘ', 'ホ', 'マ', 'ミ', 'ム', 'メ', 'モ', 'ヤ', 'ユ', 'ヨ', 'ラ', 'リ', 'ル', 'レ', 'ロ', 'ワ', 'ガ', 'ギ', 'グ', 'ゲ', 'ゴ', 'ザ', 'ジ', 'ズ', 'ゼ', 'ゾ', 'ダ', 'バ', 'ビ', 'ブ', 'ベ', 'ボ', 'パ'],
  syllableNuclei: ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ', 'キ', 'ク', 'ケ', 'コ', 'サ', 'シ', 'ス', 'セ', 'ソ', 'タ', 'チ', 'ツ', 'テ', 'ト', 'ナ', 'ニ', 'ヌ', 'ネ', 'ノ', 'ハ', 'ヒ', 'フ', 'ヘ', 'ホ', 'マ', 'ミ', 'ム', 'メ', 'モ', 'ヤ', 'ユ', 'ヨ', 'ラ', 'リ', 'ル', 'レ', 'ロ', 'ガ', 'ギ', 'グ', 'ゲ', 'ゴ', 'ザ', 'ジ', 'ズ', 'ゼ', 'ゾ', 'バ', 'ビ', 'ブ', 'ベ', 'ボ'],
  syllableCodas: ['', '', '', 'ン', 'ル', 'ト', 'ス', 'ク', 'ナ', 'ラ', 'リ', 'ア', 'オ'],
  connectors: {
    of: 'の',
    and: 'と',
    the: '',
    from: 'より',
    orderOf: 'の会',
    houseOf: '家',
  },
  personFirst: ['ハルト', 'アキラ', 'レン', 'ソラ', 'カエデ', 'ユキ', 'ナギ', 'リク', 'アオイ', 'シオン', 'ヒナタ', 'ミオ', 'タクミ', 'ツバサ', 'レイ', 'ハヤテ', 'スバル', 'ノゾミ', 'セイジ', 'カオル', 'マコト', 'イツキ', 'サクラ', 'ミナト', 'コウタ', 'フミヤ', 'アヤメ', 'ケンジ', 'ユウリ', 'ホタル'],
  personFamily: ['黒崎', '白川', '蒼井', '赤坂', '藤原', '高嶺', '水野', '風間', '星野', '月城', '神谷', '天野', '霧島', '桐生', '桜井', '早乙女', '結城', '朝倉', '久遠', '御影', '如月', '長谷川', '鈴鹿', '八神', '東雲', '綾瀬', '紫苑', '日向', '真壁', '千歳'],
  toneMods: {
    balanced: ['新', '真', '和', '清', '明', '彩', '悠', '正'],
    epic: ['天', '覇', '皇', '剛', '烈', '轟', '絶', '極'],
    poetic: ['宵', '儚', '雅', '幽', '霞', '翠', '淡', '麗'],
    minimal: ['零', '素', '静', '単', '澄', '白', '無', '一'],
    ancient: ['古', '太', '玄', '蒼', '久', '旧', '冥', '源'],
    modern: ['新', '創', '迅', '翔', '閃', '輝', '彩', '快'],
    dark: ['黒', '闇', '影', '夜', '骸', '晦', '昏', '蝕'],
    noble: ['貴', '王', '聖', '錦', '雅', '琳', '慶', '瑞'],
  },
  archetypes: {
    character: {
      nouns: ['守', '士', '姫', '将', '師', '者', '人', '子', '丸', '丞'],
      epithets: ['の守', 'の影', 'の剣', 'の瞳', 'の星', 'の裔', 'の刃', 'の徒'],
      prefixes: ['御', '若', '大', '小', '真', '天'],
      suffixes: ['丸', '彦', '姫', '守', '介', '輔', '志', '郎', '音', '華'],
    },
    creature: {
      nouns: ['獣', '狐', '狼', '虎', '鷹', '鶴', '蛇', '鯉', '霊', '鬼'],
      epithets: ['の主', 'の使い', 'の化身', 'の精', 'の番', 'の牙'],
      prefixes: ['白', '黒', '妖', '霊', '神', '幻'],
      suffixes: ['獣', '鬼', '狐', '狼', '丸', '霊', '鳥', '虫', '精', '牙'],
    },
    dragon: {
      nouns: ['竜', '龍', '蛇神', '飛竜', '海竜', '地竜', '古竜', '鱗神'],
      epithets: ['の覇竜', 'の古龍', 'の翼', 'の主', 'の鱗', 'の哮り'],
      prefixes: ['天', '蒼', '紅', '黒', '白', '黄金', '玄', '冥'],
      suffixes: ['竜', '龍', '鱗', '翼', '牙', '咆', '帝', '王', '神', '角'],
    },
    deity: {
      nouns: ['神', '尊', '命', '大神', '主神', '霊神', '天女', '明王'],
      epithets: ['の御神', 'の主', 'の導き', 'の守り神', 'の使者'],
      prefixes: ['天', '大', '御', '高', '神', '聖'],
      suffixes: ['神', '命', '尊', '姫', '王', '霊', '天', '明', '祇', '主'],
    },
    place: {
      nouns: ['郷', '里', '谷', '峰', '原', '島', '浦', '湊', '川', '森', '岳', '野'],
      epithets: ['のほとり', 'の奥', 'の丘', 'の岬', 'の杜'],
      prefixes: ['奥', '新', '古', '北', '南', '東', '西', '白'],
      suffixes: ['郷', '里', '谷', '峰', '原', '島', '川', '森', '沢', '坂', '丘', '湾'],
    },
    building: {
      nouns: ['城', '殿', '閣', '館', '堂', '庵', '舎', '亭', '楼', '院', '塔', '宮'],
      epithets: ['の本丸', 'の別邸', 'の離宮', 'の回廊'],
      prefixes: ['大', '御', '新', '本', '奥', '白'],
      suffixes: ['城', '殿', '閣', '館', '堂', '庵', '亭', '楼', '院', '塔', '宮', '門'],
    },
    org: {
      nouns: ['会', '団', '組', '連盟', '衆', '社', '隊', '府', '盟', '宗'],
      epithets: ['の誓い', 'の翼', 'の盾', 'の一派'],
      prefixes: ['新', '大', '真', '蒼', '白', '黒'],
      suffixes: ['会', '団', '組', '隊', '衆', '社', '盟', '派', '流', '門'],
    },
    brand: {
      nouns: ['堂', '屋', '社', '房', '舎', '工舎', '本舗', '製所', '軒', '工房'],
      epithets: ['の本舗', 'の創舎', 'の匠', 'の印'],
      prefixes: ['新', '和', '雅', '創', '真', '匠'],
      suffixes: ['堂', '屋', '房', '舎', '軒', '工', '印', '社', '閣', '亭'],
    },
    product: {
      nouns: ['式', '型', '号', '器', '具', '版', '作', '品', '印', '撰'],
      epithets: ['の特撰', 'の極み', 'の新作', 'の銘品'],
      prefixes: ['新', '真', '極', '特', '雅', '創'],
      suffixes: ['式', '型', '号', '版', '作', '撰', '印', '器', '章', '品'],
    },
    artifact: {
      nouns: ['剣', '刀', '刃', '盾', '鏡', '玉', '鈴', '弓', '槍', '印', '書', '冠'],
      epithets: ['の秘宝', 'の銘刃', 'の聖器', 'の遺物'],
      prefixes: ['神', '宝', '古', '名', '妖', '聖'],
      suffixes: ['丸', '剣', '刃', '鏡', '玉', '槍', '弓', '盾', '冠', '書'],
    },
    vehicle: {
      nouns: ['号', '艦', '丸', '翼', '舟', '車', '機', '艇', '列車', '船'],
      epithets: ['の疾風', 'の翼', 'の航路', 'の軌道'],
      prefixes: ['迅', '翔', '新', '鋼', '銀', '蒼'],
      suffixes: ['号', '丸', '艦', '艇', '翼', '機', '舟', '車', '型', '式'],
    },
    tech: {
      nouns: ['システム', 'エンジン', 'コア', '網', '機', '盤', '式', '演算', '回路', '機構'],
      epithets: ['の回路', 'の核', 'の基盤', 'の制御'],
      prefixes: ['超', '新', '複', '高', '微', '光'],
      suffixes: ['式', '型', '機', '核', '網', '盤', '芯', '環', '線', '器'],
    },
    food: {
      nouns: ['庵', '亭', '軒', '茶寮', '菓', '膳', '処', '酒', '麺', '釜', '香', '味'],
      epithets: ['の香り', 'の味', 'の匠', 'のしつらえ'],
      prefixes: ['和', '香', '味', '芳', '旬', '彩'],
      suffixes: ['庵', '亭', '軒', '堂', '茶寮', '屋', '処', '窯', '房', '膳'],
    },
    art_title: {
      nouns: ['譜', '抄', '記', '伝', '詩', '歌', '章', '譚', '巻', '集', '響', '録'],
      epithets: ['の記憶', 'の詩', 'の章', 'の物語', 'の余韻'],
      prefixes: ['新', '古', '追', '幻想', '蒼', '宵'],
      suffixes: ['抄', '記', '伝', '詩', '譚', '録', '巻', '集', '章', '譜'],
    },
    event: {
      nouns: ['祭', '会', '典', '宴', '儀', '市', '催', '集い', '式典', '大会'],
      epithets: ['の祭典', 'の宵', 'の集い', 'の催し'],
      prefixes: ['大', '春', '夏', '秋', '冬', '新'],
      suffixes: ['祭', '会', '典', '宴', '儀', '市', '杯', '戦', '賞', '集'],
    },
    concept: {
      nouns: ['理', '道', '論', '法', '式', '観', '象', '系', '界', '境'],
      epithets: ['の理', 'の道', 'の境界', 'の調和'],
      prefixes: ['真', '新', '原', '高', '深', '広'],
      suffixes: ['理', '道', '論', '法', '観', '系', '界', '境', '学', '印'],
    },
  },
  templates: {
    character: {
      short: ['{fam}{first}', '{root}{suf}', '{mod}{noun}'],
      medium: ['{fam} {first}', '{mod}{root}{suf}', '{root}の{noun}'],
      long: ['{fam}・{tone}{first}', '{root}{mod}の{epithet}', '{fam}{first}{suf}'],
    },
    creature: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}の{noun}', '{root}{suf}{noun}'],
      long: ['{tone}{mod}の{root}{noun}', '{root}{mod}{epithet}', '{pre}{root}{noun}'],
    },
    dragon: {
      short: ['{root}{noun}', '{tone}{root}竜', '{mod}{suf}'],
      medium: ['{mod}{root}竜', '{tone}{root}の{noun}', '{pre}{root}龍'],
      long: ['{tone}{mod}{root}竜', '{root}{mod}の{epithet}', '{pre}{root}{suf}龍'],
    },
    deity: {
      short: ['{root}神', '{tone}{noun}', '{mod}{suf}'],
      medium: ['{mod}{root}神', '{tone}{root}の{noun}', '{pre}{root}命'],
      long: ['{tone}{mod}{root}大神', '{root}{mod}の{epithet}', '{pre}{root}{suf}尊'],
    },
    place: {
      short: ['{root}{noun}', '{mod}{suf}', '{pre}{root}'],
      medium: ['{mod}{root}{noun}', '{root}の{noun}', '{tone}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{root}{mod}{epithet}', '{pre}{mod}{root}{noun}'],
    },
    building: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{noun}'],
      medium: ['{mod}{root}{noun}', '{root}の{noun}', '{pre}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{root}{mod}{epithet}', '{pre}{root}{mod}{noun}'],
    },
    org: {
      short: ['{root}{noun}', '{tone}{suf}', '{mod}{root}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{noun}', '{root}の{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{suf}', '{root}{mod}{epithet}'],
    },
    brand: {
      short: ['{root}{suf}', '{tone}{root}', '{mod}{noun}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}堂', '{root}の{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{suf}', '{root}{mod}本舗'],
    },
    product: {
      short: ['{root}{suf}', '{tone}{root}', '{mod}{noun}'],
      medium: ['{mod}{root}{noun}', '{root}{suf}{noun}', '{tone}{root}式'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{suf}', '{root}の{epithet}'],
    },
    artifact: {
      short: ['{root}{noun}', '{tone}{root}', '{mod}{suf}'],
      medium: ['{mod}{root}{noun}', '{root}の{noun}', '{pre}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{root}{mod}の{epithet}', '{pre}{tone}{root}{noun}'],
    },
    vehicle: {
      short: ['{root}{noun}', '{tone}{root}号', '{mod}{suf}'],
      medium: ['{mod}{root}号', '{tone}{root}{noun}', '{pre}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{mod}{root}号', '{root}{mod}{epithet}'],
    },
    tech: {
      short: ['{root}{suf}', '{mod}{root}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{root}{suf}{noun}', '{pre}{root}式'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{suf}', '{root}・{mod}{noun}'],
    },
    food: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{root}の{noun}', '{tone}{root}庵'],
      long: ['{tone}{mod}{root}{noun}', '{root}{mod}の{epithet}', '{pre}{root}{mod}亭'],
    },
    art_title: {
      short: ['{root}{noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{root}の{noun}', '{mod}{root}{noun}', '{tone}{root}{suf}'],
      long: ['{tone}{root}と{mod}の{noun}', '{mod}{root}{epithet}', '{root}・{mod}{noun}'],
    },
    event: {
      short: ['{root}祭', '{mod}{noun}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{root}の{noun}', '{tone}{root}祭'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}大会', '{root}{mod}{epithet}'],
    },
    concept: {
      short: ['{root}{noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{mod}{root}{noun}', '{root}の{noun}', '{tone}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{root}と{mod}の{noun}', '{pre}{root}{mod}{suf}'],
    },
  },
  scriptValidationRegex: /[\u3040-\u30ff\u3400-\u9fff]/,
  lengthBounds: {
    short: [2, 8],
    medium: [3, 12],
    long: [4, 18],
  },
  forbiddenSubstrings: CJK_FORBIDDEN,
  postProcess: cleanEastAsian,
  joinRoots: joinCjk,
  conventionNote: '日本語の漢字複合語・仮名・苗字＋名前・助詞「の」を用いた自然な命名構造（創作・着想ベース）',
};

export const CHINESE_PACK: NativeLanguagePack = {
  locale: 'zh-CN',
  nativeName: '简体中文',
  scriptFamily: 'CJK',
  dir: 'ltr',
  syllableOnsets: ['星', '云', '风', '霜', '焰', '影', '月', '宸', '岚', '凌', '沧', '渊', '瑶', '玄', '青', '赤', '墨', '银', '玉', '琉'],
  syllableNuclei: ['辰', '华', '汐', '澜', '羽', '璃', '川', '泽', '鸣', '音', '霄', '尘', '枫', '荷', '松', '竹', '梅', '兰', '衡', '明'],
  syllableCodas: ['', '', '子', '儿', '然', '瑶', '城', '阁', '轩', '渊'],
  connectors: {
    of: '之',
    and: '与',
    the: '',
    from: '自',
    orderOf: '盟',
    houseOf: '府',
  },
  personFirst: ['明远', '清羽', '星辰', '若汐', '子昂', '景行', '安然', '知夏', '云舒', '长风', '晚晴', '慕白', '亦辰', '思源', '凌霄', '语桐', '锦程', '舒窈', '嘉禾', '临渊', '修远', '南枝', '青梧', '望舒', '初霁', '昭明', '景曜', '澄海', '疏影', '瑾瑜'],
  personFamily: ['林', '苏', '陈', '周', '沈', '江', '顾', '陆', '谢', '白', '叶', '楚', '萧', '温', '程', '宋', '许', '唐', '韩', '秦', '方', '季', '钟', '莫', '黎', '洛', '贺', '孟', '池', '晏'],
  toneMods: {
    balanced: ['新', '清', '明', '雅', '和', '润', '安', '嘉'],
    epic: ['苍', '昊', '震', '烈', '极', '鸿', '雄', '瀚'],
    poetic: ['渺', '烟', '疏', '婉', '幽', '清', '淡', '微'],
    minimal: ['素', '净', '简', '澄', '白', '零', '一', '默'],
    ancient: ['玄', '古', '渊', '溟', '太', '鸿', '荒', '旧'],
    modern: ['锐', '跃', '新', '创', '启', '驰', '朗', '智'],
    dark: ['墨', '幽', '冥', '夜', '烬', '晦', '寂', '蚀'],
    noble: ['御', '瑶', '琼', '宸', '锦', '琳', '华', '瑞'],
  },
  archetypes: {
    character: {
      nouns: ['使', '客', '师', '侠', '主', '君', '子', '守', '者', '卿'],
      epithets: ['之守', '之影', '之刃', '之裔', '之星', '之客'],
      prefixes: ['小', '阿', '大', '御', '云', '玄'],
      suffixes: ['子', '君', '卿', '尘', '羽', '辰', '泽', '岚', '鸣', '舟'],
    },
    creature: {
      nouns: ['兽', '狐', '狼', '虎', '雕', '鹤', '蛟', '灵', '鲲', '雀'],
      epithets: ['之灵', '之兽', '之主', '之裔', '之影'],
      prefixes: ['灵', '玄', '苍', '赤', '银', '玉'],
      suffixes: ['兽', '灵', '狐', '鹤', '蛟', '雀', '影', '牙', '羽', '瞳'],
    },
    dragon: {
      nouns: ['龙', '蛟', '虬', '应龙', '苍龙', '神龙', '古龙', '海龙'],
      epithets: ['之龙', '之蛟', '之鳞', '之翼', '之啸', '之君'],
      prefixes: ['苍', '赤', '玄', '银', '金', '渊', '霄', '溟'],
      suffixes: ['龙', '蛟', '鳞', '翼', '渊', '啸', '爪', '角', '帝', '君'],
    },
    deity: {
      nouns: ['神', '尊', '君', '帝', '仙', '圣', '主', '司命'],
      epithets: ['之神', '之尊', '之君', '之佑'],
      prefixes: ['太', '玄', '天', '上', '圣', '灵'],
      suffixes: ['神', '尊', '君', '帝', '仙', '圣', '灵', '主', '曜', '光'],
    },
    place: {
      nouns: ['城', '镇', '谷', '峰', '原', '海', '渊', '岛', '林', '溪', '川', '湾'],
      epithets: ['之谷', '之城', '之原', '之畔', '之境'],
      prefixes: ['北', '南', '东', '西', '古', '新', '苍', '清'],
      suffixes: ['城', '镇', '谷', '峰', '原', '洲', '渊', '岛', '林', '溪', '川', '湾'],
    },
    building: {
      nouns: ['殿', '阁', '楼', '轩', '堂', '斋', '馆', '坊', '府', '院', '塔', '堡'],
      epithets: ['之阁', '之殿', '之楼', '之院'],
      prefixes: ['御', '清', '云', '玉', '玄', '景'],
      suffixes: ['殿', '阁', '楼', '轩', '堂', '斋', '馆', '坊', '府', '院', '塔', '台'],
    },
    org: {
      nouns: ['盟', '宗', '阁', '社', '团', '会', '门', '府', '局', '司'],
      epithets: ['之盟', '之会', '之宗', '之盾'],
      prefixes: ['新', '苍', '玄', '天', '清', '星'],
      suffixes: ['盟', '宗', '会', '社', '团', '门', '帮', '院', '司', '局'],
    },
    brand: {
      nouns: ['坊', '轩', '堂', '社', '集', '居', '工坊', '造物', '商号', '行'],
      epithets: ['之坊', '之集', '之选', '之匠'],
      prefixes: ['新', '清', '雅', '简', '和', '润'],
      suffixes: ['坊', '轩', '堂', '社', '集', '居', '号', '行', '屋', '铺'],
    },
    product: {
      nouns: ['型', '版', '号', '器', '式', '典', '系列', '作', '鉴', '选'],
      epithets: ['之作', '之选', '之典', '之章'],
      prefixes: ['新', '精', '极', '雅', '臻', '启'],
      suffixes: ['型', '版', '号', '器', '式', '典', '作', '选', '印', '款'],
    },
    artifact: {
      nouns: ['剑', '刃', '盾', '镜', '印', '玉', '弓', '枪', '卷', '冠', '鼎', '琴'],
      epithets: ['之剑', '之印', '之宝', '之遗'],
      prefixes: ['玄', '神', '古', '灵', '圣', '天'],
      suffixes: ['剑', '刃', '镜', '印', '玉', '弓', '枪', '盾', '冠', '卷'],
    },
    vehicle: {
      nouns: ['号', '舰', '舟', '翼', '车', '艇', '机', '星舰', '列车', '航器'],
      epithets: ['之号', '之翼', '之舰', '之舟'],
      prefixes: ['凌', '飞', '银', '星', '苍', '新'],
      suffixes: ['号', '舰', '舟', '翼', '艇', '车', '机', '轮', '型', '式'],
    },
    tech: {
      nouns: ['系统', '引擎', '核', '网', '枢', '算', '端', '仪', '链', '阵'],
      epithets: ['之核', '之枢', '之网', '之算'],
      prefixes: ['智', '新', '元', '微', '光', '云'],
      suffixes: ['核', '枢', '网', '端', '仪', '算', '链', '阵', '芯', '台'],
    },
    food: {
      nouns: ['坊', '轩', '居', '茶寮', '食肆', '灶', '馆', '味', '香', '厨', '窖', '亭'],
      epithets: ['之味', '之香', '之宴', '之韵'],
      prefixes: ['香', '味', '芳', '鲜', '清', '和'],
      suffixes: ['坊', '轩', '居', '馆', '灶', '厨', '亭', '屋', '铺', '斋'],
    },
    art_title: {
      nouns: ['录', '纪', '传', '诗', '曲', '歌', '章', '卷', '篇', '志', '集', '影'],
      epithets: ['之歌', '之诗', '之章', '之录', '之志'],
      prefixes: ['新', '古', '追', '夜', '清', '微'],
      suffixes: ['录', '纪', '传', '诗', '曲', '歌', '章', '卷', '篇', '志'],
    },
    event: {
      nouns: ['节', '会', '典', '宴', '集', '赛', '展', '礼', '季', '市'],
      epithets: ['之节', '之典', '之会', '之宴'],
      prefixes: ['大', '春', '夏', '秋', '冬', '新'],
      suffixes: ['节', '会', '典', '宴', '集', '赛', '展', '礼', '杯', '市'],
    },
    concept: {
      nouns: ['道', '理', '论', '法', '境', '系', '象', '观', '学', '印'],
      epithets: ['之道', '之理', '之境', '之观'],
      prefixes: ['元', '真', '新', '玄', '清', '大'],
      suffixes: ['道', '理', '论', '法', '境', '系', '象', '观', '学', '域'],
    },
  },
  templates: {
    character: {
      short: ['{fam}{first}', '{root}{suf}', '{mod}{noun}'],
      medium: ['{fam}{first}', '{mod}{root}{noun}', '{root}之{noun}'],
      long: ['{fam}{first}·{root}{noun}', '{tone}{mod}{root}{epithet}', '{fam}{tone}{first}'],
    },
    creature: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{noun}', '{root}之{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{noun}', '{root}{mod}{epithet}'],
    },
    dragon: {
      short: ['{root}龙', '{tone}{root}', '{mod}{suf}'],
      medium: ['{mod}{root}龙', '{tone}{root}{noun}', '{pre}{root}蛟'],
      long: ['{tone}{mod}{root}龙', '{pre}{root}{mod}{noun}', '{root}{mod}{epithet}'],
    },
    deity: {
      short: ['{root}神', '{tone}{noun}', '{mod}{suf}'],
      medium: ['{mod}{root}神', '{tone}{root}{noun}', '{pre}{root}尊'],
      long: ['{tone}{mod}{root}尊', '{pre}{root}{mod}神', '{root}{mod}{epithet}'],
    },
    place: {
      short: ['{root}{noun}', '{mod}{suf}', '{pre}{root}'],
      medium: ['{mod}{root}{noun}', '{root}{suf}{noun}', '{tone}{root}{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{noun}', '{root}之{mod}{noun}'],
    },
    building: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{noun}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{noun}', '{pre}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{noun}', '{root}{mod}{epithet}'],
    },
    org: {
      short: ['{root}{noun}', '{tone}{suf}', '{mod}{root}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{noun}', '{root}之{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{noun}', '{root}{mod}{epithet}'],
    },
    brand: {
      short: ['{root}{suf}', '{tone}{root}', '{mod}{noun}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{suf}', '{root}之{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{suf}', '{root}·{mod}{noun}'],
    },
    product: {
      short: ['{root}{suf}', '{tone}{root}', '{mod}{noun}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{suf}', '{root}{mod}型'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{suf}', '{root}·{mod}{noun}'],
    },
    artifact: {
      short: ['{root}{noun}', '{tone}{root}', '{mod}{suf}'],
      medium: ['{mod}{root}{noun}', '{root}之{noun}', '{pre}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{tone}{root}{noun}', '{root}{mod}{epithet}'],
    },
    vehicle: {
      short: ['{root}号', '{tone}{noun}', '{mod}{suf}'],
      medium: ['{mod}{root}号', '{tone}{root}{noun}', '{pre}{root}{suf}'],
      long: ['{tone}{mod}{root}号', '{pre}{root}{mod}{noun}', '{root}·{mod}{noun}'],
    },
    tech: {
      short: ['{root}{suf}', '{mod}{root}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{suf}', '{pre}{root}{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{noun}', '{root}·{mod}{noun}'],
    },
    food: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{tone}{root}{suf}', '{root}之{noun}'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}{noun}', '{root}·{mod}{noun}'],
    },
    art_title: {
      short: ['{root}{noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{root}之{noun}', '{mod}{root}{noun}', '{tone}{root}{suf}'],
      long: ['{tone}{root}与{mod}之{noun}', '{mod}{root}{epithet}', '{root}·{mod}{noun}'],
    },
    event: {
      short: ['{root}节', '{mod}{noun}', '{tone}{root}'],
      medium: ['{mod}{root}{noun}', '{root}之{noun}', '{tone}{root}节'],
      long: ['{tone}{mod}{root}{noun}', '{pre}{root}{mod}大典', '{root}{mod}{epithet}'],
    },
    concept: {
      short: ['{root}{noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{mod}{root}{noun}', '{root}之{noun}', '{tone}{root}{suf}'],
      long: ['{tone}{mod}{root}{noun}', '{root}与{mod}之{noun}', '{pre}{root}{mod}{suf}'],
    },
  },
  scriptValidationRegex: /[\u3400-\u9fff]/,
  lengthBounds: {
    short: [2, 6],
    medium: [3, 9],
    long: [4, 14],
  },
  forbiddenSubstrings: CJK_FORBIDDEN,
  postProcess: cleanEastAsian,
  joinRoots: joinCjk,
  conventionNote: '简体中文二至四字复合词与姓氏＋名字结构（基于汉语词素与命名习惯创作）',
};

export const KOREAN_PACK: NativeLanguagePack = {
  locale: 'ko',
  nativeName: '한국어',
  scriptFamily: 'Hangul',
  dir: 'ltr',
  syllableOnsets: ['가', '나', '다', '라', '마', '바', '사', '아', '자', '차', '카', '타', '파', '하', '서', '해', '달', '별', '바람', '구름'],
  syllableNuclei: ['온', '연', '하', '린', '우', '진', '율', '서', '아', '윤', '솔', '결', '담', '빛', '결', '노', '비', '산', '강', '림'],
  syllableCodas: ['', '', '원', '성', '당', '단', '림', '연', '호', '령'],
  connectors: {
    of: '의',
    and: '와',
    the: '',
    from: '에서',
    orderOf: '단',
    houseOf: '가',
  },
  personFirst: ['서준', '하윤', '지우', '도현', '서연', '민재', '예린', '시우', '하늘', '가람', '다온', '라온', '해솔', '나래', '은결', '태양', '수현', '지민', '현우', '아린', '유진', '윤슬', '새벽', '바다', '한별', '소담', '연우', '지호', '채원', '시현'],
  personFamily: ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍', '백', '남', '문', '배', '고', '하', '유', '전', '민', '성'],
  toneMods: {
    balanced: ['새', '맑은', '바른', '고운', '온', '참', '푸른', '아름'],
    epic: ['큰', '거센', '웅장', '높은', '찬란', '강한', '붉은', '하늘'],
    poetic: ['고요한', '아련', '그린', '은은한', '여린', '맑은', '고운', '푸른'],
    minimal: ['순', '단', '빈', '백', '민', '온', '흰', '맑은'],
    ancient: ['옛', '깊은', '오랜', '검은', '푸른', '고대의', '묵은', '먼'],
    modern: ['신', '새', '빠른', '빛나는', '밝은', '열린', '젊은', '선명한'],
    dark: ['어두운', '검은', '그림자', '밤의', '찬', '깊은', '짙은', '서늘한'],
    noble: ['고귀한', '황금', '푸른', '은빛', '왕실', '성스러운', '귀한', '빛의'],
  },
  archetypes: {
    character: {
      nouns: ['수호자', '기사', '현자', '나그네', '주인', '사도', '지기', '달인', '별지기', '문지기'],
      epithets: ['의 수호자', '의 그림자', '의 칼날', '의 후예', '의 길잡이'],
      prefixes: ['대', '신', '청', '백', '흑', '은'],
      suffixes: ['랑', '진', '현', '율', '연', '하', '빈', '온', '솔', '결'],
    },
    creature: {
      nouns: ['짐승', '여우', '늑대', '호랑이', '매', '학', '영수', '정령', '도깨비', '해태'],
      epithets: ['의 영수', '의 정령', '의 수호수', '의 화신', '의 송곳니'],
      prefixes: ['백', '흑', '청', '적', '영', '신'],
      suffixes: ['수', '령', '호', '웅', '아', '비', '혼', '익', '각', '아치'],
    },
    dragon: {
      nouns: ['룡', '용', '청룡', '흑룡', '백룡', '적룡', '이무기', '고룡'],
      epithets: ['의 고룡', '의 날개', '의 비늘', '의 포효', '의 제왕'],
      prefixes: ['청', '적', '흑', '백', '황', '천', '해', '산'],
      suffixes: ['룡', '용', '린', '익', '아', '호', '제', '왕', '신', '각'],
    },
    deity: {
      nouns: ['신', '대신', '수호신', '정령왕', '천신', '군', '선인', '존'],
      epithets: ['의 신', '의 수호', '의 인도', '의 은총'],
      prefixes: ['천', '대', '신', '성', '고', '현'],
      suffixes: ['신', '존', '군', '천', '령', '제', '왕', '선', '광', '명'],
    },
    place: {
      nouns: ['마을', '골', '봉우리', '벌판', '섬', '항구', '강', '숲', '언덕', '만', '성', '터'],
      epithets: ['의 골짜기', '의 언덕', '의 물가', '의 들판'],
      prefixes: ['북', '남', '동', '서', '새', '옛', '푸른', '흰'],
      suffixes: ['골', '재', '봉', '섬', '숲', '벌', '내', '만', '터', '원', '성', '령'],
    },
    building: {
      nouns: ['성', '전', '각', '당', '관', '재', '원', '누각', '궁', '탑', '헌', '채'],
      epithets: ['의 전당', '의 누각', '의 정원', '의 회랑'],
      prefixes: ['대', '신', '청', '백', '은', '황'],
      suffixes: ['성', '전', '각', '당', '관', '재', '원', '궁', '탑', '헌', '정', '루'],
    },
    org: {
      nouns: ['단', '회', '연맹', '결사', '원', '길드', '대', '문파', '모임', '연합'],
      epithets: ['의 연맹', '의 맹세', '의 방패', '의 날개'],
      prefixes: ['신', '대', '청', '백', '흑', '성'],
      suffixes: ['단', '회', '파', '문', '대', '원', '방', '계', '사', '련'],
    },
    brand: {
      nouns: ['공방', '상회', '당', '하우스', '원', '채', '사', '소', '재', '마루'],
      epithets: ['의 공방', '의 상회', '의 결', '의 쉼'],
      prefixes: ['온', '참', '새', '고운', '맑은', '바른'],
      suffixes: ['당', '원', '소', '채', '방', '재', '가', '사', '터', '마루'],
    },
    product: {
      nouns: ['형', '식', '호', '작', '품', '판', '기', '선', '종', '결'],
      epithets: ['의 명작', '의 신작', '의 결정', '의 선택'],
      prefixes: ['신', '진', '정', '특', '명', '순'],
      suffixes: ['형', '식', '호', '작', '판', '기', '선', '품', '각', '표'],
    },
    artifact: {
      nouns: ['검', '칼', '방패', '거울', '옥', '활', '창', '인장', '책', '관'],
      epithets: ['의 보검', '의 유물', '의 성물', '의 비보'],
      prefixes: ['신', '고', '성', '명', '영', '천'],
      suffixes: ['검', '인', '옥', '경', '창', '궁', '패', '관', '서', '보'],
    },
    vehicle: {
      nouns: ['호', '함', '선', '기', '차', '정', '익', '열차', '비행선', '배'],
      epithets: ['의 항해', '의 날개', '의 궤도', '의 질주'],
      prefixes: ['신', '은', '청', '강', '천', '해'],
      suffixes: ['호', '함', '선', '기', '정', '차', '익', '환', '형', '식'],
    },
    tech: {
      nouns: ['엔진', '코어', '망', '기', '시스템', '회로', '연산', '축', '틀', '결'],
      epithets: ['의 회로', '의 핵심', '의 연결', '의 질서'],
      prefixes: ['신', '초', '광', '미', '핵', '원'],
      suffixes: ['기', '망', '축', '핵', '틀', '형', '식', '판', '선', '결'],
    },
    food: {
      nouns: ['당', '채', '옥', '집', '다원', '마루', '부엌', '솥', '향', '맛'],
      epithets: ['의 향기', '의 밥상', '의 찻잔', '의 온기'],
      prefixes: ['온', '참', '곱', '향', '맑', '담'],
      suffixes: ['당', '옥', '채', '집', '원', '방', '터', '마루', '소', '헌'],
    },
    art_title: {
      nouns: ['노래', '기록', '이야기', '시', '장', '연대기', '서', '악보', '전설', '메아리'],
      epithets: ['의 노래', '의 기록', '의 장', '의 기억'],
      prefixes: ['새', '옛', '푸른', '조용한', '긴', '짧은'],
      suffixes: ['가', '록', '담', '시', '장', '서', '편', '집', '보', '전'],
    },
    event: {
      nouns: ['축제', '제', '한마당', '대회', '모임', '잔치', '장터', '밤', '제전', '연회'],
      epithets: ['의 축제', '의 한마당', '의 밤', '의 잔치'],
      prefixes: ['대', '봄', '여름', '가을', '겨울', '새'],
      suffixes: ['제', '전', '회', '장', '밤', '잔치', '배', '상', '단', '림'],
    },
    concept: {
      nouns: ['도', '리', '론', '법', '결', '체계', '길', '질서', '관', '터'],
      epithets: ['의 이치', '의 길', '의 질서', '의 조화'],
      prefixes: ['진', '신', '원', '고', '심', '청'],
      suffixes: ['도', '리', '론', '법', '계', '관', '학', '역', '결', '터'],
    },
  },
  templates: {
    character: {
      short: ['{fam}{first}', '{root}{suf}', '{mod} {noun}'],
      medium: ['{fam}{first}', '{mod} {root}', '{root}의 {noun}'],
      long: ['{fam}{first} · {root}의 {noun}', '{tone} {mod} {root}{epithet}', '{fam}{first} {root}{suf}'],
    },
    creature: {
      short: ['{root}{noun}', '{mod} {root}', '{tone}{suf}'],
      medium: ['{mod} {root} {noun}', '{root}의 {noun}', '{tone} {root}{suf}'],
      long: ['{tone} {mod} {root} {noun}', '{root}{mod} {epithet}', '{pre}{root}의 {noun}'],
    },
    dragon: {
      short: ['{root}룡', '{tone}{root}', '{mod}{suf}'],
      medium: ['{mod} {root}룡', '{root}의 {noun}', '{tone} {root}용'],
      long: ['{tone} {mod} {root}룡', '{root}{mod} {epithet}', '{pre}{root} {noun}'],
    },
    deity: {
      short: ['{root}신', '{tone}{noun}', '{mod}{suf}'],
      medium: ['{mod} {root}신', '{root}의 {noun}', '{pre}{root}존'],
      long: ['{tone} {mod} {root}신', '{root}{mod} {epithet}', '{pre}{root}의 {noun}'],
    },
    place: {
      short: ['{root}{noun}', '{mod}{suf}', '{root}골'],
      medium: ['{mod} {root} {noun}', '{root}의 {noun}', '{tone} {root}{noun}'],
      long: ['{tone} {mod} {root} {noun}', '{root}{mod} {epithet}', '{pre}{root} {mod}{noun}'],
    },
    building: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{noun}'],
      medium: ['{mod} {root}{noun}', '{root}의 {noun}', '{pre}{root}{suf}'],
      long: ['{tone} {mod} {root}{noun}', '{root}{mod} {epithet}', '{pre}{root} {mod}{noun}'],
    },
    org: {
      short: ['{root}{noun}', '{tone}{suf}', '{mod}{root}'],
      medium: ['{mod} {root}{noun}', '{root}의 {noun}', '{tone} {root}단'],
      long: ['{tone} {mod} {root} {noun}', '{root}{mod} {epithet}', '{pre}{root} {mod}{suf}'],
    },
    brand: {
      short: ['{root}{suf}', '{tone}{root}', '{mod}{noun}'],
      medium: ['{mod} {root}{noun}', '{root}의 {noun}', '{tone} {root}당'],
      long: ['{tone} {mod} {root}{noun}', '{root} · {mod}{noun}', '{pre}{root} {mod}{suf}'],
    },
    product: {
      short: ['{root}{suf}', '{tone}{root}', '{mod}{noun}'],
      medium: ['{mod} {root}{noun}', '{root}{suf}{noun}', '{tone} {root}형'],
      long: ['{tone} {mod} {root}{noun}', '{root} · {mod}{noun}', '{pre}{root} {mod}{suf}'],
    },
    artifact: {
      short: ['{root}{noun}', '{tone}{root}', '{mod}{suf}'],
      medium: ['{mod} {root} {noun}', '{root}의 {noun}', '{pre}{root}{suf}'],
      long: ['{tone} {mod} {root} {noun}', '{root}{mod} {epithet}', '{pre}{tone} {root}{noun}'],
    },
    vehicle: {
      short: ['{root}호', '{tone}{noun}', '{mod}{suf}'],
      medium: ['{mod} {root}호', '{root}의 {noun}', '{tone} {root}{noun}'],
      long: ['{tone} {mod} {root}호', '{pre}{root} {mod}{noun}', '{root}{mod} {epithet}'],
    },
    tech: {
      short: ['{root}{suf}', '{mod}{root}', '{tone}{root}'],
      medium: ['{mod} {root}{noun}', '{root} {noun}', '{pre}{root}{suf}'],
      long: ['{tone} {mod} {root} {noun}', '{root} · {mod}{noun}', '{pre}{root} {mod}{suf}'],
    },
    food: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{root}'],
      medium: ['{mod} {root}{noun}', '{root}의 {noun}', '{tone} {root}당'],
      long: ['{tone} {mod} {root}{noun}', '{root}{mod} {epithet}', '{pre}{root} {mod}{noun}'],
    },
    art_title: {
      short: ['{root} {noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{root}의 {noun}', '{mod} {root} {noun}', '{tone} {root}{suf}'],
      long: ['{tone} {root}와 {mod}의 {noun}', '{mod} {root}{epithet}', '{root} · {mod} {noun}'],
    },
    event: {
      short: ['{root}제', '{mod}{noun}', '{tone}{root}'],
      medium: ['{mod} {root} {noun}', '{root}의 {noun}', '{tone} {root}제'],
      long: ['{tone} {mod} {root} {noun}', '{pre}{root} {mod} 한마당', '{root}{mod} {epithet}'],
    },
    concept: {
      short: ['{root}{noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{mod} {root} {noun}', '{root}의 {noun}', '{tone} {root}{suf}'],
      long: ['{tone} {mod} {root} {noun}', '{root}와 {mod}의 {noun}', '{pre}{root} {mod}{suf}'],
    },
  },
  scriptValidationRegex: /[\uac00-\ud7af]/,
  lengthBounds: {
    short: [2, 8],
    medium: [3, 14],
    long: [4, 22],
  },
  forbiddenSubstrings: CJK_FORBIDDEN,
  postProcess: cleanEastAsian,
  joinRoots: joinCjk,
  conventionNote: '한국어 한자어·고유어 합성어 및 성+이름·관형격(의) 구조 (창작·영감 기반)',
};

export const EAST_ASIAN_PACKS: Partial<Record<OfficialLocale16, NativeLanguagePack>> = {
  ja: JAPANESE_PACK,
  'zh-CN': CHINESE_PACK,
  ko: KOREAN_PACK,
};
