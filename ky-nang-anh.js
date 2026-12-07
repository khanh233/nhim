'use strict';
/* =====================================================================
   KỸ NĂNG TIẾNG ANH 7 (Global Success) – ngữ pháp theo 12 Unit
   Câu do máy ghép từ mẫu, không chép từ sách. Gợi ý viết bằng tiếng Việt.
   kind 'text': em gõ đáp án, ans là danh sách cách viết được chấp nhận.
   ===================================================================== */

/* động từ: [nguyên mẫu, ngôi 3 số ít, quá khứ, V-ing, cụm phía sau] */
const VERBS = [
  ['play', 'plays', 'played', 'playing', 'badminton'], ['watch', 'watches', 'watched', 'watching', 'cartoons'],
  ['collect', 'collects', 'collected', 'collecting', 'stamps'], ['read', 'reads', 'read', 'reading', 'comic books'],
  ['ride', 'rides', 'rode', 'riding', 'a bike'], ['cook', 'cooks', 'cooked', 'cooking', 'dinner'],
  ['plant', 'plants', 'planted', 'planting', 'trees'], ['clean', 'cleans', 'cleaned', 'cleaning', 'the beach'],
  ['visit', 'visits', 'visited', 'visiting', 'my grandparents'], ['help', 'helps', 'helped', 'helping', 'old people'],
  ['make', 'makes', 'made', 'making', 'paper flowers'], ['build', 'builds', 'built', 'building', 'dollhouses'],
  ['paint', 'paints', 'painted', 'painting', 'pictures'], ['draw', 'draws', 'drew', 'drawing', 'animals'],
  ['eat', 'eats', 'ate', 'eating', 'vegetables'], ['drink', 'drinks', 'drank', 'drinking', 'milk'],
  ['buy', 'buys', 'bought', 'buying', 'fresh fruit'], ['take', 'takes', 'took', 'taking', 'photos'],
  ['write', 'writes', 'wrote', 'writing', 'short stories'], ['sing', 'sings', 'sang', 'singing', 'English songs'],
  ['teach', 'teaches', 'taught', 'teaching', 'young children'], ['study', 'studies', 'studied', 'studying', 'English'],
  ['carry', 'carries', 'carried', 'carrying', 'water'], ['swim', 'swims', 'swam', 'swimming', 'in the river'],
  ['jog', 'jogs', 'jogged', 'jogging', 'in the park'], ['go', 'goes', 'went', 'going', 'to the library'],
  ['do', 'does', 'did', 'doing', 'homework'], ['give', 'gives', 'gave', 'giving', 'books to poor children'],
  ['recycle', 'recycles', 'recycled', 'recycling', 'plastic bottles'], ['dance', 'dances', 'danced', 'dancing', 'at the festival'],
  ['see', 'sees', 'saw', 'seeing', 'a film'], ['have', 'has', 'had', 'having', 'breakfast'],
  ['bring', 'brings', 'brought', 'bringing', 'food'], ['get', 'gets', 'got', 'getting', 'up early'],
];
/* chủ ngữ: [chữ, ngôi] – '1' = I, '3' = ngôi 3 số ít, 'p' = số nhiều / you */
const SUBJ_EN = [['I', '1'], ['You', 'p'], ['He', '3'], ['She', '3'], ['My brother', '3'], ['Mai', '3'], ['Nam', '3'], ['My best friend', '3'], ['We', 'p'], ['They', 'p'], ['My parents', 'p'], ['Lan and Hoa', 'p']];
const beOf = p => (p === '1' ? 'am' : p === '3' ? 'is' : 'are');
const cap = s => s[0].toUpperCase() + s.slice(1);
const low = s => (/^(I|Mai|Nam|Lan)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
const ingRule = v => (/ie$/.test(v[0]) ? 'đổi -ie thành -y rồi thêm -ing' : /[^aeiou]e$/.test(v[0]) && v[0] !== 'be' ? 'bỏ -e rồi thêm -ing' : v[3].length - v[0].length === 4 ? 'gấp đôi phụ âm cuối rồi thêm -ing' : 'thêm -ing');
const blank = '<span class="blank">_____</span>';
const en = s => `<span lang="en">${s}</span>`;
const txt = (ans, extra = {}) => ({ kind: 'text', ans: Array.isArray(ans) ? ans : [ans], ...extra });

const SKILLS_EN = [
  /* ---------- Unit 1. Hobbies ---------- */
  { id: 'a1a', unit: 1, name: 'Thì hiện tại đơn', gen() {
    const v = pick(VERBS), [S, p] = pick(SUBJ_EN), time = pick(['every day', 'every weekend', 'on Sundays', 'twice a week', 'after school']);
    if (Math.random() < .6) {
      const good = p === '3' ? v[1] : v[0];
      return { q: en(`${S} ${blank} (${v[0]}) ${v[4]} ${time}.`), ...choice(good, [p === '3' ? v[0] : v[1], v[3], v[2]]),
        hints: ['Có dấu hiệu thói quen (every day, on Sundays…) → dùng hiện tại đơn.', 'Chủ ngữ ngôi 3 số ít (he, she, it, Mai, my brother…) → động từ thêm -s/-es. Các chủ ngữ khác giữ nguyên.', `Đáp án: ${S} ${good} ${v[4]} ${time}.`] };
    }
    const good = p === '3' ? "doesn't" : "don't";
    return { q: en(`${S} ${blank} ${v[0]} ${v[4]} ${time}.`) + ' <small class="muted">(câu phủ định)</small>', ...choice(good, [p === '3' ? "don't" : "doesn't", p === '1' ? "am not" : p === '3' ? "isn't" : "aren't", "didn't"]),
      hints: ['Phủ định của hiện tại đơn: S + don\'t / doesn\'t + động từ nguyên mẫu.', 'Ngôi 3 số ít dùng doesn\'t; I, you, we, they và chủ ngữ số nhiều dùng don\'t.', `Đáp án: ${good}.`] };
  } },
  { id: 'a1b', unit: 1, name: 'Like / love / enjoy / hate + V-ing', gen() {
    const v = pick(VERBS.filter(x => !['have', 'get', 'see'].includes(x[0]))), [S, p] = pick(SUBJ_EN);
    const lv = pick(['like', 'love', 'enjoy', 'hate']), lvF = p === '3' ? lv + 's' : lv;
    return { q: en(`${S} ${lvF} ${blank} (${v[0]}) ${v[4]}.`) + '<br><small class="muted">Gõ dạng đúng của động từ trong ngoặc.</small>', ...txt(v[3]),
      hints: ['Sau like, love, enjoy, hate (diễn tả sở thích) thường dùng động từ thêm -ing.', `Cách thêm -ing với "${v[0]}": ${ingRule(v)}.`, `Đáp án: ${v[3]}`] };
  } },

  /* ---------- Unit 2. Healthy living ---------- */
  { id: 'a2a', unit: 2, name: 'Thói quen lành mạnh hay không', gen() {
    const good = ['eat a lot of fruit and vegetables', 'drink enough water every day', 'sleep about eight hours a night', 'do exercise regularly', 'wash your hands before meals', 'wear a hat in the hot sun', 'brush your teeth twice a day', 'have a big breakfast'];
    const bad = ['eat a lot of junk food', 'stay up late playing computer games', 'drink a lot of soft drinks', 'sit in front of a screen all day', 'skip breakfast', 'eat too many sweets', 'touch your eyes with dirty hands'];
    const ok = Math.random() < .5, h = pick(ok ? good : bad);
    return { q: `Thói quen này lành mạnh không? &nbsp; ${en('"' + cap(h) + '."')}`, kind: 'choice', choices: [en('Healthy habit'), en('Unhealthy habit')], ans: ok ? 0 : 1,
      hints: ['Nghĩ xem thói quen đó tốt hay có hại cho sức khoẻ (ăn uống, ngủ, vận động, vệ sinh).', `Đáp án: ${ok ? 'Healthy habit – thói quen lành mạnh' : 'Unhealthy habit – thói quen không lành mạnh'}.`] };
  } },
  { id: 'a2b', unit: 2, name: 'Nhận biết câu đơn', gen() {
    const cl = () => { const v = pick(VERBS), [S, p] = pick(SUBJ_EN); return `${S} ${p === '3' ? v[1] : v[0]} ${v[4]}`; };
    const simple = cl() + '.';
    const wrongs = [`${cl()}, and ${low(cl())}.`, `${cl()} because ${low(cl())}.`, `${cl()}, but ${low(cl())}.`, `${cl()}, so ${low(cl())}.`];
    return { q: 'Câu nào là <b>câu đơn</b> (simple sentence)?', ...choice(en(simple), shuf(wrongs).slice(0, 3).map(en)),
      hints: ['Câu đơn chỉ có <b>một</b> mệnh đề: một chủ ngữ và một động từ chính.', 'Câu có hai mệnh đề nối bằng and, but, so, because… không phải câu đơn.', `Đáp án: ${simple}`] };
  } },

  /* ---------- Unit 3. Community service ---------- */
  { id: 'a3a', unit: 3, name: 'Dạng quá khứ của động từ', gen() {
    const v = pick(VERBS), irr = v[2] !== v[0] + 'ed' && v[2] !== v[0] + 'd';
    return { q: `Gõ dạng <b>quá khứ đơn</b> của động từ: &nbsp; ${en('<b>' + v[0] + '</b>')}`, ...txt(v[2]),
      hints: ['Động từ có quy tắc thêm -ed (dance → danced, study → studied, stop → stopped).', irr ? `"${v[0]}" là động từ <b>bất quy tắc</b>, phải học thuộc (cột 2 bảng động từ bất quy tắc).` : `"${v[0]}" là động từ có quy tắc.`, `Đáp án: ${v[0]} → ${v[2]}`] };
  } },
  { id: 'a3b', unit: 3, name: 'Thì quá khứ đơn trong câu', gen() {
    const v = pick(VERBS), [S, p] = pick(SUBJ_EN), time = pick(['yesterday', 'last Sunday', 'last summer', 'two days ago', 'last month']), t = ri(0, 2);
    if (t === 0) return { q: en(`${S} ${blank} (${v[0]}) ${v[4]} ${time}.`), ...choice(v[2], [v[0] === v[2] ? v[3] : v[0], v[1], v[3]]),
      hints: [`"${time}" là dấu hiệu của thì quá khứ đơn.`, 'Câu khẳng định: S + V2/V-ed (giống nhau với mọi chủ ngữ).', `Đáp án: ${v[2]}`] };
    if (t === 1) return { q: en(`${blank} ${low(S) === 'I' ? 'you' : low(S)} ${v[0]} ${v[4]} ${time}?`), ...choice('Did', ['Do', 'Does', p === '3' ? 'Was' : 'Were']),
      hints: ['Câu hỏi quá khứ đơn: Did + S + động từ nguyên mẫu?', 'Đáp án: Did'] };
    return { q: en(`${S} ${blank} ${v[0]} ${v[4]} ${time}.`) + ' <small class="muted">(câu phủ định)</small>', ...choice("didn't", ["don't", "doesn't", p === '3' || p === '1' ? "wasn't" : "weren't"]),
      hints: ['Phủ định quá khứ đơn: S + didn\'t + động từ nguyên mẫu (với mọi chủ ngữ).', "Đáp án: didn't"] };
  } },

  /* ---------- Unit 4. Music and arts ---------- */
  { id: 'a4a', unit: 4, name: 'So sánh: (not) as … as, the same as, different from', gen() {
    const t = ri(0, 2);
    const thing = pick([['My guitar', 'yours'], ['This painting', 'that one'], ['Her taste in music', 'mine'], ['The concert ticket', 'the film ticket'], ['Vietnamese folk music', 'pop music']]);
    if (t === 0) return { q: en(`${thing[0]} is the same ${blank} ${thing[1]}.`), ...choice('as', ['from', 'than', 'like']), hints: ['Cấu trúc: A is the same as B (A giống B).', 'Đáp án: as'] };
    if (t === 1) return { q: en(`${thing[0]} is different ${blank} ${thing[1]}.`), ...choice('from', ['as', 'than', 'with']), hints: ['Cấu trúc: A is different from B (A khác B).', 'Đáp án: from'] };
    const adj = pick([['popular', 'more popular', 'most popular'], ['interesting', 'more interesting', 'most interesting'], ['old', 'older', 'oldest'], ['expensive', 'more expensive', 'most expensive'], ['beautiful', 'more beautiful', 'most beautiful'], ['big', 'bigger', 'biggest']]);
    const neg = Math.random() < .5;
    return { q: en(`${thing[0]} is ${neg ? 'not ' : ''}as ${blank} as ${thing[1]}.`), ...choice(adj[0], [adj[1], adj[2], 'the ' + adj[2]]),
      hints: [`Cấu trúc so sánh bằng: A is ${neg ? 'not ' : ''}as + tính từ <b>nguyên dạng</b> + as B.`, `Đáp án: ${adj[0]}`] };
  } },

  /* ---------- Unit 5. Food and drink ---------- */
  { id: 'a5a', unit: 5, name: 'How much / How many', gen() {
    const count = ['eggs', 'apples', 'bananas', 'carrots', 'tomatoes', 'sandwiches', 'potatoes', 'bottles of water', 'onions'];
    const unc = ['milk', 'water', 'rice', 'bread', 'sugar', 'butter', 'cheese', 'orange juice', 'beef', 'salt', 'flour'];
    const isC = Math.random() < .5, n = pick(isC ? count : unc);
    return { q: en(`${blank} ${n} do we need?`), kind: 'choice', choices: ['How much', 'How many'], ans: isC ? 1 : 0,
      hints: ['How many + danh từ đếm được số nhiều. How much + danh từ không đếm được.', `"${n}" là danh từ ${isC ? 'đếm được (số nhiều)' : 'không đếm được'}.`, `Đáp án: ${isC ? 'How many' : 'How much'}`] };
  } },
  { id: 'a5b', unit: 5, name: 'Some / any', gen() {
    const count = ['eggs', 'apples', 'carrots', 'tomatoes', 'sandwiches', 'onions'], unc = ['milk', 'bread', 'sugar', 'butter', 'cheese', 'juice', 'rice'];
    const T = pick([
      [n => `There isn't ${blank} ${n} in the fridge.`, 'any', unc, 'Câu phủ định → any.'],
      [n => `Are there ${blank} ${n} in the basket?`, 'any', count, 'Câu hỏi → any.'],
      [n => `Is there ${blank} ${n} left?`, 'any', unc, 'Câu hỏi → any.'],
      [n => `We have ${blank} ${n} for breakfast.`, 'some', [...count, ...unc], 'Câu khẳng định → some.'],
      [n => `I'd like ${blank} ${n}, please.`, 'some', [...count, ...unc], 'Lời yêu cầu, câu khẳng định → some.'],
      [n => `Would you like ${blank} ${n}?`, 'some', unc, 'Lời mời (Would you like…?) dùng some dù là câu hỏi.'],
      [n => `There aren't ${blank} ${n} on the table.`, 'any', count, 'Câu phủ định → any.'],
    ]);
    const n = pick(T[2]);
    return { q: en(T[0](n)), kind: 'choice', choices: ['some', 'any'], ans: T[1] === 'some' ? 0 : 1,
      hints: ['some: câu khẳng định, lời mời, lời yêu cầu. any: câu phủ định và câu hỏi.', T[3], `Đáp án: ${T[1]}`] };
  } },

  /* ---------- Unit 6. A visit to a school ---------- */
  { id: 'a6a', unit: 6, name: 'Giới từ chỉ thời gian: in / on / at', gen() {
    const T = pick([
      ['at', ['7 o\'clock', '6.30 a.m.', 'noon', 'night', 'lunchtime'], 'at + giờ, thời điểm (at 7 o\'clock, at noon, at night).'],
      ['on', ['Monday', 'Sunday morning', '2nd September', 'my birthday', 'Friday afternoon'], 'on + thứ, ngày (on Monday, on 2nd September, on my birthday).'],
      ['in', ['May', '2010', 'the morning', 'summer', 'the afternoon', 'the 21st century'], 'in + tháng, năm, mùa, buổi (in May, in 2010, in summer, in the morning).'],
    ]);
    const x = pick(T[1]);
    const s2 = /^\d{4}$/.test(x) ? `Our school was founded ${blank} ${x}.` : pick([`We have a school trip ${blank} ${x}.`, `The art club meets ${blank} ${x}.`, `Our class has a music lesson ${blank} ${x}.`]);
    return { q: en(s2), kind: 'choice', choices: ['in', 'on', 'at'], ans: ['in', 'on', 'at'].indexOf(T[0]), hints: [T[2], `Đáp án: ${T[0]} ${x}`] };
  } },
  { id: 'a6b', unit: 6, name: 'Giới từ chỉ nơi chốn: in / on / at', gen() {
    const T = pick([
      ['in', 'The students are reading books {} the library.', 'in + không gian có bao quanh (in the library, in the classroom, in Ha Noi).'],
      ['in', 'My school is {} Ha Noi.', 'in + thành phố, đất nước.'],
      ['in', 'There are thirty students {} my class.', 'in + lớp học, nhóm.'],
      ['on', 'The computer room is {} the second floor.', 'on + tầng (on the second floor).'],
      ['on', 'There is a big map {} the wall.', 'on + bề mặt (on the wall, on the table).'],
      ['on', 'The school bag is {} the desk.', 'on + bề mặt.'],
      ['at', 'Let\'s meet {} the school gate.', 'at + một điểm cụ thể (at the school gate, at the bus stop).'],
      ['at', 'She is {} school now.', 'at school, at home, at work là các cụm cố định.'],
      ['at', 'We waited for him {} the bus stop.', 'at + một điểm cụ thể.'],
    ]);
    return { q: en(T[1].replace('{}', blank)), kind: 'choice', choices: ['in', 'on', 'at'], ans: ['in', 'on', 'at'].indexOf(T[0]), hints: [T[2], `Đáp án: ${T[0]}`] };
  } },

  /* ---------- Unit 7. Traffic ---------- */
  { id: 'a7a', unit: 7, name: 'Hỏi và nói về khoảng cách (It … / How far)', gen() {
    const n = pick(['500 metres', '2 kilometres', '5 kilometres', '15 kilometres', '1 kilometre']), place = pick(['school', 'the market', 'the cinema', 'the bus station', 'the park']);
    if (Math.random() < .5) return { q: en(`${blank} is about ${n} from my house to ${place}.`), ...choice('It', ['This', 'There', 'That']), hints: ['Nói khoảng cách dùng It làm chủ ngữ: It is (about) + khoảng cách + from A to B.', 'Đáp án: It'] };
    return { q: en(`How ${blank} is it from your house to ${place}? – It's about ${n}.`), ...choice('far', ['long', 'much', 'many']), hints: ['Hỏi khoảng cách: How far is it from A to B?', 'Đáp án: far'] };
  } },
  { id: 'a7b', unit: 7, name: 'Should / shouldn\'t – luật giao thông', gen() {
    const good = ['wear a helmet when you ride a motorbike', 'obey the traffic rules', 'stop at a red light', 'look left and right before you cross the road', 'use the zebra crossing', 'cycle in the bike lane', 'fasten your seatbelt in a car'];
    const bad = ['ride your bike on the pavement', 'cross the road when the light is red', 'play football on the street', 'ride three people on one bike', 'use your phone while you are cycling', 'run across the road'];
    const ok = Math.random() < .5, r = pick(ok ? good : bad);
    return { q: en(`You ${blank} ${r}.`), kind: 'choice', choices: ['should', "shouldn't"], ans: ok ? 0 : 1,
      hints: ['should = nên (việc đúng, an toàn); shouldn\'t = không nên (việc nguy hiểm, sai luật).', `Hành động này ${ok ? 'an toàn, đúng luật' : 'nguy hiểm hoặc sai luật'}.`, `Đáp án: ${ok ? 'should' : "shouldn't"}`] };
  } },

  /* ---------- Unit 8. Films ---------- */
  { id: 'a8a', unit: 8, name: 'Although / however', gen() {
    const P = pick([['the film was long', 'we enjoyed it'], ['it was raining', 'they went to the cinema'], ['the tickets were expensive', 'many people bought them'], ['the story was simple', 'it was very moving'], ['he was tired', 'he watched the whole film'], ['the actors were not famous', 'the film was a big success'], ['the film got bad reviews', 'I liked it a lot']]);
    if (Math.random() < .5) return { q: en(`${blank} ${P[0]}, ${P[1]}.`), ...choice('Although', ['However', 'Because', 'So']),
      hints: ['Hai vế trái ngược nhau. Although đứng đầu mệnh đề, nối hai vế trong <b>một câu</b>: Although + mệnh đề 1, mệnh đề 2.', 'However đứng đầu câu thứ hai và có dấu phẩy sau nó.', 'Đáp án: Although'] };
    return { q: en(`${cap(P[0])}. ${blank}, ${P[1]}.`), ...choice('However', ['Although', 'Because', 'So']),
      hints: ['Hai câu riêng biệt (có dấu chấm ở giữa), câu sau trái ngược câu trước.', 'Dùng However + dấu phẩy ở đầu câu thứ hai.', 'Đáp án: However'] };
  } },
  { id: 'a8b', unit: 8, name: 'Tính từ đuôi -ed và -ing', gen() {
    const r = pick(['bor', 'frighten', 'interest', 'excit', 'surpris', 'amus', 'confus', 'disappoint', 'shock']);
    const ing = r + 'ing', ed = r + 'ed';
    const film = Math.random() < .5;
    const q = film ? pick([`The film was really ${blank}.`, `It was a ${blank} story.`, `The ending of the film was ${blank}.`]) : pick([`I felt ${blank} after the film.`, `We were very ${blank} at the end of the film.`, `The children were ${blank}.`]);
    return { q: en(q), kind: 'choice', choices: [ing, ed], ans: film ? 0 : 1,
      hints: ['-ing: mô tả sự vật, sự việc gây ra cảm xúc (the film is boring).', '-ed: mô tả cảm xúc của người (I feel bored).', `Đáp án: ${film ? ing : ed}`] };
  } },

  /* ---------- Unit 9. Festivals around the world ---------- */
  { id: 'a9a', unit: 9, name: 'Từ để hỏi (Wh-questions)', gen() {
    const T = pick([
      ['When', 'do people celebrate Tet?', 'In late January or February.', 'hỏi thời gian'],
      ['Where', 'is the carnival held?', 'In Brazil.', 'hỏi nơi chốn'],
      ['Why', 'do people decorate their houses?', 'Because they want to welcome the new year.', 'hỏi lí do (trả lời bằng Because…)'],
      ['Who', 'do you go to the festival with?', 'With my family.', 'hỏi người'],
      ['What', 'do people eat at the Mid-Autumn Festival?', 'Mooncakes.', 'hỏi sự vật, sự việc'],
      ['How', 'do people celebrate Christmas?', 'They give presents and decorate trees.', 'hỏi cách thức'],
      ['How often', 'does the festival take place?', 'Every year.', 'hỏi mức độ thường xuyên'],
      ['How long', 'does the festival last?', 'Three days.', 'hỏi khoảng thời gian kéo dài'],
    ]);
    const all = ['When', 'Where', 'Why', 'Who', 'What', 'How', 'How often', 'How long'];
    return { q: en(`${blank} ${T[1]}<br>– ${T[2]}`), ...choice(T[0], shuf(all.filter(x => x !== T[0])).slice(0, 3)),
      hints: ['Nhìn câu trả lời để biết câu hỏi muốn hỏi gì.', `Câu trả lời "${T[2]}" → ${T[3]}.`, `Đáp án: ${T[0]}`] };
  } },
  { id: 'a9b', unit: 9, name: 'Câu hỏi Yes/No', gen() {
    const [S, p] = pick(SUBJ_EN.filter(s => s[0] !== 'I')), s = low(S), t = ri(0, 3);
    const opts = ['Do', 'Does', 'Did', 'Is', 'Are'];
    let good, q, why;
    if (t === 0) { good = p === '3' ? 'Does' : 'Do'; q = `${blank} ${s} like festivals?`; why = 'Hiện tại đơn: Do/Does + S + V nguyên mẫu? (Does với ngôi 3 số ít).'; }
    else if (t === 1) { good = 'Did'; q = `${blank} ${s} go to the flower festival last year?`; why = '"last year" → quá khứ đơn: Did + S + V nguyên mẫu?'; }
    else if (t === 2) { good = p === '3' ? 'Is' : 'Are'; q = `${blank} ${s} watching the fireworks now?`; why = 'Có V-ing và "now" → hiện tại tiếp diễn: Am/Is/Are + S + V-ing?'; }
    else { good = p === '3' ? 'Is' : 'Are'; q = `${blank} ${s} excited about the festival?`; why = 'Sau chủ ngữ là tính từ (excited) → dùng động từ to be: Is/Are + S + tính từ?'; }
    return { q: en(q), ...choice(good, shuf(opts.filter(o => o !== good)).slice(0, 3)), hints: [why, `Đáp án: ${good}`] };
  } },

  /* ---------- Unit 10. Energy sources ---------- */
  { id: 'a10a', unit: 10, name: 'Thì hiện tại tiếp diễn', gen() {
    const v = pick(VERBS.filter(x => !['have', 'see'].includes(x[0]))), [S, p] = pick(SUBJ_EN), mk = pick(['now', 'at the moment', 'right now']);
    const look = Math.random() < .4;
    const be = beOf(p);
    return { q: en(`${look ? 'Look! ' : ''}${S} ${blank} (${v[0]}) ${v[4]}${look ? '' : ' ' + mk}.`) + '<br><small class="muted">Gõ cả động từ to be và động từ chính.</small>', ...txt([`${be} ${v[3]}`]),
      hints: [`${look ? '"Look!"' : '"' + mk + '"'} → việc đang xảy ra: hiện tại tiếp diễn = am / is / are + V-ing.`, `Chủ ngữ "${S}" đi với "${be}". "${v[0]}" thêm -ing: ${ingRule(v)}.`, `Đáp án: ${be} ${v[3]}`] };
  } },
  { id: 'a10b', unit: 10, name: 'Năng lượng tái tạo và không tái tạo', gen() {
    const ren = ['solar energy', 'wind energy', 'hydro energy (water power)', 'energy from the sun', 'wave energy'], non = ['coal', 'oil', 'natural gas', 'nuclear energy', 'petrol'];
    const ok = Math.random() < .5, x = pick(ok ? ren : non);
    return { q: `${en('<b>' + cap(x) + '</b>')} là nguồn năng lượng loại nào?`, kind: 'choice', choices: [en('Renewable (tái tạo được)'), en('Non-renewable (không tái tạo được)')], ans: ok ? 0 : 1,
      hints: ['Renewable: có sẵn trong tự nhiên, không cạn kiệt (mặt trời, gió, nước).', 'Non-renewable: sẽ cạn kiệt (than, dầu mỏ, khí đốt, năng lượng hạt nhân).', `Đáp án: ${ok ? 'Renewable' : 'Non-renewable'}`] };
  } },

  /* ---------- Unit 11. Travelling in the future ---------- */
  { id: 'a11a', unit: 11, name: 'Thì tương lai đơn (will)', gen() {
    const T = pick([['travel', 'by flying car'], ['use', 'solar-powered buses'], ['go', 'to school by driverless car'], ['ride', 'electric bikes'], ['take', 'a hyperloop to other cities'], ['fly', 'to the Moon on holiday']]);
    const [S] = pick(SUBJ_EN), time = pick(['In 2050', 'In the future', 'In 30 years', 'One day']);
    if (Math.random() < .5) return { q: en(`${time}, ${low(S)} ${blank} (${T[0]}) ${T[1]}.`) + '<br><small class="muted">Gõ dạng đúng của động từ.</small>', ...txt([`will ${T[0]}`, `'ll ${T[0]}`]),
      hints: [`"${time}" → nói về tương lai: will + động từ nguyên mẫu (với mọi chủ ngữ).`, `Đáp án: will ${T[0]}`] };
    return { q: en(`${time}, ${low(S)} ${blank} ${T[1]}.`) + ` <small class="muted">(${T[0]})</small>`, ...choice(`will ${T[0]}`, [`will ${T[0] === 'go' ? 'goes' : T[0] + 's'}`, ({ travel: 'travelled', use: 'used', go: 'went', ride: 'rode', take: 'took', fly: 'flew' })[T[0]], `will to ${T[0]}`]),
      hints: ['Tương lai đơn: S + will + động từ nguyên mẫu (không thêm -s, không có "to").', `Đáp án: will ${T[0]}`] };
  } },
  { id: 'a11b', unit: 11, name: 'Đại từ sở hữu (mine, yours…)', gen() {
    const P = pick([['my', 'mine'], ['your', 'yours'], ['his', 'his'], ['her', 'hers'], ['our', 'ours'], ['their', 'theirs']]);
    const thing = pick([['bike', 'It\'s'], ['car', 'It\'s'], ['tickets', 'They\'re'], ['bags', 'They\'re'], ['helmet', 'It\'s'], ['scooter', 'It\'s']]);
    const pl = thing[1] === 'They\'re';
    return { q: en(`${pl ? 'These are' : 'This is'} ${P[0]} ${thing[0]}. ${thing[1]} ${blank}.`) + '<br><small class="muted">Gõ đại từ sở hữu.</small>', ...txt(P[1]),
      hints: ['Đại từ sở hữu thay cho "tính từ sở hữu + danh từ": my bike → mine.', 'my → mine, your → yours, his → his, her → hers, our → ours, their → theirs.', `Đáp án: ${P[1]}`] };
  } },

  /* ---------- Unit 12. English-speaking countries ---------- */
  { id: 'a12a', unit: 12, name: 'Mạo từ a / an / the', gen() {
    const T = pick([
      ['a', 'London is {} big city.', 'Danh từ đếm được số ít, nhắc tới lần đầu, bắt đầu bằng phụ âm → a.'],
      ['a', 'He studies at {} university in Canada.', '"university" đọc bắt đầu bằng âm /j/ (phụ âm) → a.'],
      ['a', 'She wears {} uniform to school.', '"uniform" đọc bắt đầu bằng âm /j/ → a.'],
      ['an', 'Australia is {} island country.', '"island" bắt đầu bằng nguyên âm → an.'],
      ['an', 'We waited for {} hour.', '"hour" có h câm, đọc bắt đầu bằng nguyên âm → an.'],
      ['an', 'Ms Smith is {} English teacher.', '"English" bắt đầu bằng nguyên âm → an.'],
      ['an', 'It was {} interesting trip to Scotland.', '"interesting" bắt đầu bằng nguyên âm → an.'],
      ['the', 'Canberra is {} capital of Australia.', 'Vật duy nhất, đã xác định (the capital of …) → the.'],
      ['the', '{} Thames is a famous river in London.', 'Tên sông dùng the.'],
      ['the', 'Many tourists visit {} USA every year.', 'Tên nước có từ States / Kingdom (the USA, the UK) dùng the.'],
      ['the', 'Sydney is on {} east coast of Australia.', 'Hướng, vị trí đã xác định (the east coast) dùng the.'],
      ['the', 'I saw a koala. {} koala was sleeping in a tree.', 'Nhắc lại vật đã nói tới trước đó → the.'],
    ]);
    return { q: en(T[1].replace('{}', blank)), kind: 'choice', choices: ['a', 'an', 'the'], ans: ['a', 'an', 'the'].indexOf(T[0]),
      hints: ['a/an: danh từ đếm được số ít, chưa xác định (an trước âm nguyên âm). the: đã xác định hoặc duy nhất.', T[2], `Đáp án: ${T[0]}`] };
  } },
  { id: 'a12b', unit: 12, name: 'Các nước nói tiếng Anh', gen() {
    const C = [['the United Kingdom', 'London'], ['the USA', 'Washington, D.C.'], ['Canada', 'Ottawa'], ['Australia', 'Canberra'], ['New Zealand', 'Wellington'], ['Ireland', 'Dublin']];
    const c = pick(C), traps = { Australia: 'Sydney', Canada: 'Toronto', 'the USA': 'New York', 'New Zealand': 'Auckland' };
    const wrongs = shuf(C.filter(x => x !== c).map(x => x[1])).slice(0, traps[c[0]] ? 2 : 3);
    if (traps[c[0]]) wrongs.push(traps[c[0]]);
    return { q: en(`What is the capital of ${c[0]}?`), ...choice(c[1], wrongs),
      hints: ['Cẩn thận: thành phố lớn nhất chưa chắc là thủ đô (Sydney không phải thủ đô của Úc).', `Thủ đô của ${c[0]} là ${c[1]}.`] };
  } },
];
SKILLS_EN.forEach(s => { s.subj = 'anh'; SKILLS.push(s); SKILL[s.id] = s; });
SKILLS.forEach(s => { s.subj = s.subj || 'toan'; s.where = s.bai ? 'Bài ' + s.bai : 'Unit ' + s.unit; });
const SKILL_SUBJ = ['toan', 'anh'];

/* chuẩn hoá câu trả lời gõ chữ */
const normEN = s => String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim().replace(/\s*[.!?,]+$/, '').trim();

/* kỹ năng gắn với một mục lục, theo môn */
const _skillsForTitleToan = skillsForTitle;
skillsForTitle = function (title, unitLessonTitles = [], subj = 'toan') {
  if (subj === 'anh') {
    const t = normalize(title);
    let m = t.match(/^unit (\d+)\b/);
    if (m) return SKILLS.filter(s => s.subj === 'anh' && s.unit === +m[1]);
    m = t.match(/^(?:review|test yourself) (\d+)\b/);
    if (m) { const r = +m[1]; return SKILLS.filter(s => s.subj === 'anh' && s.unit > (r - 1) * 3 && s.unit <= r * 3); }
    return [];
  }
  return _skillsForTitleToan(title, unitLessonTitles).filter(s => s.subj === 'toan');
};
