// Draws the share picture for every page into assets/share/. Run after changing a title: node pictures.mjs
import {chromium} from 'playwright-core'; import http from 'http'; import fs from 'fs';
import {topics} from './topics.mjs'; import {sections} from './sections.mjs';
const V=JSON.parse(fs.readFileSync('verses.json','utf8')); const none=()=>'';
const Q={'steps-to-the-gate':['John 10:9','I am the door: by me if any man enter in, he shall be saved.'],'falling-words':['Psalm 119:11','Thy word have I hid in mine heart.'],'good-morning':['Psalm 118:24','This is the day which the Lord hath made.'],'take-a-breath':['Job 33:4','The breath of the Almighty hath given me life.'],fear:['Psalm 56:3','What time I am afraid, I will trust in thee.'],anxiety:['1 Peter 5:7','Casting all your care upon him; for he careth for you.'],grief:['Matthew 5:4','Blessed are they that mourn: for they shall be comforted.'],money:['Matthew 6:11','Give us this day our daily bread.'],addiction:['Lamentations 3:22-23','They are new every morning: great is thy faithfulness.'],loneliness:['John 14:18','I will not leave you comfortless: I will come to you.'],failure:['Micah 7:8','When I fall, I shall arise.'],affirmations:['Habakkuk 2:2-3','Write the vision, and make it plain.'],'armor-of-god':['Ephesians 6:11','Put on the whole armour of God.'],salvation:['Romans 10:13','Whosoever shall call upon the name of the Lord shall be saved.'],'psalm-91':['Psalm 91:4','He shall cover thee with his feathers.'],series:['Psalm 91:4','Under his wings shalt thou trust.'],'follow-the-light':['Psalm 119:105','Thy word is a lamp unto my feet.'],'verse-games':['John 17:17','Thy word is truth.'],music:['Psalm 32:7','Thou art my hiding place.'],'my-story':['2 Corinthians 1:3-4','That we may be able to comfort them.'],'next-step':['Proverbs 3:5-6','He shall direct thy paths.']};
const flat=t=>t.toLowerCase().replace(/[.,;:]$/,'');
const knight=fs.readFileSync('../index.html','utf8').match(/<svg class="knight"[\s\S]*?<\/svg>/)[0];
const s=http.createServer((q,r)=>q.url.endsWith('woff2')?r.end(fs.readFileSync('../assets/newsreader.woff2')):(r.setHeader('content-type','text/html; charset=utf-8'),r.end(fs.readFileSync('share.html')))).listen(8125);
fs.mkdirSync('../assets/share',{recursive:true});
const b=await chromium.launch({channel:'msedge'}); const p=await b.newPage({viewport:{width:1200,height:630}});
for(const g of [...topics,...sections({v:none,passage:none,hold:none,pray:none,steps:none,breathe:''})]){
  const [ref,text]=Q[g.slug]; if(!flat(V[ref].c.join(' ')).includes(flat(text)))throw new Error('Not in the KJV text: '+ref+' '+text);
  await p.goto('http://localhost:8125/');
  await p.evaluate(([title,text,ref,knight])=>{h.textContent=title;q0=document.querySelector('#q');q0.textContent='“'+text+'”';r.textContent=ref.replace('-','–')+' KJV';if(knight){document.querySelector('#knight').innerHTML=knight;document.querySelector('.w').style.width='560px'}
    let z=132;const box=document.querySelector('.w');do{h.style.fontSize=--z+'px'}while((box.scrollWidth>box.clientWidth||box.getBoundingClientRect().bottom>545)&&z>60)},[g.art,text,ref,g.slug==='armor-of-god'?knight:'']);
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(150);
  await p.screenshot({path:`../assets/share/${g.slug}.jpg`,type:'jpeg',quality:86});
}
await b.close(); s.close(); console.log('pictures done');
