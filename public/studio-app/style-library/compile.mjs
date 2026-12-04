/**
 * 单一 Prompt 编译器。
 *
 * 原则：
 * - 风格库只存数据，不存自由发挥的整段 Prompt；
 * - 所有风格共用同一套编译模板，保证可比较、可回退；
 * - 只把「写作需要知道的东西」送进模型，不送 owner / changelog / benchmark；
 * - 样例最多 3 段，避免上下文膨胀和抄袭诱导。
 */

export const MAX_STYLE_BLOCK_CHARS = 1400;

const LEVEL_LABEL = { light: '轻', medium: '中', heavy: '重' };

export function compileStyleBlock(style, level = 'medium') {
  if (!style || !style.rules || !style.samples) {
    throw new Error('风格卡缺少 rules 或 samples');
  }
  const intensity = style.intensity && (style.intensity[level] || style.intensity.medium);
  if (!intensity) throw new Error('风格卡缺少强度配置');

  const doRules = (style.rules.do || []).map(rule => `- ${rule}`);
  const dontRules = (style.rules.dont || []).map(rule => `- ${rule}`);
  const moves = (style.rules.signatureMoves || []).map(rule => `- ${rule}`);
  const samples = (style.samples || []).slice(0, 3)
    .map((sample, index) => `${index + 1}. ${sample.text}`)
    .join('\n');

  const lines = [
    `【风格】${style.name} · ${intensity.label || LEVEL_LABEL[level] || '中'}强度`,
    `定位：${style.tagline}`,
    '',
    '语言规则：',
    ...doRules
  ];

  if (moves.length) {
    lines.push('', '标志性动作：', ...moves);
  }

  lines.push('', '禁止：', ...dontRules);

  if (style.avoid && style.avoid.length) {
    lines.push(`- 避免用词：${style.avoid.join('、')}`);
  }

  lines.push(
    '',
    '语感样例（只学节奏、句长和转折方式，不要照抄内容）：',
    samples,
    '',
    `强度说明：${intensity.instruction}`
  );

  const block = lines.join('\n');
  if (block.length > MAX_STYLE_BLOCK_CHARS) {
    throw new Error(`编译后的风格块 ${block.length} 字，超过上限 ${MAX_STYLE_BLOCK_CHARS}`);
  }
  return block;
}

export function compileAllIntensities(style) {
  return {
    light: compileStyleBlock(style, 'light'),
    medium: compileStyleBlock(style, 'medium'),
    heavy: compileStyleBlock(style, 'heavy')
  };
}
