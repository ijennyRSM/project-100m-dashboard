const templates=[
{id:"sprint100",name:"100M — The Comeback",category:"Speed",blocks:12,description:"กลับมาวิ่ง 100 เมตรอย่างค่อยเป็นค่อยไป พร้อมเวทขาและ Easy Run",weeks:"12 training blocks",icon:"⚡"},
{id:"run5k",name:"5K Foundation",category:"Running",blocks:8,description:"พัฒนาจาก Run–Walk สู่การวิ่ง 5 กม. แบบสบาย",weeks:"8 training blocks",icon:"↗"},
{id:"strength",name:"Strength Foundation",category:"Strength",blocks:8,description:"สร้างพื้นฐานความแข็งแรงด้วยท่าหลักที่ทำได้ในยิม",weeks:"8 training blocks",icon:"▦"},
{id:"wellness",name:"Active Wellness",category:"Wellness",blocks:6,description:"เดิน เคลื่อนไหว เวทเบา และฟื้นฟูร่างกาย",weeks:"6 training blocks",icon:"♡"}
];
const sA=[[4,20,"60–70%"],[5,20,"65–75%"],[5,20,"70–80%"],[3,20,"เบา"],[4,20,"75–85%"],[5,20,"80–85%"],[5,30,"80–90%"],[3,20,"เบา"],[4,30,"85–90%"],[4,30,"90–95%"],[3,40,"90–95%"],[3,20,"เบา"]];
const sB=[[4,20,"60–70%"],[4,20,"70%"],[4,30,"70–80%"],[3,20,"เบา"],[4,30,"75–85%"],[4,30,"80–85%"],[4,40,"80–90%"],[3,30,"เบา"],[3,50,"85–90%"],[3,60,"85–90%"],[3,60,"90–95%"],[1,100,"ทดสอบเมื่อพร้อม"]];
const strengthA=[{name:"Goblet Squat",sets:2,reps:"8"},{name:"Romanian Deadlift",sets:2,reps:"8"},{name:"Calf Raise",sets:2,reps:"12"},{name:"Plank",sets:2,reps:"20–30 วินาที"}];
const strengthB=[{name:"Split Squat",sets:2,reps:"8/ข้าง"},{name:"Glute Bridge",sets:2,reps:"12"},{name:"Hamstring Curl",sets:2,reps:"10"},{name:"Side Plank",sets:2,reps:"20 วินาที/ข้าง"}];
function workout(key,block,slot,title,kind,summary,details,exercises,minutes){
return {key,block,slot,title,kind,summary,details,exercises:exercises||[],minutes:minutes||30};
}
function buildV1(templateId){
const t=templates.find(x=>x.id===templateId);if(!t)return[];
const result=[];
for(let w=1;w<=t.blocks;w++){
if(templateId==="sprint100"){
const a=sA[w-1],b=sB[w-1],rest=w===4||w===8;
const low=w<3?15:w<5?20:w<7?25:w<9?25:30;
const long=w<3?20:w<5?25:w<7?30:w<9?30:40;
const strengthSets=rest||w===12?1:w<5?2:3;
const sa=strengthA.map(x=>({...x,sets:strengthSets}));
const sb=strengthB.map(x=>({...x,sets:strengthSets}));
result.push(workout("w"+w+"-1",w,1,"Sprint A + Strength A","sprint","Sprint "+a[0]+" × "+a[1]+"m · "+a[2]+" + เวทขา","วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",{sprint:{reps:a[0],meters:a[1],effort:a[2]},strength:sa},55));
result.push(workout("w"+w+"-2",w,2,"Easy Run","easy",low+"–"+(low+5)+" นาที · พูดเป็นประโยคได้","วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",{duration:low},low));
result.push(workout("w"+w+"-3",w,3,"Strength B","strength","เวทขา "+strengthSets+" เซต/ท่า","น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",{strength:sb},40));
result.push(workout("w"+w+"-4",w,4,w===12?"100M Time Trial":"Sprint B","sprint",w===12?"ทดสอบ 100m หากพร้อม":b[0]+" × "+b[1]+"m · "+b[2],w===12?"ทดสอบได้เมื่อแข็งแรง ฟื้นตัวดี และไม่มีอาการเจ็บ; จับเวลาด้วยวิธีที่สม่ำเสมอ หากไม่พร้อมให้เลื่อน":"วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",{sprint:{reps:b[0],meters:b[1],effort:b[2]}},40));
result.push(workout("w"+w+"-5",w,5,"Easy Run / Run–Walk","easy",long+"–"+(long+5)+" นาที · สบาย","ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",{duration:long},long));
}else if(templateId==="run5k"){
let a=Math.min(35,14+(w-1)*3),b=Math.min(45,20+(w-1)*4);
result.push(workout("w"+w+"-1",w,1,"Run–Walk Foundation","easy",a+" นาที","วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",{duration:a},a));
result.push(workout("w"+w+"-2",w,2,"Strength & Mobility","strength","Squat / Bridge / Calf / Core","เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",{strength:strengthA.map(x=>({...x,sets:2}))},30));
result.push(workout("w"+w+"-3",w,3,"Long Easy Run","easy",b+" นาที","วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",{duration:b},b));
}else if(templateId==="strength"){
const sets=w<=2?2:w===8?2:3;
result.push(workout("w"+w+"-1",w,1,"Full Body A","strength","Squat / Hinge / Calf / Core","ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",{strength:strengthA.map(x=>({...x,sets}))},45));
result.push(workout("w"+w+"-2",w,2,"Walk & Mobility","walk","เดิน 20–30 นาที","วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",{duration:25},25));
result.push(workout("w"+w+"-3",w,3,"Full Body B","strength","Single-leg / Bridge / Hamstring / Core","หยุดก่อนถึงภาวะหมดแรง",{strength:strengthB.map(x=>({...x,sets}))},45));
}else{
result.push(workout("w"+w+"-1",w,1,"Active Walk","walk","เดิน "+(20+Math.min(10,w*2))+" นาที","รักษาความสบายและสังเกตการฟื้นตัว",{duration:20+Math.min(10,w*2)},30));
result.push(workout("w"+w+"-2",w,2,"Mobility & Strength","strength","เวทเบา / ท่าขยับข้อต่อ","ปรับตามความพร้อม ไม่ฝืนอาการเจ็บ",{strength:strengthB.map(x=>({...x,sets:2}))},30));
result.push(workout("w"+w+"-3",w,3,"Easy Cardio","easy","20–35 นาที","วิ่งช้า/เดิน/ปั่นตามสะดวก",{duration:20+Math.min(15,w*2)},30));
}
}return result;
}
export default templates.map(template=>({template,sessions:buildV1(template.id)}));
