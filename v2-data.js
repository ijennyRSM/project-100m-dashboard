/* PROJECT 100M V2 — journey, profiles, training templates, storage, optional cloud sync */
(function(){
"use strict";
const PREFIX="project100m-v2:", LEGACY="project100m-local-v1";
const uid=()=>crypto.randomUUID?crypto.randomUUID():"id-"+Date.now()+"-"+Math.random().toString(36).slice(2);
const iso=()=>new Date().toISOString();
const day=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const num=v=>v===""||v===null||v===undefined?null:Number.isFinite(Number(v))?Number(v):null;
// Released snapshot. For provenance see scripts/catalog-v1.mjs.
const released=[
 {
  "template": {
   "id": "sprint100",
   "name": "100M — The Comeback",
   "category": "Speed",
   "blocks": 12,
   "description": "กลับมาวิ่ง 100 เมตรอย่างค่อยเป็นค่อยไป พร้อมเวทขาและ Easy Run",
   "weeks": "12 training blocks",
   "icon": "⚡"
  },
  "sessions": [
   {
    "key": "w1-1",
    "block": 1,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 4 × 20m · 60–70% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 20,
      "effort": "60–70%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w1-2",
    "block": 1,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "15–20 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 15
    },
    "minutes": 15
   },
   {
    "key": "w1-3",
    "block": 1,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 2 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w1-4",
    "block": 1,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "4 × 20m · 60–70%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 20,
      "effort": "60–70%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w1-5",
    "block": 1,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "20–25 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 20
    },
    "minutes": 20
   },
   {
    "key": "w2-1",
    "block": 2,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 5 × 20m · 65–75% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 5,
      "meters": 20,
      "effort": "65–75%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w2-2",
    "block": 2,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "15–20 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 15
    },
    "minutes": 15
   },
   {
    "key": "w2-3",
    "block": 2,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 2 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w2-4",
    "block": 2,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "4 × 20m · 70%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 20,
      "effort": "70%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w2-5",
    "block": 2,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "20–25 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 20
    },
    "minutes": 20
   },
   {
    "key": "w3-1",
    "block": 3,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 5 × 20m · 70–80% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 5,
      "meters": 20,
      "effort": "70–80%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w3-2",
    "block": 3,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "20–25 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 20
    },
    "minutes": 20
   },
   {
    "key": "w3-3",
    "block": 3,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 2 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w3-4",
    "block": 3,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "4 × 30m · 70–80%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 30,
      "effort": "70–80%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w3-5",
    "block": 3,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "25–30 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w4-1",
    "block": 4,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 3 × 20m · เบา + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 20,
      "effort": "เบา"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 1,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 1,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 1,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 1,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w4-2",
    "block": 4,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "20–25 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 20
    },
    "minutes": 20
   },
   {
    "key": "w4-3",
    "block": 4,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 1 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 1,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 1,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 1,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 1,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w4-4",
    "block": 4,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "3 × 20m · เบา",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 20,
      "effort": "เบา"
     }
    },
    "minutes": 40
   },
   {
    "key": "w4-5",
    "block": 4,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "25–30 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w5-1",
    "block": 5,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 4 × 20m · 75–85% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 20,
      "effort": "75–85%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w5-2",
    "block": 5,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "25–30 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w5-3",
    "block": 5,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 3 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w5-4",
    "block": 5,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "4 × 30m · 75–85%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 30,
      "effort": "75–85%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w5-5",
    "block": 5,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "30–35 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w6-1",
    "block": 6,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 5 × 20m · 80–85% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 5,
      "meters": 20,
      "effort": "80–85%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w6-2",
    "block": 6,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "25–30 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w6-3",
    "block": 6,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 3 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w6-4",
    "block": 6,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "4 × 30m · 80–85%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 30,
      "effort": "80–85%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w6-5",
    "block": 6,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "30–35 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w7-1",
    "block": 7,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 5 × 30m · 80–90% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 5,
      "meters": 30,
      "effort": "80–90%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w7-2",
    "block": 7,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "25–30 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w7-3",
    "block": 7,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 3 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w7-4",
    "block": 7,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "4 × 40m · 80–90%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 40,
      "effort": "80–90%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w7-5",
    "block": 7,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "30–35 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w8-1",
    "block": 8,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 3 × 20m · เบา + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 20,
      "effort": "เบา"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 1,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 1,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 1,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 1,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w8-2",
    "block": 8,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "25–30 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w8-3",
    "block": 8,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 1 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 1,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 1,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 1,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 1,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w8-4",
    "block": 8,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "3 × 30m · เบา",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 30,
      "effort": "เบา"
     }
    },
    "minutes": 40
   },
   {
    "key": "w8-5",
    "block": 8,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "30–35 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w9-1",
    "block": 9,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 4 × 30m · 85–90% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 30,
      "effort": "85–90%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w9-2",
    "block": 9,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "30–35 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w9-3",
    "block": 9,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 3 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w9-4",
    "block": 9,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "3 × 50m · 85–90%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 50,
      "effort": "85–90%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w9-5",
    "block": 9,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "40–45 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 40
    },
    "minutes": 40
   },
   {
    "key": "w10-1",
    "block": 10,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 4 × 30m · 90–95% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 4,
      "meters": 30,
      "effort": "90–95%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w10-2",
    "block": 10,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "30–35 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w10-3",
    "block": 10,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 3 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w10-4",
    "block": 10,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "3 × 60m · 85–90%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 60,
      "effort": "85–90%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w10-5",
    "block": 10,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "40–45 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 40
    },
    "minutes": 40
   },
   {
    "key": "w11-1",
    "block": 11,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 3 × 40m · 90–95% + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 40,
      "effort": "90–95%"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w11-2",
    "block": 11,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "30–35 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w11-3",
    "block": 11,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 3 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w11-4",
    "block": 11,
    "slot": 4,
    "title": "Sprint B",
    "kind": "sprint",
    "summary": "3 × 60m · 90–95%",
    "details": "วอร์มอัพ 15–20 นาที; เริ่มจากท่ายืน ไม่ต้องใช้รองเท้าตะปู; พัก 2–6 นาทีหรือจนฟื้นตัว",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 60,
      "effort": "90–95%"
     }
    },
    "minutes": 40
   },
   {
    "key": "w11-5",
    "block": 11,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "40–45 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 40
    },
    "minutes": 40
   },
   {
    "key": "w12-1",
    "block": 12,
    "slot": 1,
    "title": "Sprint A + Strength A",
    "kind": "sprint",
    "summary": "Sprint 3 × 20m · เบา + เวทขา",
    "details": "วอร์มอัพ 15–20 นาที, A-March/A-Skip, ฝึกเร่งจากท่ายืน; พักเต็ม 2–3 นาที/เที่ยว ก่อนเวทขา",
    "exercises": {
     "sprint": {
      "reps": 3,
      "meters": 20,
      "effort": "เบา"
     },
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 1,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 1,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 1,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 1,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 55
   },
   {
    "key": "w12-2",
    "block": 12,
    "slot": 2,
    "title": "Easy Run",
    "kind": "easy",
    "summary": "30–35 นาที · พูดเป็นประโยคได้",
    "details": "วิ่งช้า หรือสลับวิ่ง–เดินได้ตามการฟื้นตัว หลีกเลี่ยงการฝืนเพซ",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w12-3",
    "block": 12,
    "slot": 3,
    "title": "Strength B",
    "kind": "strength",
    "summary": "เวทขา 1 เซต/ท่า",
    "details": "น้ำหนักปานกลาง เหลือแรงประมาณ 2–3 ครั้งต่อเซต; ไม่เล่นจนหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 1,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 1,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 1,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 1,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 40
   },
   {
    "key": "w12-4",
    "block": 12,
    "slot": 4,
    "title": "100M Time Trial",
    "kind": "sprint",
    "summary": "ทดสอบ 100m หากพร้อม",
    "details": "ทดสอบได้เมื่อแข็งแรง ฟื้นตัวดี และไม่มีอาการเจ็บ; จับเวลาด้วยวิธีที่สม่ำเสมอ หากไม่พร้อมให้เลื่อน",
    "exercises": {
     "sprint": {
      "reps": 1,
      "meters": 100,
      "effort": "ทดสอบเมื่อพร้อม"
     }
    },
    "minutes": 40
   },
   {
    "key": "w12-5",
    "block": 12,
    "slot": 5,
    "title": "Easy Run / Run–Walk",
    "kind": "easy",
    "summary": "40–45 นาที · สบาย",
    "details": "ออกกำลังระดับที่ยังสนทนาได้ ถ้าไม่พร้อมให้ลดเวลา หรือเลือกเดินฟื้นตัว",
    "exercises": {
     "duration": 40
    },
    "minutes": 40
   }
  ]
 },
 {
  "template": {
   "id": "run5k",
   "name": "5K Foundation",
   "category": "Running",
   "blocks": 8,
   "description": "พัฒนาจาก Run–Walk สู่การวิ่ง 5 กม. แบบสบาย",
   "weeks": "8 training blocks",
   "icon": "↗"
  },
  "sessions": [
   {
    "key": "w1-1",
    "block": 1,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "14 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 14
    },
    "minutes": 14
   },
   {
    "key": "w1-2",
    "block": 1,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w1-3",
    "block": 1,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "20 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 20
    },
    "minutes": 20
   },
   {
    "key": "w2-1",
    "block": 2,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "17 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 17
    },
    "minutes": 17
   },
   {
    "key": "w2-2",
    "block": 2,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w2-3",
    "block": 2,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "24 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 24
    },
    "minutes": 24
   },
   {
    "key": "w3-1",
    "block": 3,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "20 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 20
    },
    "minutes": 20
   },
   {
    "key": "w3-2",
    "block": 3,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w3-3",
    "block": 3,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "28 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 28
    },
    "minutes": 28
   },
   {
    "key": "w4-1",
    "block": 4,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "23 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 23
    },
    "minutes": 23
   },
   {
    "key": "w4-2",
    "block": 4,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w4-3",
    "block": 4,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "32 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 32
    },
    "minutes": 32
   },
   {
    "key": "w5-1",
    "block": 5,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "26 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 26
    },
    "minutes": 26
   },
   {
    "key": "w5-2",
    "block": 5,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w5-3",
    "block": 5,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "36 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 36
    },
    "minutes": 36
   },
   {
    "key": "w6-1",
    "block": 6,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "29 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 29
    },
    "minutes": 29
   },
   {
    "key": "w6-2",
    "block": 6,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w6-3",
    "block": 6,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "40 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 40
    },
    "minutes": 40
   },
   {
    "key": "w7-1",
    "block": 7,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "32 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 32
    },
    "minutes": 32
   },
   {
    "key": "w7-2",
    "block": 7,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w7-3",
    "block": 7,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "44 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 44
    },
    "minutes": 44
   },
   {
    "key": "w8-1",
    "block": 8,
    "slot": 1,
    "title": "Run–Walk Foundation",
    "kind": "easy",
    "summary": "35 นาที",
    "details": "วิ่งช้าสลับเดินได้; เน้นความสบายและความต่อเนื่อง",
    "exercises": {
     "duration": 35
    },
    "minutes": 35
   },
   {
    "key": "w8-2",
    "block": 8,
    "slot": 2,
    "title": "Strength & Mobility",
    "kind": "strength",
    "summary": "Squat / Bridge / Calf / Core",
    "details": "เริ่ม 2 เซตต่อท่าและพักเมื่อจำเป็น",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w8-3",
    "block": 8,
    "slot": 3,
    "title": "Long Easy Run",
    "kind": "easy",
    "summary": "45 นาที",
    "details": "วิ่งช้าสม่ำเสมอหรือเดินสลับ ถ้าเหนื่อยผิดปกติให้ลดระยะ",
    "exercises": {
     "duration": 45
    },
    "minutes": 45
   }
  ]
 },
 {
  "template": {
   "id": "strength",
   "name": "Strength Foundation",
   "category": "Strength",
   "blocks": 8,
   "description": "สร้างพื้นฐานความแข็งแรงด้วยท่าหลักที่ทำได้ในยิม",
   "weeks": "8 training blocks",
   "icon": "▦"
  },
  "sessions": [
   {
    "key": "w1-1",
    "block": 1,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w1-2",
    "block": 1,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w1-3",
    "block": 1,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w2-1",
    "block": 2,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w2-2",
    "block": 2,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w2-3",
    "block": 2,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w3-1",
    "block": 3,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w3-2",
    "block": 3,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w3-3",
    "block": 3,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w4-1",
    "block": 4,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w4-2",
    "block": 4,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w4-3",
    "block": 4,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w5-1",
    "block": 5,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w5-2",
    "block": 5,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w5-3",
    "block": 5,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w6-1",
    "block": 6,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w6-2",
    "block": 6,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w6-3",
    "block": 6,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w7-1",
    "block": 7,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 3,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 3,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w7-2",
    "block": 7,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w7-3",
    "block": 7,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 3,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 3,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 3,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 3,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w8-1",
    "block": 8,
    "slot": 1,
    "title": "Full Body A",
    "kind": "strength",
    "summary": "Squat / Hinge / Calf / Core",
    "details": "ใช้ท่าที่ควบคุมได้และเพิ่มน้ำหนักอย่างค่อยเป็นค่อยไป",
    "exercises": {
     "strength": [
      {
       "name": "Goblet Squat",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Romanian Deadlift",
       "sets": 2,
       "reps": "8"
      },
      {
       "name": "Calf Raise",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Plank",
       "sets": 2,
       "reps": "20–30 วินาที"
      }
     ]
    },
    "minutes": 45
   },
   {
    "key": "w8-2",
    "block": 8,
    "slot": 2,
    "title": "Walk & Mobility",
    "kind": "walk",
    "summary": "เดิน 20–30 นาที",
    "details": "วันฟื้นตัวแบบเคลื่อนไหว; ไม่จำเป็นต้องเดินเร็ว",
    "exercises": {
     "duration": 25
    },
    "minutes": 25
   },
   {
    "key": "w8-3",
    "block": 8,
    "slot": 3,
    "title": "Full Body B",
    "kind": "strength",
    "summary": "Single-leg / Bridge / Hamstring / Core",
    "details": "หยุดก่อนถึงภาวะหมดแรง",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 45
   }
  ]
 },
 {
  "template": {
   "id": "wellness",
   "name": "Active Wellness",
   "category": "Wellness",
   "blocks": 6,
   "description": "เดิน เคลื่อนไหว เวทเบา และฟื้นฟูร่างกาย",
   "weeks": "6 training blocks",
   "icon": "♡"
  },
  "sessions": [
   {
    "key": "w1-1",
    "block": 1,
    "slot": 1,
    "title": "Active Walk",
    "kind": "walk",
    "summary": "เดิน 22 นาที",
    "details": "รักษาความสบายและสังเกตการฟื้นตัว",
    "exercises": {
     "duration": 22
    },
    "minutes": 30
   },
   {
    "key": "w1-2",
    "block": 1,
    "slot": 2,
    "title": "Mobility & Strength",
    "kind": "strength",
    "summary": "เวทเบา / ท่าขยับข้อต่อ",
    "details": "ปรับตามความพร้อม ไม่ฝืนอาการเจ็บ",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w1-3",
    "block": 1,
    "slot": 3,
    "title": "Easy Cardio",
    "kind": "easy",
    "summary": "20–35 นาที",
    "details": "วิ่งช้า/เดิน/ปั่นตามสะดวก",
    "exercises": {
     "duration": 22
    },
    "minutes": 30
   },
   {
    "key": "w2-1",
    "block": 2,
    "slot": 1,
    "title": "Active Walk",
    "kind": "walk",
    "summary": "เดิน 24 นาที",
    "details": "รักษาความสบายและสังเกตการฟื้นตัว",
    "exercises": {
     "duration": 24
    },
    "minutes": 30
   },
   {
    "key": "w2-2",
    "block": 2,
    "slot": 2,
    "title": "Mobility & Strength",
    "kind": "strength",
    "summary": "เวทเบา / ท่าขยับข้อต่อ",
    "details": "ปรับตามความพร้อม ไม่ฝืนอาการเจ็บ",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w2-3",
    "block": 2,
    "slot": 3,
    "title": "Easy Cardio",
    "kind": "easy",
    "summary": "20–35 นาที",
    "details": "วิ่งช้า/เดิน/ปั่นตามสะดวก",
    "exercises": {
     "duration": 24
    },
    "minutes": 30
   },
   {
    "key": "w3-1",
    "block": 3,
    "slot": 1,
    "title": "Active Walk",
    "kind": "walk",
    "summary": "เดิน 26 นาที",
    "details": "รักษาความสบายและสังเกตการฟื้นตัว",
    "exercises": {
     "duration": 26
    },
    "minutes": 30
   },
   {
    "key": "w3-2",
    "block": 3,
    "slot": 2,
    "title": "Mobility & Strength",
    "kind": "strength",
    "summary": "เวทเบา / ท่าขยับข้อต่อ",
    "details": "ปรับตามความพร้อม ไม่ฝืนอาการเจ็บ",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w3-3",
    "block": 3,
    "slot": 3,
    "title": "Easy Cardio",
    "kind": "easy",
    "summary": "20–35 นาที",
    "details": "วิ่งช้า/เดิน/ปั่นตามสะดวก",
    "exercises": {
     "duration": 26
    },
    "minutes": 30
   },
   {
    "key": "w4-1",
    "block": 4,
    "slot": 1,
    "title": "Active Walk",
    "kind": "walk",
    "summary": "เดิน 28 นาที",
    "details": "รักษาความสบายและสังเกตการฟื้นตัว",
    "exercises": {
     "duration": 28
    },
    "minutes": 30
   },
   {
    "key": "w4-2",
    "block": 4,
    "slot": 2,
    "title": "Mobility & Strength",
    "kind": "strength",
    "summary": "เวทเบา / ท่าขยับข้อต่อ",
    "details": "ปรับตามความพร้อม ไม่ฝืนอาการเจ็บ",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w4-3",
    "block": 4,
    "slot": 3,
    "title": "Easy Cardio",
    "kind": "easy",
    "summary": "20–35 นาที",
    "details": "วิ่งช้า/เดิน/ปั่นตามสะดวก",
    "exercises": {
     "duration": 28
    },
    "minutes": 30
   },
   {
    "key": "w5-1",
    "block": 5,
    "slot": 1,
    "title": "Active Walk",
    "kind": "walk",
    "summary": "เดิน 30 นาที",
    "details": "รักษาความสบายและสังเกตการฟื้นตัว",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w5-2",
    "block": 5,
    "slot": 2,
    "title": "Mobility & Strength",
    "kind": "strength",
    "summary": "เวทเบา / ท่าขยับข้อต่อ",
    "details": "ปรับตามความพร้อม ไม่ฝืนอาการเจ็บ",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w5-3",
    "block": 5,
    "slot": 3,
    "title": "Easy Cardio",
    "kind": "easy",
    "summary": "20–35 นาที",
    "details": "วิ่งช้า/เดิน/ปั่นตามสะดวก",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w6-1",
    "block": 6,
    "slot": 1,
    "title": "Active Walk",
    "kind": "walk",
    "summary": "เดิน 30 นาที",
    "details": "รักษาความสบายและสังเกตการฟื้นตัว",
    "exercises": {
     "duration": 30
    },
    "minutes": 30
   },
   {
    "key": "w6-2",
    "block": 6,
    "slot": 2,
    "title": "Mobility & Strength",
    "kind": "strength",
    "summary": "เวทเบา / ท่าขยับข้อต่อ",
    "details": "ปรับตามความพร้อม ไม่ฝืนอาการเจ็บ",
    "exercises": {
     "strength": [
      {
       "name": "Split Squat",
       "sets": 2,
       "reps": "8/ข้าง"
      },
      {
       "name": "Glute Bridge",
       "sets": 2,
       "reps": "12"
      },
      {
       "name": "Hamstring Curl",
       "sets": 2,
       "reps": "10"
      },
      {
       "name": "Side Plank",
       "sets": 2,
       "reps": "20 วินาที/ข้าง"
      }
     ]
    },
    "minutes": 30
   },
   {
    "key": "w6-3",
    "block": 6,
    "slot": 3,
    "title": "Easy Cardio",
    "kind": "easy",
    "summary": "20–35 นาที",
    "details": "วิ่งช้า/เดิน/ปั่นตามสะดวก",
    "exercises": {
     "duration": 32
    },
    "minutes": 30
   }
  ]
 }
];
const templates=released.map(x=>({...x.template}));
// Append versions, never edit a released builder. Legacy plans resolve to v1.
const catalog=new Map(released.map(({template:t,sessions})=>[t.id,new Map([[1,{
  template:Object.freeze({...t}),sessions:JSON.stringify(sessions)
}]])]));
const currentVersion=id=>Math.max(...(catalog.get(id)?.keys()??[1]));
function prescription(plan){
  return catalog.get(plan.templateId)?.get(plan.templateVersion??1);
}
function sessionsFor(plan){
  const entry=prescription(plan);
  return entry?JSON.parse(entry.sessions):[];
}
function buildSessions(templateId){
  return sessionsFor({templateId,templateVersion:currentVersion(templateId)});
}
function blankState(name){const id=uid(),planId=uid();return {version:2,activeProfileId:id,profiles:[{id,name:name||"Athlete",plans:[{id:planId,templateId:"sprint100",templateVersion:currentVersion("sprint100"),startedAt:iso(),records:[]}],activePlanId:planId,recovery:[],legacyWorkouts:[],legacyHealth:{}}],createdAt:iso(),updatedAt:iso()}}
function load(namespace){try{const raw=localStorage.getItem(PREFIX+namespace);if(raw){const val=JSON.parse(raw);if(val&&Array.isArray(val.profiles)&&val.version===2)return val}}catch(e){console.warn("V2 storage invalid",e)}return blankState()}
let namespace="guest",state=load(namespace),cloud=null,cloudUser=null,cloudRevision=0,cloudStatus="local",syncBusy=false,syncPending=false,cloudReady=false;
const listeners=new Set();
function notify(){listeners.forEach(fn=>{try{fn()}catch(e){console.error(e)}})}
function store(){return persistState(true)}
function persistState(showAlert){
const previousUpdate=state.updatedAt;
state.updatedAt=iso();try{localStorage.setItem(PREFIX+namespace,JSON.stringify(state))}catch(e){state.updatedAt=previousUpdate;if(showAlert)alert("พื้นที่จัดเก็บเต็ม กรุณาสำรองไฟล์ข้อมูล");return false}notify();if(cloud&&cloudUser){syncPending=true;void sync()}return true}
function profiles(){return state.profiles}
function profile(){return state.profiles.find(x=>x.id===state.activeProfileId)||state.profiles[0]}
function activePlan(){const p=profile();return p&&p.plans.find(x=>x.id===p.activePlanId)}
function planTemplate(pl){return pl?(prescription(pl)?.template??{name:"ไม่รองรับแผนรุ่นนี้",blocks:0}):null}
function marked(plan){const m=new Map();if(plan)for(const r of plan.records||[])m.set(r.key,r);return m}
function planOverview(plan){if(!plan)return null;const ss=sessionsFor(plan),m=marked(plan),completed=ss.filter(s=>m.get(s.key)?.status==="completed").length,skipped=ss.filter(s=>m.get(s.key)?.status==="skipped").length,next=ss.find(s=>!["completed","skipped"].includes(m.get(s.key)?.status));return {unsupported:!prescription(plan),sessions:ss,completed,skipped,total:ss.length,next,percent:ss.length?Math.round((completed+skipped)/ss.length*100):0,adherence:(completed+skipped)?Math.round(completed/(completed+skipped)*100):0,marked:m}}
function sessionByKey(key){const p=activePlan();return p?sessionsFor(p).find(s=>s.key===key):null}
// Keep object identity for Live and other subscribers. No notification on failure.
function saveSelection(owner,key,value,list){
 const had=Object.hasOwn(owner,key),prior=owner[key];
 if(list)list.push(value);
 owner[key]=list?value.id:value;
 if(persistState(false))return true;
 if(list)list.pop();
 if(had)owner[key]=prior;else delete owner[key];
 alert("บันทึกไม่สำเร็จ กรุณาตรวจสอบพื้นที่จัดเก็บแล้วลองอีกครั้ง");
 return false
}
function startPlan(templateId){if(!templates.some(x=>x.id===templateId))throw Error("Unknown template");const p=profile(),newPlan={id:uid(),templateId,templateVersion:currentVersion(templateId),startedAt:iso(),records:[]};return saveSelection(p,"activePlanId",newPlan,p.plans)?newPlan:null}
function selectPlan(planId){const p=profile();if(!p.plans.some(x=>x.id===planId))return;return saveSelection(p,"activePlanId",planId)}
function addProfile(name){name=String(name||"").trim().slice(0,50);if(!name)throw Error("กรุณาระบุชื่อ");const p={id:uid(),name,plans:[],activePlanId:null,recovery:[],legacyWorkouts:[],legacyHealth:{}};return saveSelection(state,"activeProfileId",p,state.profiles)?p:null}
function renameProfile(name){name=String(name||"").trim().slice(0,50);if(!name)throw Error("กรุณาระบุชื่อ");return saveSelection(profile(),"name",name)}
function selectProfile(id){if(!state.profiles.some(x=>x.id===id))return;return saveSelection(state,"activeProfileId",id)}
function recordSession(key,values){const p=activePlan(),session=sessionByKey(key);if(!p||!session)throw Error("ไม่พบ Session");const status=values.status||"completed";
if(status==="skipped" && values.confirmSkip!==true)throw Error("กรุณายืนยันการข้าม Session");
if(!["completed","partial","skipped"].includes(status))throw Error("Invalid status");const r={id:uid(),key,at:iso(),status,mode:values.mode||"quick",date:values.date||day(),duration:num(values.duration),distanceKm:num(values.distanceKm),avgHr:num(values.avgHr),maxHr:num(values.maxHr),rpe:num(values.rpe),sprintSeconds:num(values.sprintSeconds),...(["manual","gps","electronic"].includes(values.timingMethod)&&num(values.sprintSeconds)>0&&num(values.sprintMeters)>0?{timingMethod:values.timingMethod}:{}),sprintMeters:num(values.sprintMeters),repsDone:num(values.repsDone),...(values.mode==="live"&&Array.isArray(values.repTimes)&&values.repTimes.length&&values.repTimes.length<=100?{repTimes:values.repTimes.reduce((rows,row)=>window.P100repbook.record(rows,row),[])}:{}),sets:values.sets||"",notes:String(values.notes||"").slice(0,2000),source:"self-reported"};
// A failed write must not advance the plan or leave a phantom record on retry.
const previous=p.records;
p.records=[...(previous||[]),r];
if(!persistState(false)){
  p.records=previous;
  throw Error("บันทึกการฝึกไม่สำเร็จ ตรวจสอบพื้นที่จัดเก็บแล้วลองอีกครั้งก่อนปิดหน้านี้");
}
return r}
function recordRecovery(val){const p=profile(),d=val.date||day(),previous=p.recovery.find(x=>x.date===d)||{},r={...previous,date:d,updatedAt:iso(),source:"manual-check-in"};for(const key of ["sleep","rhr","hrv","fatigue","soreness","weight"]){if(val[key]!==undefined&&val[key]!==null&&val[key]!=="")r[key]=num(val[key])}if(val.notes!==undefined&&val.notes!=="")r.notes=String(val.notes).slice(0,1000);
const prior=p.recovery;
p.recovery=[...prior.filter(x=>x.date!==d),r].sort((a,b)=>b.date.localeCompare(a.date));
if(store())return true;
p.recovery=prior;
return false;
}
function history(){const p=profile();const out=[];for(const plan of p.plans){const map=new Map(sessionsFor(plan).map(s=>[s.key,s]));for(const rec of plan.records)out.push({...rec,title:map.get(rec.key)?.title||rec.key,template:planTemplate(plan)?.name||""})}return out.sort((a,b)=>b.at.localeCompare(a.at))}
function lastHardSprint(){return history().find(x=>x.status==="completed"&&/Sprint|100M/.test(x.title))}
function readiness(session){const messages=[];if(!session)return messages;
const recent=profile().recovery[0];if(recent&&((recent.fatigue||0)>=4||(recent.soreness||0)>=4)&&((Date.now()-Date.parse(recent.date+"T12:00:00"))/86400000)<3)messages.push("Daily Check-in ล่าสุดระบุความล้าหรือปวดเมื่อยสูง ควรพักหรือปรับลดความหนัก");
if(session.kind==="sprint"){const prev=lastHardSprint();if(prev&&Date.now()-Date.parse(prev.at)<48*3600000)messages.push("คุณเพิ่งบันทึก Sprint ภายใน 48 ชั่วโมง ควรพักให้เพียงพอก่อนซ้อมความเร็วสูง");}
return messages}
function importLegacy(force=false){
 const p=profile();if(!force&&localStorage.getItem(PREFIX+"legacy-migrated"))return false;
 try{
  const old=JSON.parse(localStorage.getItem(LEGACY)||"null");if(!old)return false;
  p.legacyWorkouts=p.legacyWorkouts||[];
  const known=new Set(p.legacyWorkouts.map(x=>x.id));
  for(const x of (Array.isArray(old.sessions)?old.sessions:[])){if(!known.has(x.id)){p.legacyWorkouts.push(x);known.add(x.id)}}
  p.legacyHealth={...p.legacyHealth,...(old.health||{})};
  const days=new Set([...Object.keys(old.health||{}),...Object.keys(old.manual||{})]);
  p.recovery=p.recovery||[];
  for(const date of days){
   const oldVal={...(old.health?.[date]||{}),...(old.manual?.[date]||{})};
   let row=p.recovery.find(x=>x.date===date);
   if(!row){row={date,source:"legacy-v1",updatedAt:iso()};p.recovery.push(row)}
   for(const key of ["sleep","rhr","hrv","weight","fatigue","soreness"]){
     if((row[key]===undefined||row[key]===null)&&oldVal[key]!==undefined&&oldVal[key]!==null&&oldVal[key]!=="")row[key]=num(oldVal[key]);
   }
   if(!row.notes&&oldVal.notes)row.notes=String(oldVal.notes).slice(0,1000);
  }
  p.recovery.sort((a,b)=>b.date.localeCompare(a.date));
  localStorage.setItem(PREFIX+"legacy-migrated","1");store();return true
 }catch(e){console.warn(e);return false}
}
function backup(){return JSON.stringify(state,null,2)}
function restore(json){const data=typeof json==="string"?JSON.parse(json):json;if(!data||data.version!==2||!Array.isArray(data.profiles)||!data.profiles.length)throw Error("ไฟล์สำรองไม่ใช่ PROJECT 100M V2");const prior=state;state=data;if(!persistState(false)){state=prior;throw Error("พื้นที่จัดเก็บไม่เพียงพอ")}}
function coachReport(){const p=profile(),pl=activePlan(),ov=planOverview(pl),rows=history().slice(0,100),r=p.recovery.slice(0,40),lines=["# PROJECT 100M — Coach Report","Generated: "+iso(),"Profile: "+p.name,"Plan: "+(planTemplate(pl)?.name||"None"),"Completed: "+(ov?.completed||0)+"/"+(ov?.total||0),"Next: "+(ov?.next?.title||"None"),"","## Workouts"];for(const x of rows)lines.push("- "+x.date+" | "+x.title+" | "+x.status+" | RPE "+(x.rpe??"?")+" | "+(x.duration??"?")+" min | "+(x.distanceKm??"?")+" km | HR "+(x.avgHr??"?")+" bpm | 100m "+(x.sprintSeconds??"?")+" s | "+x.notes.replace(/\n/g," "));lines.push("","## Apple Health workouts (Imported; not proof of plan completion)");for(const x of (p.appleWorkouts||[]).slice(0,50))lines.push("- "+x.date+" | "+x.kind+" | "+(x.duration??"?")+" min | "+(x.distanceKm??"?")+" km | HR avg "+(x.avgHr??"?")+" bpm, max "+(x.maxHr??"?")+" bpm");lines.push("","## Recovery");for(const x of r)lines.push("- "+x.date+": sleep "+(x.sleep??"?")+"h RHR "+(x.rhr??"?")+" HRV "+(x.hrv??"?")+" fatigue "+(x.fatigue??"?")+" soreness "+(x.soreness??"?")+" "+x.notes.replace(/\n/g," "));lines.push("","Review training quality, sprint exposure, recovery and next safe progression. Do not diagnose heart conditions.");return lines.join("\n")}
async function sync(){if(!cloud||!cloudUser||syncBusy)return;syncBusy=true;try{while(syncPending){syncPending=false;const payload=JSON.parse(JSON.stringify(state));const {data,error}=await cloud.rpc("save_training_state",{p_expected_revision:cloudRevision,p_payload:payload});if(error)throw error;if(data===null){cloudStatus="conflict";syncPending=false;notify();return}cloudRevision=Number(data);cloudStatus="synced";notify()}}catch(e){cloudStatus="error: "+e.message;notify()}finally{syncBusy=false}}
async function pullCloud(force=false){if(!cloud||!cloudUser)throw Error("Cloud not connected");const {data,error}=await cloud.from("training_states").select("revision,payload").eq("user_id",cloudUser.id).maybeSingle();if(error)throw error;const remote=data?.payload;
if(remote&&Array.isArray(remote.profiles)){if(force||!localStorage.getItem(PREFIX+namespace)){state=remote;localStorage.setItem(PREFIX+namespace,JSON.stringify(state))}else if(JSON.stringify(state)!==JSON.stringify(remote)){const k=PREFIX+namespace+"-before-cloud-"+Date.now();localStorage.setItem(k,JSON.stringify(state));state=remote;localStorage.setItem(PREFIX+namespace,JSON.stringify(state))}cloudRevision=Number(data.revision)||0;cloudStatus="synced"}
else{cloudRevision=0;cloudStatus="ready";const guest=load("guest"),chosen=guest.profiles.find(x=>x.id===guest.activeProfileId);if(chosen&&(chosen.plans.some(x=>x.records.length)||chosen.recovery.length||chosen.legacyWorkouts?.length)){if(confirm("บัญชีนี้ยังไม่มีข้อมูลคลาวด์ ต้องการคัดลอกเฉพาะโปรไฟล์ "+chosen.name+" จากเครื่องนี้ขึ้นบัญชีนี้หรือไม่?")){state={...guest,profiles:[JSON.parse(JSON.stringify(chosen))],activeProfileId:chosen.id,updatedAt:iso()};localStorage.setItem(PREFIX+namespace,JSON.stringify(state));syncPending=true;void sync()}}}notify()}
async function switchCloudUser(user){if(!user)return;if(cloudUser&&cloudUser.id===user.id)return;cloudUser=user;namespace=user.id;state=load(namespace);cloudStatus="connecting";notify();try{await pullCloud(false)}catch(e){cloudStatus="error: "+e.message;notify()}}
async function initCloud(){const cfg=window.PROJECT100M_CONFIG||{};if(!cfg.url||!cfg.publishableKey){cloudStatus="not-configured";notify();return}if(!window.supabase?.createClient){cloudStatus="library-unavailable";notify();return}
try{cloud=window.supabase.createClient(cfg.url,cfg.publishableKey,{auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}});const {data,error}=await cloud.auth.getSession();if(error)throw error;if(data?.session?.user)await switchCloudUser(data.session.user);else{cloudStatus="signed-out";notify()}cloud.auth.onAuthStateChange((event,session)=>{setTimeout(async()=>{if(session?.user){if(!cloudUser||cloudUser.id!==session.user.id)await switchCloudUser(session.user)}else if(event==="SIGNED_OUT"){cloudUser=null;namespace="guest";state=load("guest");cloudStatus="signed-out";notify()}},0)})}catch(e){cloudStatus="error: "+e.message;notify()}}
async function signIn(email){if(!cloud)throw Error("ยังไม่ได้ตั้งค่า Supabase");const {error}=await cloud.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});if(error)throw error;return true}
async function signOut(){if(!cloud)return;const {error}=await cloud.auth.signOut();if(error)throw error;cloudUser=null;namespace="guest";state=load("guest");cloudStatus="signed-out";notify()}
const api={templates,buildSessions,sessionsFor,num,day,iso,get state(){return state},get namespace(){return namespace},get cloudStatus(){return cloudStatus},get cloudUser(){return cloudUser},get cloudRevision(){return cloudRevision},profile,profiles,activePlan,planTemplate,planOverview,sessionByKey,startPlan,selectPlan,addProfile,renameProfile,selectProfile,recordSession,recordRecovery,history,readiness,importLegacy,backup,restore,coachReport,store,onChange:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},initCloud,signIn,signOut,sync:async()=>{syncPending=true;await sync()},pullCloud};
window.P100=api;
})();
