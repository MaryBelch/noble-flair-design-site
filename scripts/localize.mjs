import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const dir = process.argv[2] || 'dist';
const template = readFileSync(dir + '/index.html', 'utf8');
for (const lang of ['uk', 'ru', 'en']) {
  const { seo } = JSON.parse(readFileSync('src/data/translations/' + lang + '.json', 'utf8'));
  const path = lang === 'uk' ? '' : lang + '/';
  const url = 'https://marybelch.github.io/noble-flair-design-site/' + path;
  const html = template.replace('<html lang="uk">', '<html lang="' + lang + '">')
    .replace(/<title>.*?<\/title>/, '<title>' + seo.title + '</title>')
    .replace(/(rel="canonical" href=")[^"]+/, '$1' + url)
    .replace(/(property="og:url" content=")[^"]+/, '$1' + url)
    .replace(/(property="og:locale" content=")[^"]+/, '$1' + {uk:'uk_UA',ru:'ru_UA',en:'en_US'}[lang])
    .replace(/((?:property|name)="(?:og:|twitter:)?(title|description)" content=")[^"]+/g,
      (_, prefix, field) => prefix + seo[field]);
  mkdirSync(dir + '/' + path, { recursive: true });
  writeFileSync(dir + '/' + path + 'index.html', html);
}
