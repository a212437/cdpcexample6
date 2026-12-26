// Turns the raw harvest (.cache/harvest.json + cached HTML) into clean, editable
// content files under src/content. Run after scripts/crawl.mjs.
import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';

const h = JSON.parse(await fs.readFile('.cache/harvest.json', 'utf8'));
const OUT = 'src/content';
for (const dir of ['sermons', 'people', 'events', 'news', 'pages']) {
  await fs.mkdir(path.join(OUT, dir), { recursive: true });
}
// Clear generated subfolders so re-runs stay clean.
for (const dir of ['sermons', 'people', 'events', 'news', 'pages']) {
  for (const f of await fs.readdir(path.join(OUT, dir))) {
    if (f !== '.gitkeep' && !f.startsWith('_')) await fs.rm(path.join(OUT, dir, f));
  }
}

const SOURCE = 'https://puchong.cdpc.my';
const writeJson = async (file, data) => fs.writeFile(file, JSON.stringify(data, null, 2) + '\n');

/* ------------------------------------------------------------------ */
/* SERMONS                                                             */
/* ------------------------------------------------------------------ */
const PREFIX_PATTERNS = [
  [/^all of life for god/i, 'All of Life for God'],
  [/^god of our fathers/i, 'God of Our Fathers'],
  [/^the acts of jesus\s*2\.0/i, 'The ACTS of Jesus 2.0'],
  [/^free in christ/i, 'Free in Christ'],
  [/^the story of the world/i, 'The story of the world'],
  [/^rooted in christ/i, 'Rooted in Christ'],
  [/^kingdom in exile/i, 'Kingdom in Exile'],
  [/^the journey home/i, 'The Journey Home'],
  [/^intro to the psalter/i, 'Intro to the Psalter'],
  [/^back to basics/i, 'Back to Basics'],
  [/^the end in sight/i, 'The End in Sight'],
  [/^genesis$/i, 'Genesis'],
  [/^god'?s unrelenting love/i, "God's Unrelenting Love"],
  [/^life in the household of god/i, 'Life in the Household of God'],
  [/^a house of prayer/i, 'A House of Prayer'],
  [/^king jesus/i, 'King Jesus'],
  [/^worship from old to new/i, 'Worship from Old to New'],
  [/^prayer and mission/i, 'Prayer and Mission'],
  [/^the day of the lord/i, 'The Day of the Lord'],
  [/^the christ$/i, 'The Christ'],
  [/^the war behind christmas/i, 'The War Behind Christmas'],
  [/^romans 8$/i, 'Romans 8'],
  [/^the king'?s warning/i, "The King's Warning"],
  [/^grace and truth series$/i, 'Grace and Truth'],
  [/^instructions for christian households$/i, 'Instructions for Christian Households'],
];
function splitTitle(title) {
  // Series prefixes are followed by a colon or a spaced dash.
  const m = title.match(/^(.{2,70}?)(?::|\s+[–—-]\s+)/);
  if (!m) return { prefix: '', rest: title };
  return { prefix: m[1].trim(), rest: title.slice(m[0].length).trim() };
}
function seriesFor(title) {
  const { prefix, rest } = splitTitle(title);
  if (!prefix) return null;
  for (const [re, name] of PREFIX_PATTERNS) if (re.test(prefix)) return { name, rest };
  return null;
}
const seriesCounts = {};
for (const s of h.sermons) {
  const ser = seriesFor(s.title);
  if (ser) seriesCounts[ser.name] = (seriesCounts[ser.name] || 0) + 1;
}
const seriesNames = Object.keys(seriesCounts).filter((n) => seriesCounts[n] >= 2);
const slugify = (str) => str.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/g, '');

const PREACHER_ALIASES = {
  'Ps. Tony Thavasilan': 'Tony Thavasilan',
  'Ps. Meng': 'Yee Siew Meng',
  'Victor Selvaraj': 'Victor Selvarajah',
  'Micah': 'Micah Vickery',
  'Sandy': 'Sandy Neblett',
  'Albert': 'Albert Wong',
  'Melvin': 'Melvin Manickavasagam',
  'Spencer': 'Spencer Ewing',
  'Tmothy Yap': 'Timothy Yap',
};

const BOOKS = [
  ['Genesis', ['gen', 'ge', 'gn']], ['Exodus', ['ex', 'exo', 'exod']], ['Leviticus', ['lev', 'le', 'lv']], ['Numbers', ['num', 'nu', 'nm', 'nb']], ['Deuteronomy', ['deut', 'dt', 'de']],
  ['Joshua', ['josh', 'jos']], ['Judges', ['judg', 'jdg', 'jg']], ['Ruth', ['ruth', 'rth']], ['1 Samuel', ['1 sam', '1sam', '1 sa', '1sm', '1 samuel']], ['2 Samuel', ['2 sam', '2sam', '2 sa', '2sm', '2 samuel']],
  ['1 Kings', ['1 kgs', '1kgs', '1 ki', '1ki', '1 kings']], ['2 Kings', ['2 kgs', '2kgs', '2 ki', '2ki', '2 kings']], ['1 Chronicles', ['1 chr', '1 chron', '1ch', '1 chronicles']], ['2 Chronicles', ['2 chr', '2 chron', '2ch', '2 chronicles']],
  ['Ezra', ['ezra', 'ezr']], ['Nehemiah', ['neh', 'ne']], ['Esther', ['esther', 'est', 'esther']], ['Job', ['job', 'jb']], ['Psalm', ['psalm', 'psalms', 'ps', 'psa', 'pss']], ['Proverbs', ['prov', 'pro', 'pr', 'proverbs']],
  ['Ecclesiastes', ['eccl', 'ecc', 'ec', 'ecclesiastes']], ['Song of Songs', ['song', 'sos', 'song of solomon', 'song of songs']], ['Isaiah', ['isa', 'is', 'isaiah']], ['Jeremiah', ['jer', 'je', 'jr', 'jeremiah']], ['Lamentations', ['lam', 'la', 'lamentations']],
  ['Ezekiel', ['ezek', 'eze', 'ezk', 'ezekiel']], ['Daniel', ['dan', 'da', 'dn', 'daniel']], ['Hosea', ['hos', 'ho', 'hosea']], ['Joel', ['joel', 'joe', 'jl']], ['Amos', ['amos', 'am']], ['Obadiah', ['obad', 'ob']], ['Jonah', ['jonah', 'jon', 'jnh']],
  ['Micah', ['micah', 'mic', 'mi']], ['Nahum', ['nah', 'na', 'nh']], ['Habakkuk', ['hab', 'hb']], ['Zephaniah', ['zeph', 'zep', 'zp', 'zephaniah']], ['Haggai', ['hag', 'hg']], ['Zechariah', ['zech', 'zec', 'zc', 'zechariah']], ['Malachi', ['mal', 'ml', 'malachi']],
  ['Matthew', ['matt', 'mat', 'mt', 'matthew']], ['Mark', ['mark', 'mk', 'mr', 'mk']], ['Luke', ['luke', 'luk', 'lk', 'lu']], ['John', ['john', 'jn', 'jhn']], ['Acts', ['acts', 'act', 'ac']],
  ['Romans', ['rom', 'ro', 'rm', 'romans']], ['1 Corinthians', ['1 cor', '1cor', '1 co', '1 corinthians']], ['2 Corinthians', ['2 cor', '2cor', '2 co', '2 corinthians']], ['Galatians', ['gal', 'ga', 'galatians']], ['Ephesians', ['eph', 'ephesians']],
  ['Philippians', ['phil', 'php', 'philip', 'phillipians', 'philippians']], ['Colossians', ['col', 'colossions', 'colossians']], ['1 Thessalonians', ['1 thess', '1thess', '1 th', '1 thessalonians']], ['2 Thessalonians', ['2 thess', '2thess', '2 th', '2 thessalonians']],
  ['1 Timothy', ['1 tim', '1tim', '1 ti', '1 timothy']], ['2 Timothy', ['2 tim', '2tim', '2 ti', '2 timothy']], ['Titus', ['titus', 'tit']], ['Philemon', ['philemon', 'phlm', 'phm']], ['Hebrews', ['heb', 'he', 'hebrews']],
  ['James', ['james', 'jas', 'jam']], ['1 Peter', ['1 pet', '1pet', '1 pe', '1 peter']], ['2 Peter', ['2 pet', '2pet', '2 pe', '2 peter']], ['1 John', ['1 john', '1jn', '1 jn', '1 jo']], ['2 John', ['2 john', '2jn', '2 jn', '2 jo']], ['3 John', ['3 john', '3jn', '3 jn', '3 jo']],
  ['Jude', ['jude', 'jud']], ['Revelation', ['rev', 're', 'revelation']],
];
const aliasToBook = new Map();
for (const [book, aliases] of BOOKS) {
  aliasToBook.set(book.toLowerCase(), book);
  for (const a of aliases) aliasToBook.set(a.toLowerCase(), book);
}
const bookOrder = BOOKS.map(([b]) => b);
function booksFor(scripture) {
  if (!scripture) return [];
  const found = new Set();
  const chunks = scripture.split(/[;,]/).map((c) => c.trim());
  for (const chunk of chunks) {
    // strip leading connective words
    const clean = chunk.replace(/^(and|see|cf\.?|etc\.?|topical|various)\s+/i, '').trim();
    if (!clean) continue;
    const m = clean.match(/^((?:[1-3]\s*)?[A-Za-z][A-Za-z. ]*?)(?=\s*\d|\s*$)/);
    if (!m) continue;
    let cand = m[1].trim().replace(/\.$/, '').toLowerCase().replace(/\s+/g, ' ');
    // Normalise leading digit spacing: "1cor" -> "1 cor"
    cand = cand.replace(/^([1-3])([a-z])/, '$1 $2');
    let book = aliasToBook.get(cand);
    if (!book) {
      // try longest prefix words
      const parts = cand.split(' ');
      for (let n = parts.length; n >= 1; n--) {
        const sub = parts.slice(0, n).join(' ');
        if (aliasToBook.has(sub)) { book = aliasToBook.get(sub); break; }
      }
    }
    if (book) found.add(book);
  }
  return [...found].sort((a, b) => bookOrder.indexOf(a) - bookOrder.indexOf(b));
}

const sermons = [];
const audioCounts = {};
const unmatchedScripture = new Set();
for (const s of h.sermons) {
  const idMatch = s.url.match(/\/(\d+)$/);
  const id = idMatch ? idMatch[1] : slugify(s.url);
  const dateSlug = s.date;
  const ser = seriesFor(s.title);
  const seriesName = ser && seriesNames.includes(ser.name) ? ser.name : null;
  const cleanTitle = seriesName && ser.rest ? ser.rest : s.title;
  const slug = `${dateSlug}-${id}-${slugify(cleanTitle)}`.slice(0, 110);
  const preacherRaw = s.preacher.trim();
  const preacher = PREACHER_ALIASES[preacherRaw] || preacherRaw;
  const books = booksFor(s.scripture);
  if (s.scripture && books.length === 0) unmatchedScripture.add(s.scripture);
  let audioPlatform = 'none';
  let host = '';
  if (s.spotify) {
    try { host = new URL(s.spotify).hostname.replace(/^www\./, ''); } catch { host = ''; }
    if (['open.spotify.com', 'creators.spotify.com', 'podcasters.spotify.com', 'spotifyanchor-web.app.link'].includes(host)) audioPlatform = 'spotify';
    else if (host === 'anchor.fm') audioPlatform = 'anchor';
    else if (host === 'drive.google.com') audioPlatform = 'drive';
    else audioPlatform = 'web';
  }
  audioCounts[audioPlatform] = (audioCounts[audioPlatform] || 0) + 1;
  const doc = {
    id, slug, title: s.title, displayTitle: cleanTitle, date: s.date, scripture: s.scripture || '', books,
    preacher, preacherRaw, series: seriesName || '', seriesSlug: seriesName ? slugify(seriesName) : '',
    audioUrl: s.spotify || '', audioPlatform, source: s.url,
  };
  sermons.push(doc);
  await writeJson(path.join(OUT, 'sermons', slug + '.json'), doc);
}
await writeJson(path.join(OUT, 'series.json'), seriesNames.sort((a, b) => a.localeCompare(b)).map((name) => ({ name, slug: slugify(name), count: seriesCounts[name] })));

/* ------------------------------------------------------------------ */
/* PEOPLE                                                              */
/* ------------------------------------------------------------------ */
const leaderOrder = [
  ['pastor-josh-ng', 'Pastor'], ['elder-lee-han-meng', 'Elder'], ['elder-victor-selvarajah', 'Elder'], ['elder-rodney-toh', 'Elder'], ['elder-joseph-tan', 'Elder'],
  ['deacon-andrew-goh', 'Deacon'], ['deacon-lee-yew-kong', 'Deacon'], ['deacon-lee-chun-chung', 'Deacon'], ['deacon-ivan-se-hoo', 'Deacon'], ['deacon-hon-sir-neng', 'Deacon'],
  ['deacon-enoch-chew', 'Deacon'], ['deacon-isaac-khoo', 'Deacon'], ['deacon-cassandra-chung', 'Deacon'],
];
const people = [];
for (const [pathSlug, role] of leaderOrder) {
  const urlPath = '/who/leadership/' + pathSlug;
  const page = h.pages.find((p) => p.path === urlPath);
  if (!page) { console.warn('missing leader page', urlPath); continue; }
  const $ = cheerio.load(await fs.readFile(path.join('.cache/site', page.htmlFile), 'utf8'));
  const field = $('.field--name-body').first();
  const paras = [];
  field.find('p').each((i, el) => {
    const $p = $(el);
    $p.find('a').each((j, a) => {
      const $a = $(a);
      const href = $a.attr('href') || '';
      const abs = href.startsWith('http') ? href : new URL(href, SOURCE).href;
      $a.attr('href', abs).attr('target', '_blank').attr('rel', 'noopener noreferrer');
      $a.removeAttr('title');
    });
    $p.find('*').each((j, node) => {
      const tag = node.tagName?.toLowerCase();
      if (tag !== 'a' && tag !== 'strong' && tag !== 'em') {
        $(node).replaceWith($(node).contents());
      } else if (tag === 'a') {
        $p.find('a').removeAttr('style').removeAttr('class');
      }
    });
    const html = $p.html()?.replace(/\s+/g, ' ').trim() || '';
    const text = $p.text().replace(/\s+/g, ' ').trim();
    if (text) paras.push({ html, text });
  });
  const nameFromTitle = page.title.replace(/\s*\|\s*CDPC Puchong\s*$/, '').trim();
  const parts = nameFromTitle.split(/\s+-\s+/);
  let name = (parts[1] || parts[0]).trim().replace(/\s+/g, ' ');
  if (pathSlug === 'pastor-josh-ng') name = 'Josh Ng'; // brief: display as Josh Ng (notes say Pastor Joshua Ng)
  const order = leaderOrder.findIndex(([s]) => s === pathSlug);
  const person = {
    slug: pathSlug.replace(/^(pastor|elder|deacon)-/, '').replace('josh-ng', 'josh-ng'),
    pathSlug, name, role, group: role === 'Pastor' ? 'Pastor' : role === 'Elder' ? 'Elders' : 'Deacons', order,
    bioHtml: paras.map((p) => `<p>${p.html}</p>`).join('\n'),
    bioText: paras.map((p) => p.text).join('\n\n'),
    source: SOURCE + urlPath,
  };
  people.push(person);
  await writeJson(path.join(OUT, 'people', person.slug + '.json'), person);
}

/* ------------------------------------------------------------------ */
/* EVENTS                                                              */
/* ------------------------------------------------------------------ */
const events = [
  {
    slug: 'sunday-worship', title: 'Sunday worship', kind: 'Weekly gathering', schedule: 'Sundays', time: '9:00 AM',
    description: 'We gather for fellowship on Sundays at 9:00 AM. We spend time worshipping God through songs and prayer, and we listen to our pastors and teachers speak words of hope from God’s Word.',
    location: 'Unit B-01, 7th Floor, IOI Boulevard, Jalan Kenari 5, Bandar Puchong Jaya, 47170 Puchong, Selangor',
    source: SOURCE + '/when-we-gather', calendarUrl: 'https://calendar.google.com/calendar/embed?src=27q4ebbj1l9tejf04k199be12o%40group.calendar.google.com&ctz=Asia%2FSingapore',
    recurrence: { type: 'weekly', weekday: 0, time: '09:00' },
  },
  {
    slug: 'childrens-library', title: "Children's Library", kind: 'Weekly gathering', schedule: 'Saturdays', time: '10:00 AM to 12:00 PM',
    description: 'A great collection of English children’s books with a Story Time session for children and adults to enjoy a good book together.',
    location: '', source: SOURCE + '/childrens-library', externalUrl: 'https://www.facebook.com/Childrenlibrary/',
    recurrence: { type: 'weekly', weekday: 6, time: '10:00' },
  },
  {
    slug: 'prayer-first-sunday', title: 'Prayer', kind: 'From the church calendar', schedule: 'First Sunday of the month', time: '8:30 AM',
    description: 'Prayer is listed on the CDPC Puchong Google Calendar for the first Sunday of each month at 8:30 AM.',
    location: '', source: 'https://calendar.google.com/calendar/embed?src=27q4ebbj1l9tejf04k199be12o%40group.calendar.google.com&ctz=Asia%2FSingapore',
    recurrence: { type: 'monthly-first-sunday', time: '08:30' },
  },
  {
    slug: 'holy-communion', title: 'Holy Communion', kind: 'From the church calendar', schedule: 'First Sunday of the month', time: '',
    description: 'Holy Communion is listed on the CDPC Puchong Google Calendar for the first Sunday of each month.',
    location: '', source: 'https://calendar.google.com/calendar/embed?src=27q4ebbj1l9tejf04k199be12o%40group.calendar.google.com&ctz=Asia%2FSingapore',
    recurrence: { type: 'monthly-first-sunday', time: '' },
  },
];
for (const ev of events) await writeJson(path.join(OUT, 'events', ev.slug + '.json'), ev);

/* ------------------------------------------------------------------ */
/* NEWS                                                                */
/* ------------------------------------------------------------------ */
const news = [
  {
    slug: 'from-our-facebook', title: 'From our Facebook', type: 'facebook', date: '',
    summary: 'The latest updates from our Facebook page.',
    cta: 'Open Facebook', url: 'https://www.facebook.com/CDPCpuchong/', source: SOURCE + '/news',
  },
  {
    slug: 'childrens-library-facebook', title: "Children's Library on Facebook", type: 'facebook', date: '',
    summary: 'Follow the Children’s Library on Facebook to get the latest details.',
    cta: 'Follow the library', url: 'https://www.facebook.com/Childrenlibrary/', source: SOURCE + '/childrens-library',
  },
];
for (const n of news) await writeJson(path.join(OUT, 'news', n.slug + '.json'), n);

/* ------------------------------------------------------------------ */
/* PAGES                                                               */
/* ------------------------------------------------------------------ */
const ADDRESS = {
  line1: 'Unit B-01, 7th Floor, IOI Boulevard', line2: 'Jalan Kenari 5, Bandar Puchong Jaya', line3: '47170 Puchong, Selangor, Malaysia',
  full: 'Unit B-01, 7th Floor, IOI Boulevard, Jalan Kenari 5, Bandar Puchong Jaya, 47170 Puchong, Selangor',
};
const pages = {
  'site.json': {
    name: 'CDPC Puchong', legalName: 'City Discipleship Presbyterian Church',
    shortName: 'City Discipleship Presbyterian Church (CDPC) Puchong', serviceTime: 'Sundays, 9:00 AM',
    address: ADDRESS, whatsapp: 'https://wa.me/message/G6JYSQCRF6H7K1', whatsappNumber: 'https://wa.me/60189292150',
    facebook: 'https://www.facebook.com/CDPCpuchong/', libraryUrl: 'https://www.childrenslibrary.my/', libraryFacebook: 'https://www.facebook.com/Childrenlibrary/',
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3984.1811069471673!2d101.61840197363816!3d3.046102096929712!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31cc4b982e7255ef%3A0x6b302d33d52fa443!2sCDPC%20Puchong!5e0!3m2!1sen!2smy!4v1700657988332!5m2!1sen!2smy',
    mapPlace: 'https://www.google.com/maps/search/?api=1&query=CDPC+Puchong%2C+IOI+Boulevard%2C+Bandar+Puchong+Jaya',
    mapDirections: 'https://www.google.com/maps/dir/?api=1&destination=CDPC+Puchong%2C+IOI+Boulevard%2C+Bandar+Puchong+Jaya',
    waze: 'https://waze.com/ul?q=CDPC%20Puchong%20IOI%20Boulevard&navigate=yes',
    calendarUrl: 'https://calendar.google.com/calendar/embed?src=27q4ebbj1l9tejf04k199be12o%40group.calendar.google.com&ctz=Asia%2FSingapore',
    source: SOURCE + '/',
  },
  'who-we-are.json': {
    source: SOURCE + '/who-we-are',
    dna: [
      { title: 'Centred on Christ', text: 'We proclaim that Jesus Christ is the King of the universe and the Saviour of humankind.' },
      { title: 'Centred on Grace', text: 'We proclaim the good news that the way to eternal life does not depend on human effort but on God’s grace.' },
      { title: 'Centred on the Word', text: 'We proclaim that God speaks to us through the Bible and thereby transforms our lives.' },
    ],
    statement: 'We are a gathering of diverse followers of Jesus, journeying together towards Christ-centred worship, Scripture-based expository preaching and grace-enabled spirituality that overflow in service and witness to the community in Puchong and beyond.',
    hope: 'With Christian communities worldwide, it is our hope that our lives will be transformed by the grand vision of God and be involved in His redemptive story that runs through the past, present and future.',
    affiliation: 'CDPC Puchong is a daughter church of City Discipleship Presbyterian Church, and a member of Gereja Presbyterian Malaysia.',
    links: [
      { label: 'City Discipleship Presbyterian Church', url: 'http://cdpc.org.my/' },
      { label: 'Gereja Presbyterian Malaysia', url: 'http://www.gpm.org.my/' },
    ],
    goals: [
      { letter: 'S', title: 'Seek and celebrate God', text: 'To glorify God in biblical, reverent, heartfelt and celebratory worship, joining the global church through the ages.' },
      { letter: 'I', title: 'Integrate faith and life', text: 'To bring the impact of the gospel to bear upon all areas of our lives: our relationships, our learning, our work and our rest.' },
      { letter: 'M', title: 'Make disciples across barriers', text: 'To share the good news of Jesus with those who have not heard it, regardless of their race, religion or socioeconomic status, and to teach them all that the Bible says.' },
      { letter: 'P', title: 'Plant churches', text: 'To establish and support new congregations where Christ can be proclaimed and worshipped.' },
      { letter: 'L', title: 'Love the city and families', text: 'To be a loving and intentional presence for our neighbours in the city, seeking to promote human flourishing and healthy families.' },
      { letter: 'E', title: 'Embrace Reformed theology', text: 'To inherit the wisdom of our theological forefathers from centuries past, so that we may guard ourselves better from errors in biblical interpretation and in church life.' },
    ],
  },
  'what-we-believe.json': {
    source: SOURCE + '/what-we-believe',
    lead: 'The story we live in is the story in the Bible, which is the true, infallible and inerrant Word of God.',
    storyIntro: 'We believe that the story of the world can be summarised in five points:',
    story: [
      { title: 'Creation', text: 'In the beginning, God made the universe and all of its living creatures. God also created humankind in His own likeness to be the crowning jewel of all creation, to be His representatives on earth, and to worship and enjoy Him forever.' },
      { title: 'Fall', text: 'Human beings decided to disobey God. We thus broke our relationship with God, with each other, and with the rest of creation. Suffering and death entered the world as punishment for our sin and rebellion. The human race began worshipping things that are not God and became enslaved to all kinds of evil.' },
      { title: 'Redemption', text: 'God did not abandon the world to utter destruction but granted mercy and forgiveness, pointing us to the only way of salvation, which is through faith in Him. Still, God’s justice required that full payment be made for human sins. Therefore, in the fullness of time, out of divine love, God sent His only begotten Son Jesus to die as a sacrifice for sins and then to be raised to life on the third day, so that those who believe in Him would not perish but would share in His everlasting life.' },
      { title: 'Renewal', text: 'The death and resurrection of Jesus Christ ushers in a new creation. Those who put their faith in Him experience a transformation of their hearts and lives through the supernatural work of the Holy Spirit. We are gathered into a community to worship God and to spread the good news of Christ’s redemption through our words and our actions. God uses us, His people, not only as recipients of renewal but also as agents of renewal. God has not abandoned His good creation but in Christ and through Christ is renewing all aspects of creation that were corrupted by the fall.' },
      { title: 'Consummation', text: 'One day, Jesus will return as king and judge of the universe and will bring the renewal of our world to perfection. Those who have trusted in Him will then enjoy eternal life and fellowship with Him forever.' },
    ],
    bible: 'Our beliefs are determined by the Bible, a collection of 66 books which we recognise as the true and inerrant words of God.',
    summaries: 'The Apostles’ Creed and the Westminster Catechisms are faithful summaries of what we believe.',
    westminsterUrl: 'https://westminsterstandards.org/',
    creedTitle: 'The Apostles’ Creed',
    creed: [
      'I believe in God the Father Almighty, Maker of heaven and earth.',
      'I believe in Jesus Christ, his only begotten Son, our Lord, who was conceived by the Holy Spirit, born of the virgin Mary, suffered under Pontius Pilate, was crucified, dead, and buried; he descended into hell. The third day he rose again from the dead; he ascended into heaven, and sits at the right hand of God the Father Almighty; from there he shall come to judge the living and the dead.',
      'I believe in the Holy Spirit, the holy universal church, the communion of saints, the forgiveness of sins, the resurrection of the body, and the life everlasting.',
      'Amen.',
    ],
  },
  'worship.json': {
    source: SOURCE + '/worship',
    lead: 'Worship that centres on Christ, celebrates who God is as revealed through Christ.',
    gatherIntro: 'We gather to:',
    gather: [
      { title: 'Worship God', text: 'We spend time worshipping God through songs and prayer.' },
      { title: 'Hear God’s Word', text: 'We listen to our pastors and teachers speak words of hope from God’s Word.' },
      { title: 'Respond in obedience', text: '' },
      { title: 'Fellowship with one another', text: 'We gather for fellowship on Sundays at 9:00 AM.' },
    ],
    communityTitle: 'As a community…',
    community: [
      { title: 'We worship together', text: 'Our church represents an international mix of cultures, generations, and mother tongues. We seek to celebrate our diversity whilst finding our common ground in Christ. Our principle of worship is based on the Gospel story and our communal relationship with Jesus Christ.' },
      { title: 'We learn together', text: 'God has blessed our church with individuals who are gifted in communicating God’s word. Alongside pastors and teachers, we seek to learn and grow as a church body. Our intergenerational ‘learning style’ is an eclectic mix of formal teaching, small group discussions, informal fellowship, and plenty of makan!' },
      { title: 'We find healing together', text: 'CDPC Puchong is part of the world-wide and historical church of Christ: we are broken people who have found hope in salvation through Jesus, God’s son. In daily life at home, in the marketplace, & in community fellowship, we seek to remind one another of God’s grace for us, His adopted children. We believe that God will redeem all things, including this broken world.' },
    ],
  },
  'childrens-library.json': {
    source: SOURCE + '/childrens-library',
    lead: 'A great collection of English children’s books with a Story Time session for children and adults to enjoy a good book together.',
    schedule: 'Saturdays, 10:00 AM to 12:00 PM',
    storyTime: '10:30 AM',
    detail: 'The Children’s Library welcomes families to read great books, play together and grow to love God and people. All our 4000+ English books are carefully chosen, many of them award-winning.',
    follow: 'Follow us on Facebook to get the latest details.',
    externalUrl: 'https://www.childrenslibrary.my/', externalLabel: 'childrenslibrary.my', facebook: 'https://www.facebook.com/Childrenlibrary/',
  },
  'where-we-gather.json': {
    source: SOURCE + '/where-we-gather', address: ADDRESS,
    whatsapp: 'https://wa.me/60189292150',
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3984.1811069471673!2d101.61840197363816!3d3.046102096929712!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31cc4b982e7255ef%3A0x6b302d33d52fa443!2sCDPC%20Puchong!5e0!3m2!1sen!2smy!4v1700657988332!5m2!1sen!2smy',
    mapPlace: 'https://www.google.com/maps/search/?api=1&query=CDPC+Puchong%2C+IOI+Boulevard%2C+Bandar+Puchong+Jaya',
    mapDirections: 'https://www.google.com/maps/dir/?api=1&destination=CDPC+Puchong%2C+IOI+Boulevard%2C+Bandar+Puchong+Jaya',
    waze: 'https://waze.com/ul?q=CDPC%20Puchong%20IOI%20Boulevard&navigate=yes',
  },
  'contact.json': {
    source: SOURCE + '/where-we-gather', lead: 'We would love to hear from you.',
    methods: [
      { label: 'WhatsApp', value: 'Message the church', url: 'https://wa.me/message/G6JYSQCRF6H7K1', kind: 'whatsapp' },
      { label: 'WhatsApp', value: '+60 18-929 2150', url: 'https://wa.me/60189292150', kind: 'whatsapp' },
      { label: 'Facebook', value: 'CDPC Puchong', url: 'https://www.facebook.com/CDPCpuchong/', kind: 'facebook' },
      { label: 'Facebook', value: 'Children’s Library', url: 'https://www.facebook.com/Childrenlibrary/', kind: 'facebook' },
    ],
  },
};
for (const [file, data] of Object.entries(pages)) await writeJson(path.join(OUT, 'pages', file), data);

console.log('sermons', sermons.length, 'people', people.length, 'events', events.length, 'news', news.length);
console.log('audio', audioCounts);
console.log('series', seriesNames.map((n) => `${n} (${seriesCounts[n]})`).join('; '));
console.log('unmatched scripture:', [...unmatchedScripture]);
const pcounts = {};
for (const s of sermons) pcounts[s.preacher] = (pcounts[s.preacher] || 0) + 1;
console.log('preachers', Object.keys(pcounts).length);
