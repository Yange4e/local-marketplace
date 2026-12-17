import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
const { Presentation, PresentationFile } = await import('file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs');

const ROOT = 'C:/Users/ALIBI/Desktop/local-marketplace/local-marketplace';
const AS = path.join(ROOT,'report_assets','screenshots','скрины для 2 проекта');
const BUILD = path.join(ROOT,'.codex-build','deck-render');
const OUT = path.join(ROOT,'deliverables','Local_Market_Presentation.pptx');
const C={blue:'#92C5DE',mist:'#F4F9FC',olive:'#B8BE5D',green:'#3B4616',ink:'#141517',muted:'#5C6870',white:'#FFFFFF',line:'#D6E0E5',pale:'#E7F2F7'};
const p=Presentation.create({slideSize:{width:1280,height:720}});
const img=(name)=>path.join(AS,name);
function shape(s,geometry,pos,fill='none',stroke='none',sw=0){return s.shapes.add({geometry,position:pos,fill,line:{style:'solid',fill:stroke,width:sw}})}
function text(s,txt,x,y,w,h,size=22,color=C.ink,bold=false,opts={}){
  const z=shape(s,'textbox',{left:x,top:y,width:w,height:h}); z.text=txt;
  z.text.style={fontFamily:'Aptos',fontSize:`${size}px`,color,bold,verticalAlignment:opts.valign||'middle',alignment:opts.align||'left',wrap:true};
  return z;
}
function line(s,x1,y1,x2,y2,color=C.line,width=3){shape(s,'line',{left:Math.min(x1,x2),top:Math.min(y1,y2),width:Math.abs(x2-x1),height:Math.abs(y2-y1)},'none',color,width)}
function base(title,kicker='LOCAL MARKET'){
 const s=p.slides.add(); s.background.fill=C.mist;
 shape(s,'rect',{left:0,top:0,width:18,height:720},C.blue);
 text(s,kicker,58,28,700,24,13,C.green,true);
 text(s,title,58,62,1160,74,38,C.ink,true);
 line(s,58,142,1220,142,C.line,2);
 return s;
}
function bullet(s,items,x,y,w,size=22,step=54,color=C.ink){items.forEach((v,i)=>{shape(s,'ellipse',{left:x,top:y+i*step+10,width:12,height:12},C.olive); text(s,v,x+26,y+i*step,w-26,step-4,size,color,false)});}
function node(s,label,x,y,w,h,fill=C.white,txtColor=C.ink,size=20){shape(s,'roundRect',{left:x,top:y,width:w,height:h},fill,C.line,2);text(s,label,x+12,y+8,w-24,h-16,size,txtColor,true,{align:'center'});}
function image(s,file,x,y,w,h,alt){const ext=path.extname(file).toLowerCase();const contentType=ext==='.png'?'image/png':'image/jpeg';s.images.add({blob:new Uint8Array(fsSync.readFileSync(file)),contentType,alt,fit:'cover',position:{left:x,top:y,width:w,height:h},geometry:'roundRect',borderRadius:14});}
function caption(s,t,x,y,w){text(s,t,x,y,w,30,14,C.muted,false);}

// 1 Cover
{
 const s=p.slides.add(); s.background.fill=C.mist;
 shape(s,'rect',{left:0,top:0,width:22,height:720},C.blue);
 shape(s,'rect',{left:0,top:540,width:1280,height:180},C.ink);
 shape(s,'ellipse',{left:930,top:72,width:220,height:220},C.olive);
 shape(s,'ellipse',{left:1000,top:144,width:112,height:112},C.ink);
 text(s,'LOCAL MARKET',78,105,800,76,56,C.ink,true);
 text(s,'Геолокацияға негізделген\nхабарландырулар платформасы',82,200,780,112,33,C.muted,false);
 text(s,'Жоба есебі және қорғау презентациясы',82,337,720,42,21,C.green,true);
 text(s,'Орындаған: ____________________    Тобы: ____________________',82,456,900,30,17,C.ink,false);
 text(s,'Қала, жыл: ____________________',82,494,600,28,17,C.ink,false);
 text(s,'React, Express, PostgreSQL, Capacitor',78,592,980,44,21,C.white,true);
}
// 2 Need / concept
{
 const s=base('Жобаның мақсаты мен өзектілігі');
 text(s,'Local Market қаладағы тауар ұсыныстарын жақындық бойынша іздеуді және сатушымен байланысуды бір ортаға біріктіреді.',58,172,520,130,27,C.ink,true);
 bullet(s,['Баға мен санат бойынша іздеу','GPS радиусы және қала таңдауы','Фото, сипаттама және мәміле шарты','Чат пен таңдаулылар'],60,336,500,21,58);
 image(s,img('Снимок экрана 2026-12-16 231720.png'),640,174,570,420,'Каталог және сүзгілер интерфейсі');
 caption(s,'Веб-каталог: санат, баға, арақашықтық және көрініс ауыстырғышы.',640,602,560);
}
// 3 users and requirements
{
 const s=base('Пайдаланушылар және негізгі талаптар');
 node(s,'Келуші\nКаталогты қарайды',80,210,300,130,C.pale,C.ink,24);
 node(s,'Тіркелген қолданушы\nЖариялайды, сөйлеседі',490,210,300,130,C.white,C.ink,23);
 node(s,'Әкімші\nРөлге сай басқарады',900,210,300,130,C.olive,C.ink,23);
 line(s,380,275,490,275,C.green,3); line(s,790,275,900,275,C.green,3);
 text(s,'Функционалдық талаптар',80,400,490,44,25,C.ink,true);
 bullet(s,['Тіркелу және кіру','Жарияланымды басқару','Іздеу, карта, таңдаулы, чат'],80,455,510,19,48);
 text(s,'Сапа талаптары',680,400,450,44,25,C.ink,true);
 bullet(s,['Мобильді бейімделу','Файлдарды тексеру','Орналасу дерегін қорғау'],680,455,510,19,48);
}
// 4 architecture
{
 const s=base('Жүйенің архитектурасы');
 node(s,'React + TypeScript\nVite веб-клиент',60,220,260,112,C.pale,C.ink,22);
 node(s,'Capacitor\nAndroid WebView',60,400,260,112,C.white,C.ink,22);
 node(s,'Express REST API\nNode.js + TypeScript',455,300,300,132,C.ink,C.white,23);
 node(s,'Prisma 7\nPostgreSQL',900,220,290,112,C.olive,C.ink,23);
 node(s,'uploads/\nФотосуреттер',900,400,290,112,C.white,C.ink,22);
 line(s,320,276,390,276,C.green,3); line(s,390,276,390,344,C.green,3); line(s,390,344,455,344,C.green,3);
 line(s,320,456,390,456,C.green,3); line(s,390,388,390,456,C.green,3); line(s,390,388,455,388,C.green,3);
 line(s,755,344,830,344,C.green,3); line(s,830,276,830,344,C.green,3); line(s,830,276,900,276,C.green,3);
 line(s,755,388,830,388,C.green,3); line(s,830,388,830,456,C.green,3); line(s,830,456,900,456,C.green,3);
 text(s,'JSON API',337,230,100,28,15,C.muted,true); text(s,'SQL',815,230,72,28,15,C.muted,true);
 caption(s,'Әзірлеу веб-сервері /api және /uploads сұрауларын backend:4001-ге проксилейді.',60,590,1100);
}
// 5 Data model
{
 const s=base('Деректер қорының негізгі моделі');
 node(s,'User\nесептік жазба\nrole, blocked',60,270,220,142,C.pale,C.ink,19);
 node(s,'Listing\nхабарландыру\nбаға, санат, GPS',390,245,260,178,C.olive,C.ink,20);
 node(s,'ListingImage\nфайл атауы, реті',790,190,250,112,C.white,C.ink,19);
 node(s,'Favorite\nтаңдаулы байланысы',790,335,250,112,C.white,C.ink,19);
 node(s,'Conversation + Message\nчат және хабарлар',790,485,250,112,C.pale,C.ink,18);
 line(s,280,340,390,330,C.green,3); line(s,650,290,790,246,C.green,3); line(s,650,335,790,390,C.green,3); line(s,650,375,790,535,C.green,3);
 text(s,'1 : N',310,300,65,25,15,C.muted,true); text(s,'1 : N',690,235,65,25,15,C.muted,true);
 text(s,'1 : N',690,380,65,25,15,C.muted,true); text(s,'1 : N',690,500,65,25,15,C.muted,true);
 caption(s,'Негізгі модельдер және Listing нысанының фотолармен, таңдаулылармен, чатпен байланысы.',60,630,1100);
}
// 6 Listing creation
{
 const s=base('Санатқа сай хабарландыру формасы');
 image(s,img('Снимок экрана 2026-12-16 231731.png'),55,180,550,480,'Санат атрибуттары бар форма');
 text(s,'Әр санатқа тән сипаттамалар',660,190,500,46,25,C.ink,true);
 node(s,'Электроника\nбренд, модель, жад\nжыл, Android нұсқасы',660,260,500,120,C.pale,C.ink,21);
 node(s,'Киім\nөлшем, материал, күйі',660,410,500,94,C.white,C.ink,21);
 node(s,'Үй және бақ\nөлшем, материал, түрі',660,535,500,94,C.olive,C.ink,21);
 caption(s,'Пішін санат таңдалған сайын қосымша атрибуттарды жаңартады.',660,645,500);
}
// 7 Search & map
{
 const s=base('Геолокациялық іздеу және карта');
 text(s,'Іздеу параметрлері',60,185,360,42,25,C.ink,true);
 bullet(s,['Аралық: 1, 3, 5 немесе 10 км','Баға шегі және мәміле түрі','GPS болмаса қаланы қолмен таңдау','Жақыннан бастап сұрыптау'],65,250,460,20,55);
 // editable distance rings illustration
 shape(s,'ellipse',{left:710,top:190,width:390,height:390},'#E3F0F5',C.blue,3);
 shape(s,'ellipse',{left:785,top:265,width:240,height:240},'#D6E9F0',C.blue,3);
 shape(s,'ellipse',{left:850,top:330,width:110,height:110},C.olive,C.white,4);
 shape(s,'ellipse',{left:897,top:377,width:18,height:18},C.ink);
 shape(s,'ellipse',{left:750,top:390,width:18,height:18},C.ink);
 shape(s,'ellipse',{left:1000,top:275,width:18,height:18},C.ink);
 text(s,'Сіз',865,447,82,28,16,C.green,true,{align:'center'});
 text(s,'1–10 км іздеу радиусы',745,605,340,30,18,C.ink,true,{align:'center'});
 caption(s,'Картада орталық нүкте, радиус шеңбері және таңдалған тауар маркерлері беріледі.',555,652,620);
}
// 8 Marketplace UX screenshot and user flow
{
 const s=base('Сатып алушының негізгі сценарийі');
 image(s,img('WhatsApp Image 2026-12-16 at 23.26.17 (2).jpeg'),65,178,300,510,'Таңдаулылар мобильді экраны');
 const steps=[['01','Іздеу','Санат және сүзгі'],['02','Салыстыру','Фото, баға, қашықтық'],['03','Таңдау','Таңдаулыға сақтау'],['04','Хабарласу','Чатта сұрақ/ұсыныс']];
 steps.forEach((a,i)=>{const y=205+i*116;shape(s,'ellipse',{left:450,top:y,width:54,height:54},i===3?C.olive:C.blue);text(s,a[0],450,y,54,54,18,C.ink,true,{align:'center'});text(s,a[1],535,y-2,220,34,24,C.ink,true);text(s,a[2],535,y+35,570,36,19,C.muted,false);if(i<3)line(s,477,y+54,477,y+112,C.line,3)});
 caption(s,'Таңдаулылар сақталып, жарияланымға байланысты чат ашылады.',450,670,700);
}
// 9 chat and deal
{
 const s=base('Чат және мәміле күйі');
 node(s,'Сатып алушы\nсұрақ немесе баға ұсынады',65,250,300,136,C.pale,C.ink,21);
 node(s,'Тауарға байланысқан чат\nхабарлама және оқылған күй',490,250,300,136,C.white,C.ink,21);
 node(s,'Сатушы\nжауап береді немесе резервтейді',915,250,300,136,C.olive,C.ink,21);
 line(s,365,318,490,318,C.green,3); line(s,790,318,915,318,C.green,3);
 text(s,'Жылдам әрекет',80,465,400,42,25,C.ink,true);
 text(s,'«Саудаласу / Предложить цену»',80,520,510,45,22,C.green,true);
 text(s,'Резерв мәртебесі карточкада беріледі, ал өзгерту құқығы тауар иесіне тиесілі.',650,485,550,90,21,C.muted,false);
}
// 10 Photo handling and ports
{
 const s=base('Фотосуреттердің веб пен APK-та берілуі');
 node(s,'Браузер\n/api және /uploads',65,230,240,100,C.pale,C.ink,21);
 node(s,'Vite proxy\nlocalhost:4001',370,230,240,100,C.white,C.ink,21);
 node(s,'Express static\nbackend/uploads',675,230,240,100,C.olive,C.ink,21);
 node(s,'APK\nLAN API URL',65,440,240,100,C.white,C.ink,21);
 node(s,'Телефон + бір Wi-Fi\nPC сервері қосулы',370,440,240,100,C.pale,C.ink,20);
 node(s,'Локал dist суреттері\nдемо каталог',675,440,240,100,C.olive,C.ink,20);
 line(s,305,280,370,280,C.green,3); line(s,610,280,675,280,C.green,3); line(s,305,490,370,490,C.green,3); line(s,610,490,675,490,C.green,3);
 text(s,'Вебте /api прокси сақталады. APK жаңа серверлік фотоға LAN API мекенжайымен барады.',65,590,1110,62,22,C.ink,true);
}
// 11 Android permissions
{
 const s=base('Android камерасы мен геолокация рұқсаттары');
 const xs=[65,355,645,935], labels=['Пайдаланушы\nкамера/GPS сұрайды','Android runtime\nрұқсат көрсетеді','WebView/Capacitor\nрұқсатты тексереді','Функция іске қосылады\nнемесе fallback'];
 xs.forEach((x,i)=>node(s,labels[i],x,260,245,132,[C.pale,C.white,C.olive,C.white][i],C.ink,20));
 for(let i=0;i<3;i++)line(s,xs[i]+245,326,xs[i+1],326,C.green,3);
 text(s,'WebView камера сұрауы RESOURCE_VIDEO_CAPTURE құқығын растауы керек.',80,465,1080,54,24,C.ink,true,{align:'center'});
 text(s,'AndroidManifest рұқсаттары + жүйелік runtime келісімі + құрылғыда нақты тексеру',100,545,1040,48,19,C.muted,false,{align:'center'});
}
// 12 verification
{
 const s=base('Тексеру нәтижелері мен дәлелдер');
 const rows=[['Схема/құрастыру','Backend және frontend build'],['API ағыны','Тіркелу/кіру, тест жарияланымы'],['Фото','POST жүктеу және /uploads GET: HTTP 200'],['Демо каталог','24 жергілікті тауар фотосы'],['UI экрандары','Каталог, форма, таңдаулы, чат скриншоттары']];
 rows.forEach((r,i)=>{const y=190+i*89;shape(s,'rect',{left:72,top:y,width:1132,height:68},i%2===0?C.white:C.pale,C.line,1);text(s,r[0],92,y+5,280,56,21,C.ink,true);text(s,r[1],390,y+5,780,56,20,C.muted,false)});
 text(s,'Құрылғыдағы камера/GPS және LAN арқылы жаңа фотоны ашу нақты телефонда қайта расталуы тиіс.',80,650,1100,32,17,C.green,true,{align:'center'});
}
// 13 limitations / roadmap
{
 const s=base('Шектеулер және келесі қадамдар');
 text(s,'Қазіргі шектеулер',70,188,480,48,27,C.ink,true);
 bullet(s,['Жергілікті сервер компьютер қосулы кезде ғана қолжетімді','APK ішіндегі LAN IP өзгеруі ықтимал','Карта тақталары мен серверлік фотоға желі керек','Өндіріс үшін HTTPS және тұрақты сақтау қажет'],70,250,535,19,61);
 text(s,'Жетілдіру бағыты',670,188,480,48,27,C.ink,true);
 bullet(s,['HTTPS доменіне backend жариялау','Фотоларды объектілік сақтау орнына көшіру','Телефондағы камера/GPS сынағын автоматтандыру','API және миграция интеграциялық тесттері'],670,250,535,19,61);
}
// 14 conclusion
{
 const s=p.slides.add();s.background.fill=C.ink;
 shape(s,'rect',{left:0,top:0,width:20,height:720},C.blue);
 text(s,'ҚОРЫТЫНДЫ',72,76,620,48,16,C.olive,true);
 text(s,'Local Market',72,145,980,76,52,C.white,true);
 text(s,'Геолокациялық каталогты, тауар карточкасын және сатушымен байланыстыратын веб және Android шешімі.',76,245,960,125,32,C.white,false);
 line(s,76,410,1150,410,C.olive,4);
 text(s,'Келесі маңызды қадам: нақты телефонда камера, GPS және LAN арқылы жаңа фотолардың көрсетілуін сынау.',76,450,1030,92,24,C.pale,false);
 text(s,'Орындаған: ____________________',76,615,600,30,17,C.white,false);
}

await fs.mkdir(BUILD,{recursive:true}); await fs.mkdir(path.dirname(OUT),{recursive:true});
for(let i=0;i<p.slides.items.length;i++){
 const png=await p.export({slide:p.slides.items[i],format:'png',scale:1});
 await fs.writeFile(path.join(BUILD,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()));
}
const draft=path.join(ROOT,'.codex-build','Local_Market_Қорғау.draft.pptx');
await (await PresentationFile.exportPptx(p)).save(draft);
console.log(JSON.stringify({draft,out:OUT,slides:p.slides.items.length,render:BUILD}));
