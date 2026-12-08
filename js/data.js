// built-in hero portraits and the site's default content (leaders' saved edits replace it)
const HERO={
shocker:'img/hero-shocker.jpg',
kalla:'img/hero-kalla.jpg',
uhtred:'img/hero-uhtred.jpg',
lilbro:'img/hero-lilbro.jpg',
foul:'img/hero-foul.jpg',
smith:'img/hero-smith.jpg',
bocephus:'img/hero-bocephus.jpg',
finger:'img/hero-finger.jpg',
guns:'img/hero-guns.jpg',
};
// ===== site data: built-in defaults, replaced by what leaders save in the panel =====
const D={
 kingdom:{might:6342387682,mayhem:6,king:'Trojan',t7:61,t8:2,t9:0,t10:0},
 players:[
  {n:'Trojan',t:'King',img:'shocker',id:'44829155',might:186476738,kp:10524858926,col:49,di:15},
  {n:'Kalla',t:'Queen',img:'kalla',id:'44508702',might:147630295,kp:2564987153,col:44,di:7},
  {n:'Uhtred',t:'Earl',img:'uhtred',id:'43504908',might:194129279,kp:6752832384,col:48,di:11},
  {n:'Osiris',t:'Lord',img:'lilbro',id:'44947402',might:97518896,kp:2006138843,col:26,di:6},
  {n:'V1LLAINZ Foul',t:'',img:'foul',id:'44245941',might:200281894,kp:7359687474,col:40,di:9},
  {n:'Smith',t:'',img:'smith',id:'44845245',might:183273742,kp:3200826410,col:36,di:9},
  {n:'Bocephus',t:'',img:'bocephus',id:'45355839',might:182658496,kp:4560684821,col:42,di:13},
  {n:'Helzing',t:'',img:'finger',id:'44837418',might:180648610,kp:5762021468,col:43,di:11},
  {n:'Guns',t:'',img:'guns',id:'44173704',might:148457435,kp:5027589174,col:36,di:7}
 ],
 news:[
  {date:'2026-12-06',tag:'War council',title:'KvK season confirmed',text:'The border clash opens on 12 December. Rally leaders will post garrison plans in alliance chat before the gates open.'},
  {date:'2026-12-03',tag:'Diplomacy',title:'Pact with K 433 for the fortress',text:'We fight beside K 433 for the central fortress this season. Do not attack their cities or buildings.'},
  {date:'2026-11-28',tag:'Recruitment',title:'Migration window opens after KvK',text:'Players who meet the requirements can apply now and move when the window opens on 27 December.'}
 ],
 events:[
  {at:'2026-12-05T12:00',title:'Prep week opens',text:'Gather, heal troops and finish research before the war season.'},
  {at:'2026-12-12T12:00',title:'KvK Phase 1: Border clash',text:'Pass openings. Field fights only, no city hits on allies.'},
  {at:'2026-12-15T18:00',title:'Alliance rally training',text:'Rally leaders run practice rallies; all fighters online.'},
  {at:'2026-12-19T12:00',title:'KvK Phase 2: Fortress siege',text:'Main event. Shield farms, garrison the fortress, follow war chat.'},
  {at:'2026-12-21T20:00',title:'Fortress final push',text:'Full kingdom call. Everyone online fifteen minutes early.'},
  {at:'2026-12-27T12:00',title:'Season rewards and migration window',text:'Rewards paid out; migration opens for new players.'}
 ],
 mig:{pw:40,kp:5,hl:25,open:true},
 video:{url:'',songs:[]},
 rules:[
  {t:'No attacks inside 428 outside KvK',d:'Zeroing, hitting farms or burning cities of other 428 players is forbidden.'},
  {t:'Respect alliance territory',d:'Build and gather only in your own alliance zone or open land.'},
  {t:'Buildings belong to their holders',d:'Do not attack or steal structures another 428 alliance has claimed.'},
  {t:'Show up for KvK',d:"Shield when told, join rallies when online, follow the war leader's calls."},
  {t:'Keep kingdom chat clean',d:'No insults, spam or politics. Settle disputes with alliance leaders.'},
  {t:'No spying for other kingdoms',d:'Sharing plans or positions with an enemy means permanent removal.'}
 ],
 pacts:[
  {k:'K 421',a:'Non-aggression pact',terms:'No attacks outside KvK; shared border at the east pass',s:'ok'},
  {k:'K 425',a:'Non-aggression pact',terms:'No zeroing; buildings left alone during events',s:'ok'},
  {k:'K 433',a:'Season ally',terms:'Joint defence of the central fortress this KvK',s:'ok'},
  {k:'K 430',a:'None',terms:'Open conflict this season',s:'war'},
  {k:'K 419',a:'Talks ongoing',terms:'Pending council vote',s:'neu'}
 ]
};
const saved={};
const num=v=>Number(v||0).toLocaleString('en-US');
const short=v=>v>=1e9?(v/1e9).toFixed(2)+'B':(v/1e6).toFixed(1)+'M';
const N=v=>{const x=Number(v);return isFinite(x)&&x>=0?x:0};
const S=v=>v==null?'':String(v).slice(0,600);
const PH='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480"><rect width="360" height="480" fill="#0c0d13"/><path d="M180 120c-40 0-62 28-62 62 0 24 12 40 26 48v34h72v-34c14-8 26-24 26-48 0-34-22-62-62-62z" fill="#3a0d12"/><path d="M90 420c6-70 44-110 90-110s84 40 90 110z" fill="#1b2a55"/></svg>');
