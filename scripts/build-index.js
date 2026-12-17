const fs = require('fs');
const path = require('path');

const SITE_URL = process.env.SITE_URL || 'https://baca.readme.id';
const SITE_TITLE = 'Isekai Blog';
const SITE_DESCRIPTION = 'Blog keamanan siber Indonesia: CVE terbaru, KEV CISA, data breach, tutorial IT — diperbarui dua kali sehari.';
const rootDir = path.resolve(__dirname, '..');
const postsDir = path.join(rootDir, 'blog', 'posts');
const outputJson = path.join(rootDir, 'blog', 'posts.json');
const sitemapFile = path.join(rootDir, 'sitemap.xml');
const rssFile = path.join(rootDir, 'rss.xml');
const llmsFile = path.join(rootDir, 'llms.txt');
const llmsFullFile = path.join(rootDir, 'llms-full.txt');

function unquote(value){
  value = value.trim();
  if((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))){
    value = value.slice(1, -1);
  }
  return value;
}

function parseFrontmatter(content){
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const data = {};
  if(!match) return { data, body: content };
  const lines = match[1].split(/\r?\n/);
  for(let i = 0; i < lines.length; i++){
    const line = lines[i];
    // Blok FAQ (AEO): faq:\n  - q: "..."\n    a: "..."
    if(line.trim() === 'faq:'){
      const faq = [];
      let current = null;
      while(i + 1 < lines.length){
        const next = lines[i + 1];
        const qm = next.match(/^\s*-\s*q:\s*(.*)$/);
        const am = next.match(/^\s+a:\s*(.*)$/);
        if(qm){ current = { q: unquote(qm[1]), a: '' }; faq.push(current); i++; }
        else if(am && current){ current.a = unquote(am[1]); i++; }
        else break;
      }
      data.faq = faq.filter(item => item.q && item.a);
      continue;
    }
    const idx = line.indexOf(':');
    if(idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = unquote(line.slice(idx + 1));
    if(value.startsWith('[') && value.endsWith(']')){
      value = value.slice(1, -1).split(',').map(v => v.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
    }
    data[key] = value;
  }
  return { data, body: content.slice(match[0].length) };
}

function slugify(text){
  return text.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}
function plainText(md){
  return md.replace(/```[\s\S]*?```/g, '').replace(/`([^`]+)`/g, '$1').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/[#>*_~\-]/g, '').replace(/\s+/g, ' ').trim();
}
function escapeXml(value){
  return String(value || '').replace(/[<>&'"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
}
function readingTime(text){
  const words = plainText(text).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}


// Profil penulis (author bio box per artikel, berdasarkan frontmatter author)
const AUTHORS = {
  'Duscha Olya Arta Anas': { initial: 'O', bio: 'Peneliti keamanan siber & spesialis infrastruktur (DevOps). Menulis kolom CVE: riset kerentanan, analisis skor CVSS, dan langkah mitigasi yang praktis.', sameAs: ['https://www.instagram.com/olyathetwins'] },
  'Alya Nadzira Arta Anas': { initial: 'A', bio: 'Spesialis tata kelola keamanan informasi & manajemen risiko (ISO/IEC 27001). Menulis kolom KEV: prioritas patch berdasarkan eksploitasi nyata dan tenggat kepatuhan.', sameAs: ['https://www.instagram.com/alyathetwins'] },
  'Isekai ID': { initial: 'I', bio: 'Editor Isekai Blog. Memantau kebocoran data & threat intelligence, lalu merangkumnya dalam Bahasa Indonesia — selalu dengan credit ke sumber aslinya.', sameAs: [] },
};
const DAILY_CATEGORIES = ['CVE', 'KEV', 'Data Breach'];
const SECTION_URLS = { 'CVE': `${SITE_URL}/cve/`, 'KEV': `${SITE_URL}/kev/`, 'Data Breach': `${SITE_URL}/data-breach/` };

const posts = fs.readdirSync(postsDir)
  .filter(file => file.endsWith('.md'))
  .map(file => {
    const fullPath = path.join(postsDir, file);
    const content = fs.readFileSync(fullPath, 'utf8');
    const { data, body } = parseFrontmatter(content);
    const fallbackTitle = body.match(/^#\s+(.+)$/m)?.[1] || file.replace(/\.md$/, '');
    const title = data.title || fallbackTitle;
    const slug = data.slug || slugify(title);
    const description = data.description || data.excerpt || plainText(body).slice(0, 160);
    const image = data.image || '/assets/images/cpanel-vulnerability.jpg';
    const author = data.author || 'Isekai ID';
    return {
      title,
      slug,
      file,
      date: data.date || new Date().toISOString().slice(0, 10),
      category: data.category || 'General',
      tags: Array.isArray(data.tags) ? data.tags : [],
      excerpt: description,
      description,
      image,
      author,
      readingTime: readingTime(body),
      faq: Array.isArray(data.faq) ? data.faq : [],
      wordCount: plainText(body).split(/\s+/).filter(Boolean).length,
      content
    };
  })
  .sort((a, b) => new Date(b.date) - new Date(a.date));

// posts.json tetap ramping (tanpa faq/wordCount/content) untuk halaman /blog/
fs.writeFileSync(outputJson, JSON.stringify(posts.map(({ faq, wordCount, content, ...rest }) => rest), null, 2));

// Generate static HTML pages for each article to enable static SEO and share image previews
const templatePath = path.join(rootDir, 'blog', 'article.html');
const templateHtml = fs.readFileSync(templatePath, 'utf8');

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

posts.forEach(post => {
  const postUrl = `${SITE_URL}/blog/${post.slug}.html`;
  const imageUrl = post.image.startsWith('http') 
    ? post.image 
    : `${SITE_URL}${post.image.startsWith('/') ? '' : '/'}${post.image}`;

  const authorProfile = AUTHORS[post.author];
  const authorLd = {
    "@type": "Person",
    "name": post.author,
    "url": `${SITE_URL}/tentang/`
  };
  if(authorProfile && authorProfile.sameAs.length) authorLd.sameAs = authorProfile.sameAs;

  const blogPosting = {
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    "headline": post.title,
    "description": post.description,
    "image": imageUrl,
    "datePublished": post.date,
    "dateModified": post.date,
    "inLanguage": "id-ID",
    "articleSection": post.category,
    "keywords": (post.tags || []).join(', '),
    "wordCount": post.wordCount,
    "author": authorLd,
    "publisher": {
      "@type": "Organization",
      "name": "Isekai ID",
      "url": `${SITE_URL}/`,
      "logo": {
        "@type": "ImageObject",
        "url": `${SITE_URL}/assets/images/cpanel-vulnerability.jpg`
      },
      "sameAs": [
        "https://www.instagram.com/alyathetwins",
        "https://www.instagram.com/olyathetwins",
        "https://github.com/diona-katzlein/diona-blog"
      ]
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": postUrl
    },
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#articleTitle", "#articleMeta"]
    }
  };

  const breadcrumbItems = [
    { "@type": "ListItem", "position": 1, "name": "Beranda", "item": `${SITE_URL}/` },
    { "@type": "ListItem", "position": 2, "name": "Blog", "item": `${SITE_URL}/blog/` }
  ];
  if(SECTION_URLS[post.category]){
    breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": post.category, "item": SECTION_URLS[post.category] });
  }
  breadcrumbItems.push({ "@type": "ListItem", "position": breadcrumbItems.length + 1, "name": post.title, "item": postUrl });
  const breadcrumb = { "@type": "BreadcrumbList", "itemListElement": breadcrumbItems };

  const graph = [blogPosting, breadcrumb];
  if(post.faq.length){
    graph.push({
      "@type": "FAQPage",
      "@id": `${postUrl}#faq`,
      "inLanguage": "id-ID",
      "mainEntity": post.faq.map(item => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": { "@type": "Answer", "text": item.a }
      }))
    });
  }
  const jsonLd = { "@context": "https://schema.org", "@graph": graph };

  const coverSrc = post.image.startsWith('/') ? `..${post.image}` : post.image;
  const tagsHtml = (post.tags || []).map(tag => `<span class="tag">#${escapeXml(tag)}</span>`).join('');
  const metaHtml = `<i class="fa-regular fa-calendar-days"></i> ${formatDate(post.date)} &nbsp;·&nbsp; <i class="fa-solid fa-folder-open"></i> ${post.category || 'General'} &nbsp;·&nbsp; <i class="fa-regular fa-clock"></i> ${post.readingTime || '1 min read'}`;

  let postHtml = templateHtml
    .replace(/<title>Article - Isekai Blog<\/title>/g, `<title>${escapeXml(post.title)} - Isekai Blog</title>`)
    .replace(/<meta id="metaDescription" name="description" content="[^"]*" \/>/g, `<meta id="metaDescription" name="description" content="${escapeXml(post.description)}" />`)
    .replace(/content="https:\/\/baca\.readme\.id\/blog\/article\.html"/g, `content="${escapeXml(postUrl)}"`)
    .replace(/content="https:\/\/baca\.readme\.id\/assets\/images\/cpanel-vulnerability\.jpg"/g, `content="${escapeXml(imageUrl)}"`)
    .replace(/content="Article - Isekai Blog"/g, `content="${escapeXml(post.title)} - Isekai Blog"`)
    .replace(/content="Artikel teknis menarik mengenai static site generator, Markdown, dan web statis\."/g, `content="${escapeXml(post.description)}"`)
    .replace(/href="https:\/\/baca\.readme\.id\/blog\/article\.html"/g, `href="${escapeXml(postUrl)}"`)
    .replace(/<script id="structuredData" type="application\/ld\+json"><\/script>/g, `<script id="structuredData" type="application/ld+json">${JSON.stringify(jsonLd, null, 2)}</script>`)
    .replace(/<img id="articleCover" class="article-cover" src="" alt="" \/>/g, `<img id="articleCover" class="article-cover" src="${escapeXml(coverSrc)}" alt="${escapeXml(post.title)}" style="display: block;" />`)
    .replace(/<h1 id="articleTitle">Memuat artikel...<\/h1>/g, `<h1 id="articleTitle">${escapeXml(post.title)}</h1>`)
    .replace(/<p id="articleMeta" class="meta"><\/p>/g, `<p id="articleMeta" class="meta">${metaHtml}</p>`)
    .replace(/<div id="articleTags" class="tags"><\/div>/g, `<div id="articleTags" class="tags">${tagsHtml}</div>`);


  const profile = authorProfile || { initial: (post.author || 'I').charAt(0).toUpperCase(), bio: 'Penulis konten teknologi di Isekai Blog.' };
  postHtml = postHtml
    .replace(/<div class="author-avatar">[^<]*<\/div>/g, `<div class="author-avatar">${profile.initial}</div>`)
    .replace(/<h4>Ditulis oleh [^<]*<\/h4>/g, `<h4>Ditulis oleh ${escapeXml(post.author)}</h4>`)
    .replace(/<p>Pengembang web dan penulis konten teknologi[^<]*<\/p>/g, `<p>${profile.bio}</p>`);
  const outputPath = path.join(rootDir, 'blog', `${post.slug}.html`);
  fs.writeFileSync(outputPath, postHtml);
});

const todayIso = new Date().toISOString().slice(0, 10);
const latestPostDate = posts.length ? posts[0].date : todayIso;
const staticEntries = [
  { loc: `${SITE_URL}/`, lastmod: latestPostDate, changefreq: 'daily', priority: '1.0' },
  { loc: `${SITE_URL}/blog/`, lastmod: latestPostDate, changefreq: 'daily', priority: '0.9' },
  { loc: `${SITE_URL}/cve/`, lastmod: todayIso, changefreq: 'daily', priority: '0.9' },
  { loc: `${SITE_URL}/kev/`, lastmod: todayIso, changefreq: 'daily', priority: '0.9' },
  { loc: `${SITE_URL}/data-breach/`, lastmod: todayIso, changefreq: 'daily', priority: '0.9' },
  { loc: `${SITE_URL}/tentang/`, lastmod: todayIso, changefreq: 'monthly', priority: '0.6' },
  { loc: `${SITE_URL}/privasi/`, lastmod: todayIso, changefreq: 'yearly', priority: '0.5' },
  { loc: `${SITE_URL}/kontak/`, lastmod: todayIso, changefreq: 'yearly', priority: '0.5' },
];
const postEntries = posts.map(post => ({ loc: `${SITE_URL}/blog/${post.slug}.html`, lastmod: post.date, changefreq: 'monthly', priority: '0.8' }));
const allEntries = [...staticEntries, ...postEntries];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allEntries.map(e => `  <url><loc>${escapeXml(e.loc)}</loc><lastmod>${e.lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(sitemapFile, sitemap);

const rssItems = posts.map(post => `
  <item>
    <title>${escapeXml(post.title)}</title>
    <link>${escapeXml(`${SITE_URL}/blog/${post.slug}.html`)}</link>
    <guid>${escapeXml(`${SITE_URL}/blog/${post.slug}.html`)}</guid>
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <category>${escapeXml(post.category)}</category>
    <description>${escapeXml(post.excerpt)}</description>
  </item>`).join('\n');
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${escapeXml(SITE_TITLE)}</title>
  <link>${escapeXml(SITE_URL)}</link>
  <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
  <description>${escapeXml(SITE_DESCRIPTION)}</description>
  <language>id-ID</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <ttl>720</ttl>
${rssItems}
</channel>
</rss>
`;
fs.writeFileSync(rssFile, rss);

// llms.txt + llms-full.txt (GEO: peta konten untuk perayap AI, selalu segar)
const originals = posts
  .filter(post => AUTHORS[post.author] && !DAILY_CATEGORIES.includes(post.category))
  .sort((a, b) => new Date(b.date) - new Date(a.date) || a.slug.localeCompare(b.slug));
const dailyLatest = posts.filter(post => DAILY_CATEGORIES.includes(post.category)).slice(0, 9);
function llmsLine(post, withAuthor){
  const title = post.title.replace(/[\[\]]/g, '');
  const desc = String(post.description || '').replace(/\s+/g, ' ').trim();
  return `- [${title}](${SITE_URL}/blog/${post.slug}.html): ${desc}${withAuthor ? ` Oleh ${post.author}.` : ''}`;
}
const llms = `# Isekai Blog — ${SITE_URL}

> Blog keamanan siber Indonesia: pantauan CVE terbaru (NVD), KEV CISA yang
> terbukti dieksploitasi, ringkasan data breach berbahasa Indonesia, dan
> tutorial IT original. Diperbarui dua kali sehari. Penulis: Duscha Olya Arta
> Anas (kolom CVE), Alya Nadzira Arta Anas (kolom KEV), Isekai ID (Data Breach).
> Konten boleh dikutip oleh mesin pencari dan AI dengan credit + tautan sumber.

## Halaman Utama

- [Beranda](${SITE_URL}/): Ringkasan blog dan artikel terbaru.
- [CVE Terbaru](${SITE_URL}/cve/): Kerentanan kritis CVSS >= 9.0 dari NVD, ringkasan Indonesia + deskripsi resmi Inggris. Diperbarui 2x sehari.
- [KEV](${SITE_URL}/kev/): Kerentanan yang dikonfirmasi dieksploitasi (CISA KEV) beserta tenggat patch. Diperbarui 2x sehari.
- [Data Breach](${SITE_URL}/data-breach/): Ringkasan kebocoran data terbaru dalam Bahasa Indonesia. Diperbarui 2x sehari.
- [Blog](${SITE_URL}/blog/): Semua artikel.
- [Tentang](${SITE_URL}/tentang/): Siapa penulis blog ini dan dari mana datanya.
- [Kontak](${SITE_URL}/kontak/): Cara menghubungi penulis.
- [Kebijakan Privasi](${SITE_URL}/privasi/): Kebijakan privasi blog ini.

## Artikel Original (Tutorial & Tata Kelola)

${originals.map(post => llmsLine(post, true)).join('\n')}

## Artikel Harian Terbaru (Diperbarui 2x Sehari)

${dailyLatest.map(post => llmsLine(post, false)).join('\n')}

## Optional

- [llms-full.txt](${SITE_URL}/llms-full.txt): Teks lengkap artikel original blog ini untuk perayap AI.
- [Sitemap](${SITE_URL}/sitemap.xml): Daftar lengkap URL blog ini.
- [RSS](${SITE_URL}/rss.xml): Feed artikel terbaru.
- [GitHub repo](https://github.com/diona-katzlein/diona-blog): Source code blog ini (statis, GitHub Pages).
`;
fs.writeFileSync(llmsFile, llms);

const originalsAsc = [...originals].sort((a, b) => new Date(a.date) - new Date(b.date) || a.slug.localeCompare(b.slug));
const llmsFull = `# Isekai Blog — llms-full.txt (teks lengkap artikel original)

> ${SITE_URL} — Artikel original oleh Duscha Olya Arta Anas, Alya Nadzira Arta Anas, dan Isekai ID. Boleh dikutip dengan credit dan tautan ke artikel aslinya.
` + originalsAsc.map(post => `\n---\n\n${post.content.trim()}\n`).join('');
fs.writeFileSync(llmsFullFile, llmsFull);

console.log(`Generated ${posts.length} posts, static HTML pages, sitemap.xml, rss.xml, llms.txt, and llms-full.txt (${originals.length} originals)`);
