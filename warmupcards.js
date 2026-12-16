// Display-only DRAFT Thai movement glossary. Synthetic authoring text.
// Not medical advice, not a prescription: no doses, sets, durations or intensities.
// Order and names mirror training-draft.mjs `warmups`.
'use strict';

const COACH = 'ชื่อท่านี้ยังกำกวม ต้องให้โค้ชยืนยันความหมายก่อนใช้งาน';

function card(o) {
  const out = {
    name: o.name,
    status: 'draft',
    description: o.description,
    purpose: o.purpose,
    muscles: o.muscles.slice(),
    techniqueCues: o.techniqueCues.slice(),
    commonMistakes: o.commonMistakes.slice(),
    equipment: o.equipment.slice(),
    simpler: o.simpler === undefined ? null : o.simpler,
    progression: o.progression === undefined ? null : o.progression,
    safety: o.safety,
    difficulty: o.difficulty,
    needsCoachClarification: o.needsCoachClarification === true,
    mediaRef: null
  };
  for (const k of ['muscles', 'techniqueCues', 'commonMistakes', 'equipment']) Object.freeze(out[k]);
  return Object.freeze(out);
}

const SAFE = 'หยุดทันทีหากรู้สึกเจ็บหรือผิดปกติ และปรึกษาโค้ชหรือผู้เชี่ยวชาญ';

const cards = Object.freeze([
  card({
    name: 'General warm-up',
    description: 'การเคลื่อนไหวเบา ๆ ทั่วร่างกายเพื่อเตรียมตัวก่อนเข้าสู่ท่าเฉพาะ',
    purpose: 'ค่อย ๆ เตรียมร่างกายและสมาธิให้พร้อมก่อนฝึก',
    muscles: ['ทั้งร่างกาย'],
    techniqueCues: ['เริ่มช้าแล้วค่อย ๆ เพิ่มจังหวะ', 'หายใจสม่ำเสมอ'],
    commonMistakes: ['รีบข้ามไปท่าหนักเร็วเกินไป'],
    equipment: [],
    simpler: 'เดินเร็วสลับแกว่งแขน',
    progression: 'วิ่งเหยาะเบา ๆ',
    safety: SAFE,
    difficulty: 'basic'
  }),
  card({
    name: 'Forward Lunge',
    description: 'ก้าวขาไปข้างหน้าแล้วย่อเข่าลง ก่อนดันกลับท่าเริ่มต้น',
    purpose: 'ฝึกการทรงตัวและการเคลื่อนไหวของสะโพกในทิศหน้า-หลัง',
    muscles: ['ต้นขาด้านหน้า', 'กล้ามเนื้อสะโพก', 'ต้นขาด้านหลัง'],
    techniqueCues: ['ลำตัวตั้งตรง', 'เข่าหน้าชี้ไปทางเดียวกับปลายเท้า'],
    commonMistakes: ['เข่าบิดเข้าด้านใน', 'ลำตัวโน้มไปข้างหน้ามากเกินไป'],
    equipment: [],
    simpler: 'ย่อในระยะสั้นลงโดยจับราวช่วยทรงตัว',
    progression: 'ลันจ์เดินต่อเนื่อง',
    safety: SAFE,
    difficulty: 'basic'
  }),
  card({
    name: 'Lateral Lunge',
    description: 'ก้าวขาออกด้านข้างแล้วนั่งลงบนขาข้างที่ก้าว อีกขาเหยียดตรง',
    purpose: 'เพิ่มการเคลื่อนไหวของสะโพกในทิศด้านข้าง',
    muscles: ['ต้นขาด้านใน', 'กล้ามเนื้อสะโพก', 'ต้นขาด้านหน้า'],
    techniqueCues: ['ดันสะโพกไปด้านหลัง', 'ฝ่าเท้าทั้งสองแนบพื้น'],
    commonMistakes: ['ส้นเท้ายกขึ้น', 'หลังงอ'],
    equipment: [],
    simpler: 'ก้าวแคบลงและย่อน้อยลง',
    progression: null,
    safety: SAFE,
    difficulty: 'basic'
  }),
  card({
    name: 'Forward Pogo Hops',
    description: 'กระโดดเบา ๆ ต่อเนื่องไปข้างหน้าโดยใช้ข้อเท้าเป็นหลัก เข่าเกือบตรง',
    purpose: 'ฝึกความไวและความยืดหยุ่นของข้อเท้าในทิศไปข้างหน้า',
    muscles: ['น่อง', 'เอ็นร้อยหวาย', 'กล้ามเนื้อเท้า'],
    techniqueCues: ['ลงด้วยปลายเท้า', 'สัมผัสพื้นให้สั้นและเบา'],
    commonMistakes: ['งอเข่ามากเกินไป', 'ลงส้นเท้าหนัก'],
    equipment: ['พื้นเรียบไม่ลื่น'],
    simpler: 'โพโกอยู่กับที่',
    progression: 'เพิ่มระยะการเคลื่อนที่ตามคำแนะนำของโค้ช',
    safety: SAFE,
    difficulty: 'advanced'
  }),
  card({
    name: 'Lateral Pogo Hops',
    description: 'กระโดดโพโกเบา ๆ สลับไปทางซ้ายและขวา',
    purpose: 'ฝึกความไวของข้อเท้าและการควบคุมในทิศด้านข้าง',
    muscles: ['น่อง', 'กล้ามเนื้อรอบข้อเท้า', 'สะโพกด้านข้าง'],
    techniqueCues: ['ลำตัวนิ่ง', 'เท้าลงพร้อมกันทั้งสองข้าง'],
    commonMistakes: ['ลำตัวเอียงตามทิศกระโดด', 'ข้อเท้าพับ'],
    equipment: ['พื้นเรียบไม่ลื่น'],
    simpler: 'โพโกอยู่กับที่',
    progression: null,
    safety: SAFE,
    difficulty: 'advanced'
  }),
  card({
    name: 'Diagonal Pogo Hops',
    description: 'กระโดดโพโกเบา ๆ ในแนวทแยงสลับทิศ',
    purpose: 'ฝึกการควบคุมข้อเท้าเมื่อเปลี่ยนทิศหลายแนว',
    muscles: ['น่อง', 'กล้ามเนื้อรอบข้อเท้า', 'แกนกลางลำตัว'],
    techniqueCues: ['มองไปข้างหน้า', 'ลงเบาและเด้งต่อทันที'],
    commonMistakes: ['ลงไม่มั่นคงก่อนเด้งต่อ'],
    equipment: ['พื้นเรียบไม่ลื่น'],
    simpler: 'โพโกด้านข้าง',
    progression: null,
    safety: SAFE,
    difficulty: 'advanced'
  }),
  card({
    name: 'High Knees',
    description: 'ยกเข่าสลับขึ้นสูงด้านหน้าขณะเคลื่อนที่ช้า ๆ หรืออยู่กับที่',
    purpose: 'ฝึกการยกเข่าและจังหวะแขนขาที่สัมพันธ์กัน',
    muscles: ['กล้ามเนื้องอสะโพก', 'น่อง', 'แกนกลางลำตัว'],
    techniqueCues: ['ลำตัวตั้งตรง', 'ลงด้วยปลายเท้าใต้ลำตัว'],
    commonMistakes: ['เอนหลังไปด้านหลัง', 'แขนไม่แกว่งตามจังหวะ'],
    equipment: [],
    simpler: 'เดินยกเข่า',
    progression: null,
    safety: SAFE,
    difficulty: 'basic'
  }),
  card({
    name: 'Butt Kicks',
    description: 'พับส้นเท้าขึ้นหาสะโพกสลับข้างขณะเคลื่อนที่เบา ๆ',
    purpose: 'ฝึกการพับขาหลังและจังหวะการวิ่ง',
    muscles: ['ต้นขาด้านหลัง', 'ต้นขาด้านหน้า'],
    techniqueCues: ['เข่าชี้ลงพื้น', 'จังหวะสั้นและเบา'],
    commonMistakes: ['เข่าพุ่งไปข้างหน้ามาก', 'ลำตัวงอ'],
    equipment: [],
    simpler: 'เดินพับส้นเท้า',
    progression: null,
    safety: SAFE,
    difficulty: 'basic'
  }),
  card({
    name: 'A-Skip',
    description: 'สคิปจังหวะสั้นพร้อมยกเข่าแล้วตบเท้าลงใต้ลำตัว',
    purpose: 'ฝึกท่าทางการวิ่งและจังหวะของการวางเท้า',
    muscles: ['กล้ามเนื้องอสะโพก', 'น่อง', 'กล้ามเนื้อสะโพก'],
    techniqueCues: ['เท้าลงใต้สะโพก', 'แขนสัมพันธ์กับขาฝั่งตรงข้าม'],
    commonMistakes: ['เท้าลงหน้าลำตัวเกินไป', 'จังหวะไม่สม่ำเสมอ'],
    equipment: [],
    simpler: 'เดิน A-march',
    progression: null,
    safety: SAFE,
    difficulty: 'advanced'
  }),
  card({
    name: 'Quick Times',
    description: 'ท่าจังหวะเท้าเร็ว (ฉบับร่าง) — ' + COACH,
    purpose: 'คาดว่าเกี่ยวกับความถี่ของการวางเท้า รอโค้ชยืนยัน',
    muscles: ['น่อง', 'กล้ามเนื้องอสะโพก'],
    techniqueCues: ['รอโค้ชกำหนดคิวเทคนิค'],
    commonMistakes: ['รอโค้ชกำหนด'],
    equipment: [],
    simpler: null,
    progression: null,
    safety: SAFE,
    difficulty: 'basic',
    needsCoachClarification: true
  }),
  card({
    name: 'Prime Times',
    description: 'ท่าเตรียมจังหวะ (ฉบับร่าง) — ' + COACH,
    purpose: 'ยังไม่ระบุวัตถุประสงค์ รอโค้ชยืนยัน',
    muscles: [],
    techniqueCues: ['รอโค้ชกำหนดคิวเทคนิค'],
    commonMistakes: ['รอโค้ชกำหนด'],
    equipment: [],
    simpler: null,
    progression: null,
    safety: SAFE,
    difficulty: 'basic',
    needsCoachClarification: true
  }),
  card({
    name: 'Power Skips for Height',
    description: 'สคิปโดยเน้นส่งตัวขึ้นในแนวตั้งพร้อมยกเข่าและแขน',
    purpose: 'ฝึกการส่งแรงจากพื้นในแนวตั้งอย่างประสานกัน',
    muscles: ['น่อง', 'กล้ามเนื้อสะโพก', 'ต้นขาด้านหน้า'],
    techniqueCues: ['แขนเหวี่ยงขึ้นพร้อมเข่า', 'ลงอย่างนุ่มนวลและควบคุมได้'],
    commonMistakes: ['ลงหนักไม่ควบคุม', 'ลำตัวเอนหลัง'],
    equipment: ['พื้นเรียบไม่ลื่น'],
    simpler: 'A-Skip',
    progression: null,
    safety: SAFE,
    difficulty: 'advanced'
  }),
  card({
    name: 'Power Skips for Distance',
    description: 'สคิปโดยเน้นส่งตัวไปข้างหน้าในแนวนอนอย่างต่อเนื่อง',
    purpose: 'ฝึกการส่งแรงจากพื้นไปข้างหน้าอย่างประสานกัน',
    muscles: ['กล้ามเนื้อสะโพก', 'ต้นขาด้านหลัง', 'น่อง'],
    techniqueCues: ['ดันพื้นไปด้านหลัง', 'รักษาลำตัวให้มั่นคง'],
    commonMistakes: ['ก้าวยาวจนเสียการทรงตัว'],
    equipment: ['พื้นเรียบไม่ลื่น', 'พื้นที่โล่ง'],
    simpler: 'Power Skips for Height',
    progression: null,
    safety: SAFE,
    difficulty: 'advanced'
  }),
  card({
    name: 'Progressive acceleration runs',
    description: 'วิ่งโดยค่อย ๆ เพิ่มความเร็วอย่างนุ่มนวล ไม่ใช่การวิ่งสุดแรง',
    purpose: 'เชื่อมการวอร์มอัพเข้าสู่การวิ่งเร็วอย่างค่อยเป็นค่อยไป',
    muscles: ['ขาทั้งหมด', 'กล้ามเนื้อสะโพก', 'แกนกลางลำตัว'],
    techniqueCues: ['เริ่มผ่อนคลาย', 'เพิ่มความเร็วอย่างราบรื่น'],
    commonMistakes: ['เร่งกระชากในช่วงแรก', 'เกร็งไหล่และมือ'],
    equipment: ['ลู่วิ่งหรือพื้นที่โล่ง'],
    simpler: 'วิ่งเหยาะแล้วเพิ่มจังหวะเล็กน้อย',
    progression: null,
    safety: SAFE,
    difficulty: 'advanced'
  })
]);

const P100warmupcards = Object.freeze({ cards });
if (typeof module !== 'undefined' && module.exports) module.exports = P100warmupcards;
if (typeof window !== 'undefined') window.P100warmupcards = P100warmupcards;
