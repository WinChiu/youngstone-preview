const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
for(const slot of ['#meet','aside']) $(slot).append($('.book').cloneNode(true))
$('#toggle').onclick = () => {
  const open = $('header').classList.toggle('open')
  $('#toggle').setAttribute('aria-expanded', open)
  $('#toggle').textContent = open ? '×' : '☰'
}
$('header').onclick = e => {
  if(e.target.closest('a') && $('header').classList.contains('open')) $('#toggle').click()
}

const levels = [
  ['MEDIUM RARE','中心鮮紅，肉質柔嫩多汁。'],
  ['MEDIUM','切面粉嫩，焦香和肉汁剛剛好。'],
  ['MEDIUM WELL','中心留一抹淡粉色，咬起來更有彈性。'],
  ['WELL DONE','熟透到中心，每一口都紮實。']
]
const range = $('.slider input')
function cook(i){
  range.value = i
  const name = all('.ticks button')[i].textContent
  range.setAttribute('aria-valuetext',name)
  $('.meat').style.backgroundPosition = (i%2*100)+'% '+(i>1?100:0)+'%'
  $('.slider h3').textContent = name+'  '+levels[i][0]
  $('.slider p').textContent = levels[i][1]
  all('.ticks button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
}
range.oninput = () => cook(+range.value)
all('.ticks button').forEach((el,i)=>el.onclick=()=>cook(i))
cook(1)

const plates = [
  ['penne',21,36],['risotto',79,58],['chips',14,84],['salad',86,10],
  ['soup',36,94],['bread',64,92],['balls',7,6],['stew',95,86]
].map(([file,x,y])=>{
  const img = new Image()
  img.src='media/'+file+'.webp'
  img.alt=''
  img.style.cssText='--x:'+x+'%;--y:'+y+'%'
  $('.table').append(img)
  return img
})
const clamp = v=>Math.max(0,Math.min(1,v))
function scrollScene(){
  $('header').classList.toggle('dark',scrollY>45)
  const progress = el => clamp(-el.getBoundingClientRect().top / Math.max(1,el.offsetHeight-el.firstElementChild.offsetHeight))
  $('.meat').style.transform='scale('+(reduced?1:1.13-.13*progress($('#stone')))+')'
  const t = reduced?1:progress($('#buffet'))
  $('#buffet h2').textContent=['一份牛排。','再來點義大利麵。','或是燉飯？','還想吃？'][t<.12?0:t<.32?1:t<.56?2:3]
  plates.forEach((img,i)=>{
    const d = 1-clamp((t-[.08,.29,.45,.51,.56,.61,.66,.72][i])/.22)
    img.style.transform='translateX('+(i%2?1:-1)*d*d*105+'vw) rotate('+(i%2?1:-1)*(d*80+9)+'deg)'
  })
}
addEventListener('scroll',scrollScene,{passive:true})
addEventListener('resize',scrollScene)
scrollScene()

const cuts = [
  ['DENVER\nSTEAK','美國 PR 頂級丹佛牛排','肩胛肉裡細密的油花，讓每一口都柔嫩又帶點嚼勁。','denver'],
  ['SURF\n& TURF','大滿足海陸組合','菲力、嫩肩、松阪豬和香料雞腿排，配上干貝和海大蝦，兩個人一起烤。','hero-plate-d'],
  ['BEEF\nTONGUE','職人厚切牛舌','加點一份厚切牛舌，表面煎得焦香，咬下去還有彈脆口感。','feat-tongue-d']
]
let current=0
function showCut(i){
  current=(i+cuts.length)%cuts.length
  $('#cuts').dataset.index=current
  const [title,name,desc,file]=cuts[current]
  $('article b').textContent=title
  $('article h3').textContent=name
  $('article p').textContent=desc
  $('article img').src='media/'+file+'.webp'
  $('.arrows span').textContent='0'+(current+1)+'　／　03'
  if(!reduced) all('article b,article img,article h3,article p').forEach((el,j)=>el.animate([
    {opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}
  ],{duration:420,delay:j*65,easing:'ease-out',fill:'backwards'}))
}
all('.arrows button').forEach((btn,i)=>btn.onclick=()=>showCut(current+(i?1:-1)))
showCut(0)

const menu = {
  岩燒牛排:[
    ['美國 PR 梅花沙朗心牛排','US PR Blade Shoulder Cut','6oz $459','14oz $799'],
    ['美國 PR 頂級丹佛牛排','US PR Denver Steak','6oz $599','8oz $729'],
    ['美國嫩肩牛排','US Chuck Blade','6oz $539','8oz $639'],
    ['紐西蘭超厚菲力牛排','NZ Tenderloin','6oz $699','8oz $829'],
    ['美國 PR 頂級霜降牛排','US PR Chuck Short Ribs','6oz $669','8oz $799'],
    ['紐西蘭 PS 頂級沙朗牛排','NZ PS Sirloin','9oz $768'],
    ['美國 CAB 安格斯肋眼牛排','US CAB Angus Rib Eye','12oz $1090']
  ],
  海陸組合:[
    ['極致牛海陸組合','雙人套餐・嫩肩、霜降、菲力、丹佛共 14oz，另附干貝與海大蝦各 2 入','$1699'],
    ['大滿足海陸組合','雙人套餐・嫩肩、菲力、松阪豬、雞腿排共 14oz，另附干貝與海大蝦各 2 入','$1488']
  ],
  半半岩燒:[
    ['美國 PR 梅花沙朗心＋義式香料雞腿排','US PR Blade Shoulder Cut & Spiced Chicken Thigh','7oz $429'],
    ['美國 PR 頂級丹佛牛排＋紐西蘭超厚菲力','US PR Denver Steak & NZ Tenderloin','7oz $688']
  ],
  非牛岩燒:[
    ['西班牙松阪豬','ES Pork Cheek','6oz $529'],
    ['大西洋鮭魚排','Atlantic Salmon Fillet','6oz $539'],
    ['義式香料雞腿排','Spiced Chicken Thigh','8oz $368']
  ],
  兒童餐:[['自助吧＋牛或雞','限 130cm 以下兒童，請與成人共用岩板','2.5oz $250']],
  單點加購:[
    ['職人厚切牛舌','Thick-Cut Beef Tongue','$199'],
    ['海鮮三重奏','海大蝦、干貝、小卷各 1 入','$229'],
    ['野生海大蝦','Wild Giant Prawn','1 隻 $109'],
    ['日本生食級干貝','Japanese Scallop','2 顆 $118'],
    ['鮮凍小卷','Wild Squid','1–2 隻 $79'],
    ['蔬活甜櫛瓜','Zucchini','$39'],
    ['法式起司巧克力蛋糕','French Cheese Chocolate Cake','$89']
  ],
  酒類:[
    ['海尼根啤酒','Heineken Beer','330ml $100'],
    ['台灣啤酒','Taiwan Gold Beer','330ml $100'],
    ['法國米林其酒莊波爾多紅酒','Michel Lynch Bordeaux Red','375ml $499'],
    ['智利鑑賞家酒莊 拓克諾梅洛紅酒','Cono Sur Tocornal Merlot','750ml $750','100ml $150','2 杯 $250'],
    ['法國尤金胡立耶波爾多紅酒','Eugène Reulier Château de Micouleau','750ml $890']
  ]
}
let category='全部'
const search=$('#menu input')
const normalize=s=>s.toLowerCase().replace(/\s/g,'')
function render(){
  const list=$('.list')
  list.replaceChildren()
  all('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category))
  for(const [key,items] of Object.entries(menu)){
    if(category!=='全部' && key!==category) continue
    for(const [name,info,...price] of items){
      if(!normalize(key+name+info+price.join('')).includes(normalize(search.value))) continue
      const row=document.createElement('div')
      row.className='row'
      row.innerHTML='<span>'+name+'<small>'+info+'</small></span><span>'+price.join('\n')+'</span>'
      list.append(row)
    }
  }
  if(!list.children.length) list.textContent='找不到餐點，試試其他關鍵字或分類。'
}
for(const key of ['全部',...Object.keys(menu)]){
  const btn=document.createElement('button')
  btn.textContent=key
  btn.onclick=()=>{category=key;render()}
  $('.filters').append(btn)
}
search.oninput=render
render()

let audio
async function sound(){
  if(!audio){
    audio=new AudioContext()
    const source=audio.createBufferSource()
    const buf=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate)
    const data=buf.getChannelData(0)
    let pop=0
    for(let i=0;i<data.length;i++){
      pop=Math.random()<.001?Math.random()*.32:pop*.981
      data[i]=(Math.random()-.5)*(.055+pop)
    }
    source.buffer=buf
    source.loop=true
    const filter=audio.createBiquadFilter()
    filter.type='bandpass'
    filter.frequency.value=4000
    source.connect(filter).connect(audio.destination)
    source.start()
    await audio.resume()
  }else if(audio.state==='running') await audio.suspend()
  else await audio.resume()
  const on=audio.state==='running'
  all('.sound').forEach(b=>{
    b.textContent=on?'SOUND ON':'SOUND OFF'
    b.setAttribute('aria-pressed',on)
  })
}
all('.sound').forEach(b=>b.onclick=sound)

// Slowly drifting ribbons of steam above the hot stone.
if(!reduced){
  const canvas=$('canvas'), ctx=canvas.getContext('2d')
  canvas.width=620
  canvas.height=380
  ctx.filter='blur(12px)'
  let lastFrame=0
  function steam(ms){
    if(ms-lastFrame<42) return requestAnimationFrame(steam)
    lastFrame=ms
    if(scrollY<innerHeight){
      ctx.clearRect(0,0,620,380)
      const t=ms/1250
      for(let j=0;j<20;j++){
        ctx.beginPath()
        for(let y=0;y<180;y+=4){
          const x=255+j*15+Math.sin(y/32+t+j)*25+Math.cos(y/58+t)*36
          ctx.lineTo(x,180-y)
        }
        ctx.lineWidth=7+j%6
        ctx.strokeStyle='rgba(255,244,232,'+(.037+.025*Math.sin(t+j))+')'
        ctx.stroke()
      }
    }
    requestAnimationFrame(steam)
  }
  requestAnimationFrame(steam)
}
