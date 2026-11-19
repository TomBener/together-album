// 选界面语言的规则。浏览器（i18n.js）和两个服务器（server/app.js、worker/index.js）共用这一份。
// 服务器先按同样的规则换好页面的标题和 lang，标签页一打开就是对的语言，不会先显示中文再变成英文。

export const PAGE = {
  zh: { htmlLang: 'zh-CN', title: '一起翻相册' },
  en: { htmlLang: 'en', title: 'Together Album' },
};

export function matchLang(tag) {
  if (/^zh\b/i.test(tag)) return 'zh';
  if (/^en\b/i.test(tag)) return 'en';
  return null;
}

/** forced 是网址里 ?lang= 的值，优先用；否则按偏好顺序在 tags 里找中文或英文，都没有时用英文。 */
export function pickLang(forced, tags) {
  return matchLang(forced ?? '') ?? tags.map(matchLang).find(Boolean) ?? 'en';
}

/** 服务器用：按 ?lang= 和请求头 Accept-Language 选语言。两样都没有时返回 null，页面保持原样。 */
export function langForRequest(forced, acceptLanguage) {
  if (!matchLang(forced ?? '') && !acceptLanguage) return null;
  const tags = String(acceptLanguage ?? '')
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim().match(/^q=([\d.]+)$/)?.[1]).find(Boolean);
      return { tag, q: q === undefined ? 1 : Number(q) };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q) // 排序是稳定的，q 相同时保持原来的顺序
    .map((x) => x.tag);
  return pickLang(forced, tags);
}
