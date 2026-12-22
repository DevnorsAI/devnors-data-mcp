// Every fact the images show, in one place. Only real public facts (see the repo's README rules):
// - Civil Code articles 562 to 566 (《中华人民共和国民法典》 book 3, chapter 7, 合同的权利义务终止).
//   The quoted openings and item (三) of article 563 were checked word for word against the
//   published text of the Civil Code. Each hit shows the article number and the real opening words
//   of the article, cut with "…"; no editorial titles are invented.
// - The tool name legal_law_search and its argument `query` are the local server's real tool
//   (devnors_mcp/server.py). The demo therefore shows the local server, `devnors-mcp`.
// - export fails if legal_law_search(query) disappears from devnors_mcp/server.py, so a stale
//   tool name can't ship. Tool counts are not drawn: the remote server's tool list can't be read
//   without a key, so the images use the platform's 8 domains / 71 capabilities instead.
// Field names (law_name, article_no, content, source_url) match capabilities.json legal/law_article.
// IDs and URLs are elided with "…". Never add hit counts, prices or other numbers that did not come
// from a real call.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const server = fs.readFileSync(path.join(repo, 'devnors_mcp/server.py'), 'utf8');
if (!server.includes('async def legal_law_search(query: str')) throw new Error('legal_law_search(query) is gone from server.py; update the images');

// platform facts (same numbers as the README and the Python SDK repo)
export const DOMAINS = 8, CAPABILITIES = 71;
export const REMOTE_URL = 'https://data.devnors.com/mcp';
export const ENDPOINT = 'POST /v1/data/query';
export const REPO_URL = 'github.com/DevnorsAI/devnors-data-mcp';
export const SERVER_NAME = 'devnors-mcp';         // the local console script / PyPI package
export const TOOL = 'legal_law_search';

export const LAW_NAME = '中华人民共和国民法典';
export const QUESTION = {
  zh: '民法典里关于合同解除有哪些规定？请附原文出处',
  en: 'What does the Civil Code say about terminating a contract? Cite the source.',
};
export const QUERY = '合同解除';
// [article_no, real opening words of the article, cut with …]
export const ARTICLES = [
  ['第五百六十二条', '当事人协商一致，可以解除合同…'],
  ['第五百六十三条', '有下列情形之一的，当事人可以解除合同…'],
  ['第五百六十四条', '法律规定或者当事人约定解除权行使期限…'],
  ['第五百六十五条', '当事人一方依法主张解除合同的，应当通知对方…'],
  ['第五百六十六条', '合同解除后，尚未履行的，终止履行…'],
];
export const ART563_ITEM3 = '（三）当事人一方迟延履行主要债务，经催告后在合理期限内仍未履行；';
export const SOURCE_URL = 'https://…';

// The demo's answer: which article covers what (562 agreed termination, 563 statutory grounds, 564
// time limit, 565 notice, 566 effects), checked against the article texts above. The hit rows stay
// Chinese in both languages because the data is Chinese.
export const DEMO = {
  zh: {
    window: '对话', followUp: '继续提问…', source: '原文出处',
    answer: [
      '协商解除和约定解除见第五百六十二条，法定解除的情形见第五百六十三条；',
      '解除权的行使期限、通知程序和解除后的效力，分别见第五百六十四至五百六十六条。',
    ],
  },
  en: {
    window: 'Chat', followUp: 'Ask a follow-up…', source: 'Source',
    answer: [
      'Termination by agreement: Art. 562. Statutory grounds: Art. 563.',
      'Time limit, notice and effects of termination: Arts. 564–566.',
    ],
  },
};
