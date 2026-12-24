const one = s => document.querySelector(s)
const all = s => Array.from(document.querySelectorAll(s))
const groups = all('.heuristic')
const visible = () => groups.filter(g=>!g.hidden)
const expand = one('#expand')
function sync(){
  expand.textContent = visible().every(g=>g.open) ? 'Collapse all' : 'Expand all'
}
groups.forEach(g=>g.addEventListener('toggle',sync))
expand.onclick = () => {
  const open = !visible().every(g=>g.open)
  visible().forEach(g=>g.open=open)
  sync()
}
function filter(value){
  all('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===value))
  groups.forEach(g=>{
    let count=0
    for(const item of g.querySelectorAll('.issue')){
      item.hidden=value!=='all' && item.dataset.sev!==value
      if(!item.hidden && item.dataset.sev!=='NT') count++
    }
    g.querySelector('.count').textContent=count+' issue'+(count===1?'':'s')
    g.hidden=!count
    g.open=!!count && value!=='all'
  })
  sync()
}
all('.filters button').forEach(b=>b.onclick=()=>filter(b.dataset.value))
function jump(){
  const target=document.getElementById(location.hash.slice(1))
  if(!target?.matches('.issue'))return
  if(target.hidden)filter('all')
  target.closest('details').open=true
  requestAnimationFrame(()=>target.scrollIntoView({block:'center'}))
}
window.addEventListener('hashchange',jump)
jump()
const links=all('nav a')
function active(){
  const above=links.filter(l=>one(l.hash).getBoundingClientRect().top<=one('header').offsetHeight+60)
  const match=scrollY+innerHeight>=document.documentElement.scrollHeight-3 ? links.at(-1):above.at(-1)||links[0]
  links.forEach(l=>l===match ? l.setAttribute('aria-current','location') : l.removeAttribute('aria-current'))
}
addEventListener('scroll',active,{passive:true})
addEventListener('resize',active)
active()
one('.share').onclick=async()=>{
  const url=location.href.split('#')[0]
  try{
    await navigator.clipboard.writeText(url)
    one('.share span').textContent='Copied!'
    setTimeout(()=>one('.share span').textContent='Copy link',2100)
  }catch{prompt('Copy the review link',url)}
}
const captions={
 S12:['Zone lights','The Aisle light has a segmented bar and a row of colors.'],
 S14:['Shades','Quick Selection highlights all the shades on the right.'],
 S15:['Shades','A prompt asks the passenger to select one or more shades.'],
 S24:['Presets','A confirmation and Undo appear after the preset runs.'],
 S27:['Media','Now Playing appears under Camera.'],
 S29:['Media','Turn Off All and Turn Off Selected appear below the device map.'],
 S03:['Home','Six tiles include Lights, Shades and Temperature.'],
 S04:['Home','“Attendant Called” appears in gold.'],
 S06:['Volume','Gold buttons indicate muted speakers.'],
 S07:['Seat','One gold seat appears on the left side of the floor plan.'],
 S08:['Temperature','The mid cabin zone is at 77°F. A slider sets the temperature.'],
 S09:['Temperature','A small gold attendant icon appears at the top right.'],
 S10:['Lights','The selected seat is gold and three active lights are green.'],
 S11:['Seat light','The Aft Table light has a segmented bar.'],
 S13:['Shades','One shade is gold. Up, Sheer and Down appear below the map.'],
 S18:['Presets','Preset1 and Preset2 each have a Run button.'],
 S19:['Preset details','Lights and Media appear inside Preset1.'],
 S20:['Preset lights','Vestibule, Fwd Lav and Crew appear in the tab row.'],
 S23:['Running a preset','A progress bar appears above Cancel.'],
 S30:['Volume','Cabin audio and individual speaker controls appear together.'],
 S31:['Satellite TV','The device selector appears below the channels.'],
 S32:['Volume','The volume panel is open inside Media.'],
 S34:['Select Devices','Next is dim before device selection.'],
 S37:['Select Devices','Next is active after device selection.'],
 S41:['Weather','A UV icon appears above the label Radiation.'],
 '24811571':['Air vents','Full Close is gold. The plus and minus buttons have no level display.'],
 '5E2695AA':['Air vents','Full Open is gold. No numeric level appears.'],
 '6CD96E08':['Presets','The list includes Entertainment and Sleep.'],
 'F74C9786':['Zone lights','A switch appears beside Buttons / Outlets.']
}
const modal=one('dialog')
const gallery=one('#gallery')
let current=0
function slide(dir){
  const figures=all('#gallery figure')
  current=(current+dir+figures.length)%figures.length
  figures.forEach((f,i)=>f.classList.toggle('current',i===current))
  one('#position').textContent=matchMedia('(max-width:720px)').matches ? (current+1)+' of '+figures.length : 'Demo Mode · iPhone'
}
function showEvidence(code,shot){
  const item=document.getElementById('f'+code)
  const ids=shot?[shot.textContent]:item.dataset.images.split(' ')
  one('#evidence-title').textContent=shot?'What works':item.querySelector('h3').textContent
  one('#observation').textContent=shot?shot.closest('.works').innerText.replace(/^What works/,'').trim():item.querySelector('p').textContent
  gallery.replaceChildren()
  for(const id of ids){
    const fig=document.createElement('figure')
    const [title,description]=captions[id]
    const image=new Image()
    image.src='screens/'+id+'.jpg'
    image.alt=title+' screen. '+description
    const cap=document.createElement('figcaption')
    const label=document.createElement('b')
    label.textContent=(id.startsWith('S')?'G700':'G650')+' · '+id+' · '+title
    cap.append(label,description)
    fig.append(image,cap)
    gallery.append(fig)
  }
  current=0
  slide(0)
  one('#pager').hidden=ids.length===1
  one('#related').hidden=!!shot
  if(!shot)one('#related').href='#'+item.id
  one('#related').textContent='Full finding ↓'
  modal.style.maxWidth=(Math.max(600,ids.length*280+60))+'px'
  modal.showModal()
  modal.scrollTop=0
}
all('[data-finding]').forEach(b=>b.onclick=()=>showEvidence(b.dataset.finding))
all('.shot').forEach(b=>b.onclick=()=>showEvidence(null,b))
one('.close').onclick=()=>modal.close()
one('#related').onclick=e=>{
  e.preventDefault()
  modal.close()
  history.pushState(null,'',one('#related').hash)
  jump()
}
one('#pager button:first-child').onclick=()=>slide(-1)
one('#pager button:last-child').onclick=()=>slide(1)
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect()
  if(e.target===modal && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))modal.close()
})
modal.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')slide(-1)
  if(e.key==='ArrowRight')slide(1)
})
addEventListener('resize',()=>{if(modal.open)slide(0)})
