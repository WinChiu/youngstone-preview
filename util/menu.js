const menu = [
  {
    title: '岩燒主餐', accent: '主餐',
    notes: [
      ['黑胡椒醬／蘑菇醬／紅酒松露醬 三選一', 'Sauce: Black Pepper/Mushroom/Wine Truffle (Choose One)'],
      ['加點岩燒主餐肉品：原價格減 $200', 'Additional order of main course, discount $200 from original price']
    ],
    dishes: [
      ['美國PR梅花沙朗心牛排', 'US PR Blade Shoulder Cut', ['6oz $459', '14oz $799'], '肉、筋、油花相間，爽吃三種口感', [1, 3, '5–7']],
      ['美國PR頂級丹佛牛排', 'US PR Denver Steak', ['6oz $599', '8oz $729'], '口感軟 Q，油香足', [3, 3, '5–7']],
      ['美國嫩肩牛排', 'US Chuck Blade', ['6oz $539', '8oz $639'], '風味濃郁，軟嫩略帶油脂', [2, 2, '3–5']],
      ['紐西蘭超厚菲力牛排', 'NZ Tenderloin', ['6oz $699', '8oz $829'], '幾乎無油脂，最嫩部位', [3, 0.5, '3–5']],
      ['美國PR頂級霜降牛排', 'US PR Chuck Short Ribs', ['6oz $669', '8oz $799'], '具奶油風味，軟嫩爽口', [3, 3, '5–7']],
      ['紐西蘭PS頂級沙朗牛排', 'NZ PS Sirloin', ['9oz $768'], '頂級草飼風味，油花均勻', [3, 3, '5–7']],
      ['美國CAB安格斯肋眼牛排', 'US CAB Angus Rib Eye', ['12oz $1090'], '風味濃郁，筋肉相伴', [3, 3, '5–7']]
    ]
  },
  {
    title: '雙人套餐', accent: '雙人',
    dishes: [
      ['極致牛海陸組合', '4 Kinds of beef, Prawn, Scallop', ['$1699'], '美國嫩肩牛排、美國PR頂級霜降牛排、紐西蘭超厚菲力、美國PR頂級丹佛牛排、日本生食級干貝 × 2、野生海大蝦 × 2'],
      ['大滿足海陸組合', '2 Kinds of Beef, Pork, Chicken, Prawn, Scallop', ['$1488'], '美國嫩肩牛排、紐西蘭超厚菲力、西班牙松阪豬、義式香料雞腿排、日本生食級干貝 × 2、野生海大蝦 × 2']
    ],
    notes: [['每套肉品共 14oz（不含海鮮）']]
  },
  {
    title: '半半岩燒', accent: '半半',
    dishes: [
      ['美國PR梅花沙朗心＋義式香料雞腿排', 'US PR Blade Shoulder Cut + Tender Chicken Thigh', ['7oz $429']],
      ['美國PR頂級丹佛牛排＋紐西蘭超厚菲力', 'US PR Denver Steak + NZ Tenderloin', ['7oz $688']]
    ]
  },
  {
    title: '非牛岩燒', accent: '非牛',
    dishes: [
      ['西班牙松阪豬', 'ES Pork Cheek', ['6oz $529'], '建議全熟'],
      ['大西洋鮭魚排', 'Atlantic Salmon Filet', ['6oz $539'], '建議全熟'],
      ['義式香料雞腿排', 'Tender Chicken Thigh', ['8oz $368'], '建議全熟']
    ]
  },
  {
    title: '兒童餐', accent: '兒童',
    dishes: [
      ['自助吧＋牛、雞（二選一）', 'Beef or Chicken (Choose One) / 2.5oz', ['2.5oz $250']]
    ],
    notes: [['限 130cm 以下兒童點選，因安全考量，請與成人共用岩板烹調。', 'Under 130cm children only, for safety concern, use the hot stone with adult.']]
  },
  {
    title: '推薦加點', accent: '加點',
    dishes: [
      ['職人厚切牛舌', 'Thick-Cut Beef Tongue', ['份 $199']],
      ['海鮮三重奏', 'Prawn × 1 + Scallop × 1 + Squid × 1', ['份 $229']],
      ['野生海大蝦', 'Wild Giant Prawn / 1p', ['隻 $109']],
      ['日本生食級干貝', 'Japanese Scallop / 2p', ['2 顆 $118']],
      ['鮮凍小卷', 'Wild Squid / 1p-2p', ['1–2 隻／份 $79']],
      ['蔬活甜櫛瓜', 'Zucchini', ['份 $39']]
    ]
  },
  {
    title: '甜點', accent: '甜',
    dishes: [['法式起司巧克力蛋糕', 'French Cheese Chocolate Cake', ['份 $89']]]
  },
  {
    title: '酒類', accent: '酒',
    dishes: [
      ['海尼根啤酒', 'Heineken Beer 330ml', ['瓶 $100']],
      ['台灣金牌啤酒', 'Taiwan Gold Beer 330ml', ['瓶 $100']],
      ['法國米林其酒莊波爾多紅酒', 'France Michel Lynch Bordeaux Red', ['瓶 $499'], '375ml（厚實果香、微甜）'],
      ['智利鑑賞家酒莊拓克諾梅洛紅酒', 'Chile Cono Sur Tocornal Merlot', ['瓶 $750'], '750ml（微甜、清爽）'],
      ['法國尤金胡立耶波爾多紅酒', 'France Eugène Reullier Château de Micouleau', ['瓶 $890'], '750ml（厚實果香、柔軟）'],
      ['智利鑑賞家酒莊 拓克諾梅洛紅酒', 'Chile Cono Sur Tocornal Merlot', ['1 杯 $150', '2 杯 $250'], '100ml（微甜、清爽）']
    ],
    notes: [['自帶酒類酌收清潔費 $100／人']]
  }
];

const groups = document.querySelector('.ys-menu-groups');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function rating(label, value) {
  const stars = element('b', '', 'y');
  for (let i = 0; i < 3; i++) {
    if (i + 1 <= value) stars.append('★');
    else if (i < value) stars.append(element('span', '☆', 'ys-half-star'));
    else stars.append('☆');
  }
  stars.setAttribute('role', 'img');
  stars.setAttribute('aria-label', value + ' 星');
  const field = element('span', label + ' ');
  field.append(stars);
  return field;
}

function dishRow([name, description, prices, note, steak]) {
  const row = element('li', '', 'ys-dish');
  const title = element('h4', name);
  title.append(element('small', description));
  const price = element('div', '', 'ys-menu-price');
  for (const option of prices) {
    const [portion, amount] = option.split('$');
    const line = element('span', '$' + amount);
    if (portion) line.append(element('small', ' / ' + portion.trim()));
    price.append(line);
  }
  row.append(title, price);
  if (note) row.append(element('small', note, 'ys-dish-note'));
  if (steak) {
    const [tenderness, marbling, doneness] = steak;
    const guide = element('small', '', 'ys-steak-guide');
    guide.append(rating('嫩度', tenderness), rating('油花', marbling), element('span', '推薦 ' + doneness + ' 分熟'));
    row.append(guide);
  }
  return row;
}

for (const {title, accent, dishes, notes = []} of menu) {
  const section = element('section');
  const heading = element('h3');
  const label = element('span');
  const [before, after] = title.split(accent);
  label.append(before, element('b', accent, 'y'), after);
  heading.append(label);
  const items = element('ul', '', 'ys-results');
  items.append(...dishes.map(dishRow));
  section.append(heading, items);
  if (notes.length) {
    const block = element('div', '', 'ys-menu-notes');
    for (const [zh, en] of notes) {
      const note = element('p', zh);
      if (en) {
        const translation = element('span', en);
        translation.lang = 'en';
        note.append(translation);
      }
      block.append(note);
    }
    section.append(block);
  }
  groups.append(section);
}
