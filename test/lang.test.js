import { test } from 'node:test';
import assert from 'node:assert/strict';
import { langForRequest, pickLang } from '../public/js/lang.js';

test('浏览器：?lang= 优先，再按偏好顺序找中文或英文，都没有时用英文', () => {
  assert.equal(pickLang('en', ['zh-CN']), 'en');
  assert.equal(pickLang('fr', ['fr-FR', 'zh-TW', 'en']), 'zh');
  assert.equal(pickLang(null, ['de', 'ja']), 'en');
});

test('服务器：按 Accept-Language 选出和浏览器同样的语言', () => {
  assert.equal(langForRequest(null, 'zh-CN,zh;q=0.9,en;q=0.8'), 'zh');
  assert.equal(langForRequest(null, 'en-US,en;q=0.9'), 'en');
  assert.equal(langForRequest(null, 'fr;q=0.9, en;q=0.5, zh-Hant;q=0.7'), 'zh');
  assert.equal(langForRequest(null, 'zh;q=0, en'), 'en');
  assert.equal(langForRequest(null, '*'), 'en');
  assert.equal(langForRequest('zh', 'en-US'), 'zh');
});

test('服务器：既没有 ?lang= 也没有 Accept-Language 时不改页面', () => {
  assert.equal(langForRequest(null, undefined), null);
  assert.equal(langForRequest('fr', ''), null);
  assert.equal(langForRequest('en', undefined), 'en');
});
