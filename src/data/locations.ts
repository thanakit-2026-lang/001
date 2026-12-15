export type CampusZone = 'front' | 'center' | 'left' | 'right';

export interface CampusLocation {
  id: string;
  name: string;
  shortName: string;
  zone: CampusZone;
  zoneLabel: string;
  category: string;
  description: string;
  highlights: string[];
  /** World position of the center of the landmark (ground level y = 0) */
  position: [number, number, number];
  /** Vertical offset for the floating Thai label above the landmark */
  labelHeight: number;
  /** Ideal camera offset relative to landmark when zooming in */
  cameraOffset: [number, number, number];
  /** Slight look-at height offset */
  targetYOffset?: number;
  accentColor: string;
}

export const ZONE_METADATA: Record<CampusZone, { label: string; color: string }> = {
  front: { label: 'ด้านหน้า (ทิศใต้)', color: '#d97706' },
  center: { label: 'โซนกลาง', color: '#db2777' },
  left: { label: 'โซนซ้าย', color: '#0d9488' },
  right: { label: 'โซนขวา', color: '#16a34a' },
};

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  // ด้านหน้า (ทิศใต้)
  {
    id: 'entrance',
    name: 'ป้ายทางเข้า วิทยาลัยเทคโนโลยีพะเยา',
    shortName: 'ป้ายวิทยาลัยเทคโนโลยีพะเยา',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    category: 'ทางเข้าหลัก',
    description:
      'ซุ้มประตูทางเข้าหลักของวิทยาลัยเทคโนโลยีพะเยา ต้อนรับนักเรียน นักศึกษา และผู้มาเยี่ยมชมเข้าสู่พื้นที่เรียนรู้เกษตรชีววิถี',
    highlights: ['ซุ้มป้ายชื่อสถาบัน', 'แปลงดอกดาวเรืองต้อนรับ', 'โคมไฟส่องสว่างประตูทางเข้า'],
    position: [0, 0, 27.5],
    labelHeight: 6.4,
    cameraOffset: [0, 6.2, 13.5],
    targetYOffset: 2.2,
    accentColor: '#b45309',
  },
  {
    id: 'sufficiency-sign',
    name: 'ศูนย์การเรียนรู้เศรษฐกิจพอเพียง',
    shortName: 'ศูนย์การเรียนรู้เศรษฐกิจพอเพียง',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    category: 'ป้ายศูนย์การเรียนรู้',
    description:
      'ป้ายไม้แกะสลักขนาดใหญ่ประจำศูนย์การเรียนรู้เศรษฐกิจพอเพียง ด้านหน้าทางเข้าทิศใต้ รายล้อมด้วยแปลงดอกไม้สีเหลืองสดใส',
    highlights: ['ป้ายไม้โค้งขนาดใหญ่', 'แนวแปลงดอกไม้ทิศใต้', 'จุดถ่ายภาพประจำศูนย์'],
    position: [0, 0, 20.5],
    labelHeight: 5.1,
    cameraOffset: [2.5, 4.8, 10.5],
    targetYOffset: 1.6,
    accentColor: '#92400e',
  },

  // โซนกลาง
  {
    id: 'welcome-sign',
    name: 'ป้ายยินดีต้อนรับ',
    shortName: 'ยินดีต้อนรับ',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    category: 'จุดต้อนรับ',
    description:
      'ป้ายไม้ยินดีต้อนรับผู้มาเยือนบริเวณลานกลาง เชื่อมต่อเส้นทางเดินไปยังซุ้มพวงชมพูและฐานเรียนรู้ทั้งฝั่งซ้ายและขวา',
    highlights: ['ป้ายไม้ตกแต่งใบไม้', 'ทางแยกสู่ฐานการเรียนรู้', 'โคมไฟทางเดินโซนกลาง'],
    position: [4.6, 0, 14.5],
    labelHeight: 3.4,
    cameraOffset: [4.2, 3.8, 7.8],
    targetYOffset: 1.1,
    accentColor: '#ca8a04',
  },
  {
    id: 'coral-vine-arch',
    name: 'ซุ้มพวงชมพู',
    shortName: 'ซุ้มพวงชมพู',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    category: 'จุดพักผ่อนและทางเดิน',
    description:
      'ซุ้มไม้ระแนงกลางสวนที่ปกคลุมด้วยดอกพวงชมพูสีสดใส ขนาบข้างด้วยกระถางดอกไม้สีเหลืองเรียงราย พร้อมไฟประดับซุ้มยามค่ำคืน',
    highlights: ['ซุ้มดอกพวงชมพูสีชมพูสด', 'แนวกระถางดอกไม้ 6 กระถาง', 'ไฟสายประดับซุ้มกลางคืน'],
    position: [0, 0, 6.5],
    labelHeight: 5.0,
    cameraOffset: [5.5, 4.5, 10.0],
    targetYOffset: 1.8,
    accentColor: '#ec4899',
  },
  {
    id: 'banana-grove',
    name: 'สวนกล้วย',
    shortName: 'สวนกล้วย',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    category: 'แปลงเกษตร',
    description:
      'พื้นที่ปลูกกล้วยน้ำว้าและกล้วยพันธุ์พื้นเมืองบริเวณโซนกลางตอนบน ให้ร่มเงาและความชุ่มชื้น พร้อมต้นไม้ใหญ่ให้ร่มรื่น',
    highlights: ['ต้นกล้วยออกเครือและหัวปลี', 'ต้นไม้ใหญ่ให้ร่มเงา', 'การใช้ประโยชน์จากทุกส่วนของกล้วย'],
    position: [-1.5, 0, -14.5],
    labelHeight: 6.2,
    cameraOffset: [6.5, 6.0, 11.5],
    targetYOffset: 2.0,
    accentColor: '#65a30d',
  },

  // โซนซ้าย
  {
    id: 'reception',
    name: 'ซุ้มรับรอง',
    shortName: 'ซุ้มรับรอง',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'อาคารรับรอง',
    description:
      'เรือนรับรองทรงน่ารักหลังคาสีอิฐ พร้อมปล่องไฟและไม้ผลข้างบ้าน ใช้สำหรับต้อนรับคณะศึกษาดูงานและประชุมวางแผนกิจกรรม',
    highlights: ['เรือนรับรองอบอุ่น', 'ไฟหน้าต่างสว่างตอนกลางคืน', 'ต้นไม้ผลข้างซุ้ม'],
    position: [-12, 0, 14.5],
    labelHeight: 6.4,
    cameraOffset: [6.5, 5.2, 11.0],
    targetYOffset: 2.0,
    accentColor: '#dc2626',
  },
  {
    id: 'nursery',
    name: 'โรงเพาะชำ',
    shortName: 'โรงเพาะชำ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'อาคารเพาะปลูก',
    description:
      'เรือนกระจกโครงสีเขียวเข้มสำหรับเพาะกล้าไม้ ผักสวนครัว และสมุนไพร ควบคุมความชื้นและแสงแดดให้ต้นกล้าแข็งแรง',
    highlights: ['เรือนกระจกเพาะกล้าไม้', 'ชั้นวางกระถางต้นกล้า', 'แสงไฟอุ่นภายในเรือนกระจก'],
    position: [-22, 0, 12.5],
    labelHeight: 5.5,
    cameraOffset: [6.5, 4.8, 10.5],
    targetYOffset: 1.6,
    accentColor: '#059669',
  },
  {
    id: 'chrysanthemum-plot',
    name: 'แปลงเก๊กฮวย',
    shortName: 'เก๊กฮวย',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'แปลงสมุนไพร',
    description:
      'แปลงปลูกดอกเก๊กฮวยสีเหลืองทองและสีขาวสะอาดตา สำหรับแปรรูปเป็นเครื่องดื่มสมุนไพรเพื่อสุขภาพของศูนย์การเรียนรู้',
    highlights: ['แปลงดอกเก๊กฮวยสีเหลืองทอง', 'การปลูกแบบเกษตรอินทรีย์', 'เก็บเกี่ยวแปรรูปสมุนไพร'],
    position: [-28.5, 0, 6.5],
    labelHeight: 3.3,
    cameraOffset: [5.5, 4.6, 8.8],
    targetYOffset: 0.7,
    accentColor: '#eab308',
  },
  {
    id: 'pig-pen',
    name: 'คอกหมู',
    shortName: 'คอกหมู',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'ปศุสัตว์ชีววิถี',
    description:
      'โรงเรือนเลี้ยงสุกรหลุมชีววิถีสีแดงสดใส ลดกลิ่นด้วยจุลินทรีย์ EM และนำมูลสุกรไปผลิตปุ๋ยอินทรีย์คุณภาพสูง',
    highlights: ['โรงเรือนสีแดงหลังคาจั่ว', 'สุกรน่ารักในคอกสะอาด', 'ระบบจัดการกลิ่นด้วยชีววิถี'],
    position: [-22, 0, 1.5],
    labelHeight: 5.4,
    cameraOffset: [7.0, 4.8, 10.5],
    targetYOffset: 1.6,
    accentColor: '#e11d48',
  },
  {
    id: 'microbial-bank',
    name: 'ธนาคารจุลินทรีย์',
    shortName: 'ธนาคารจุลินทรีย์',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'ฐานผลิตปุ๋ยและEM',
    description:
      'อาคารรวบรวมและเพาะเลี้ยงหัวเชื้อจุลินทรีย์ท้องถิ่น น้ำหมักชีวภาพ และสารปรับปรุงดิน เพื่อแจกจ่ายใช้ในแปลงเกษตรทั่วศูนย์ฯ',
    highlights: ['ถังหมักจุลินทรีย์และน้ำหมัก', 'ขวดเพาะเชื้อชีวภาพ', 'ไฟโรงเรือนสว่างตอนกลางคืน'],
    position: [-28.5, 0, -4.5],
    labelHeight: 4.8,
    cameraOffset: [6.2, 4.6, 9.2],
    targetYOffset: 1.4,
    accentColor: '#0284c7',
  },
  {
    id: 'frog-pond',
    name: 'บ่อกบ',
    shortName: 'บ่อกบ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'ประมงน้ำจืด',
    description:
      'บ่อเลี้ยงกบระบบนิเวศจำลอง มีใบบัวและกอหญ้าริมบ่อช่วยให้กบอาศัยอย่างเป็นธรรมชาติ ลดความเครียดและโตไว',
    highlights: ['บ่อน้ำใสพร้อมใบบัว', 'กบน่ารักบนใบบัว', 'แนวหินและกกริมบ่อ'],
    position: [-12, 0, 6.2],
    labelHeight: 3.3,
    cameraOffset: [6.2, 4.8, 8.8],
    targetYOffset: 0.6,
    accentColor: '#16a34a',
  },
  {
    id: 'fish-pond-2',
    name: 'บ่อปลา (โซนกลางซ้าย)',
    shortName: 'บ่อปลา',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'ประมงน้ำจืด',
    description:
      'บ่อเลี้ยงปลานิลและปลาตะเพียน ใช้น้ำหมักชีวภาพปรับสมดุลน้ำและเลี้ยงควบคู่กับพืชริมน้ำตามแนวทางเกษตรผสมผสาน',
    highlights: ['ฝูงปลาว่ายน้ำในบ่อ', 'ขอบหินธรรมชาติและหญ้าริมตลิ่ง', 'ระบบน้ำชีวภาพไร้สารเคมี'],
    position: [-12, 0, -1.6],
    labelHeight: 3.3,
    cameraOffset: [6.5, 5.0, 9.0],
    targetYOffset: 0.6,
    accentColor: '#0ea5e9',
  },
  {
    id: 'fish-pond-1',
    name: 'บ่อปลา (โซนบนซ้าย)',
    shortName: 'บ่อปลา',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'ประมงน้ำจืด',
    description:
      'บ่อเลี้ยงปลาสวยงามและปลาเศรษฐกิจริมแนวต้นกก ให้ออกซิเจนธรรมชาติด้วยพืชน้ำและเก็บตะกอนก้นบ่อเป็นปุ๋ยบำรุงแปลงผัก',
    highlights: ['ปลาสีส้มขาวว่ายวนในบ่อ', 'กอต้นกกและพืชน้ำ', 'เชื่อมโยงน้ำสู่แปลงผักใกล้เคียง'],
    position: [-12, 0, -9.6],
    labelHeight: 3.3,
    cameraOffset: [6.5, 5.0, 9.0],
    targetYOffset: 0.6,
    accentColor: '#0284c7',
  },
  {
    id: 'chicken-coop',
    name: 'เล้าไก่',
    shortName: 'เล้าไก่',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'ปศุสัตว์ชีววิถี',
    description:
      'โรงเรือนเลี้ยงไก่ไข่และไก่พื้นเมือง เลี้ยงด้วยอาหารเสริมสมุนไพรและเศษผักจากแปลงเกษตร ได้ทั้งไข่สดและมูลไก่ทำปุ๋ย',
    highlights: ['เล้าไม้โปร่งอากาศถ่ายเทดี', 'แม่ไก่และพ่อไก่เดินเล่นรอบเล้า', 'แสงไฟอุ่นส่องสว่างในเล้า'],
    position: [-22, 0, -8.5],
    labelHeight: 5.4,
    cameraOffset: [6.8, 4.8, 10.2],
    targetYOffset: 1.6,
    accentColor: '#d97706',
  },
  {
    id: 'veggie-plot',
    name: 'แปลงผัก',
    shortName: 'แปลงผัก',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'แปลงเกษตร',
    description:
      'แปลงผักยกแคร่ปลอดสารพิษใกล้ห้องน้ำและบ่อปลา ปลูกผักกาด กะหล่ำ และแครอทด้วยปุ๋ยหมักชีวภาพของศูนย์ฯ',
    highlights: ['กระบะไม้ยกแคร่ปลูกผัก', 'พืชผักหลากชนิดสีสันสดใส', 'รดน้ำด้วยน้ำหมักชีวภาพ'],
    position: [-14, 0, -18],
    labelHeight: 3.4,
    cameraOffset: [5.5, 4.6, 8.8],
    targetYOffset: 0.7,
    accentColor: '#22c55e',
  },
  {
    id: 'restroom',
    name: 'ห้องน้ำ',
    shortName: 'ห้องน้ำ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    category: 'สิ่งอำนวยความสะดวก',
    description:
      'อาคารห้องน้ำสะอาดแยกชาย-หญิงบริเวณมุมบนซ้ายของพื้นที่เรียนรู้ เพื่ออำนวยความสะดวกแก่นักเรียนและผู้มาเยี่ยมชม',
    highlights: ['แยกประตูชายสีฟ้าและหญิงสีแดง', 'ความสะอาดและระบบบำบัดน้ำเสีย', 'โคมไฟส่องสว่างหน้าอาคาร'],
    position: [-22, 0, -18],
    labelHeight: 5.0,
    cameraOffset: [4.8, 4.5, 9.8],
    targetYOffset: 1.5,
    accentColor: '#3b82f6',
  },

  // โซนขวา
  {
    id: 'assorted-veggies',
    name: 'สวนผักต่างๆ',
    shortName: 'สวนผักต่างๆ',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    category: 'แปลงเกษตร',
    description:
      'พื้นที่ปลูกผักผสมผสานขนาดใหญ่โซนขวาบน ครบทั้งผักใบ มะเขือเทศ พืชหัว พร้อมโรงเก็บอุปกรณ์และบัวรดน้ำ',
    highlights: ['แปลงผักหลายชนิดแบ่งเป็นสัดส่วน', 'ค้างมะเขือเทศและผักสวนครัว', 'ต้นไม้ใหญ่ให้ร่มเงาด้านขวา'],
    position: [15.5, 0, -14.5],
    labelHeight: 4.0,
    cameraOffset: [-5.5, 5.8, 11.2],
    targetYOffset: 0.9,
    accentColor: '#15803d',
  },
  {
    id: 'lime-grove',
    name: 'สวนมะนาว',
    shortName: 'สวนมะนาว',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    category: 'ไม้ผล',
    description:
      'แนวปลูกมะนาวในกระถางและวงบ่อซีเมนต์ ควบคุมการออกดอกติดผลนอกฤดูด้วยปุ๋ยอินทรีย์และจุลินทรีย์สังเคราะห์แสง',
    highlights: ['ต้นมะนาวผลดกสีเหลืองเขียว', 'ปลูกเรียงแถวเป็นระเบียบ', 'การบังคับผลผลิตด้วยวิธีธรรมชาติ'],
    position: [10.5, 0, -2.0],
    labelHeight: 4.3,
    cameraOffset: [-5.5, 4.8, 9.5],
    targetYOffset: 1.2,
    accentColor: '#84cc16',
  },
  {
    id: 'em-plot',
    name: 'แปลงการใช้ EM',
    shortName: 'แปลงการใช้ EM',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    category: 'ฐานสาธิตชีววิถี',
    description:
      'แปลงทดลองและสาธิตการใช้จุลินทรีย์ที่มีประสิทธิภาพ (EM) ในการบำรุงดิน ย่อยสลายอินทรียวัตถุ และเพิ่มผลผลิตพืชผัก',
    highlights: ['ถังหมัก EM และบ่อปุ๋ยหมัก', 'แปลงพืชทดลองเปรียบเทียบ', 'ป้ายความรู้การเจือจาง EM'],
    position: [23, 0, -4.5],
    labelHeight: 4.2,
    cameraOffset: [-6.0, 4.8, 9.5],
    targetYOffset: 1.0,
    accentColor: '#0d9488',
  },
  {
    id: 'banana-tree-right',
    name: 'ต้นกล้วย (โซนขวา)',
    shortName: 'ต้นกล้วย',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    category: 'พืชพี่เลี้ยง',
    description:
      'ต้นกล้วยริมคลองไส้ไก่ที่ช่วยยึดหน้าดิน กักเก็บความชุ่มชื้น และเป็นพืชพี่เลี้ยงให้ร่มเงากับพืชสวนข้างเคียง',
    highlights: ['ต้นกล้วยใบใหญ่ริมคลอง', 'เครือกล้วยสีเหลืองทอง', 'ช่วยรักษาความชื้นในดิน'],
    position: [13.2, 0, 5.2],
    labelHeight: 5.5,
    cameraOffset: [-5.5, 4.8, 9.2],
    targetYOffset: 1.8,
    accentColor: '#65a30d',
  },
  {
    id: 'swale-canal',
    name: 'คลองไส้ไก่',
    shortName: 'คลองไส้ไก่',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    category: 'ระบบจัดการน้ำ',
    description:
      'ร่องน้ำคดเคี้ยวตามหลักโคก หนอง นา โมเดล เพื่อกระจายความชุ่มชื้นทั่วแปลงเกษตรฝั่งขวา มีหญ้าแฝกและนกน้ำอาศัยอยู่',
    highlights: ['ร่องน้ำคดเคี้ยวชุ่มชื้น', 'สะพานไม้ไผ่ข้ามคลอง', 'นกน้ำและหิ่งห้อยยามค่ำคืน'],
    position: [20.5, 0, 6.8],
    labelHeight: 3.6,
    cameraOffset: [-6.8, 5.6, 10.5],
    targetYOffset: 0.8,
    accentColor: '#0284c7',
  },
  {
    id: 'lemongrass-plot',
    name: 'แปลงตะไคร้',
    shortName: 'แปลงตะไคร้',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    category: 'แปลงสมุนไพร',
    description:
      'แปลงปลูกตะไคร้บ้านและตะไคร้หอมเรียงเป็นแถวสวยงาม ใช้ทั้งประกอบอาหารและสกัดเป็นน้ำสมุนไพรไล่แมลงในแปลงผัก',
    highlights: ['กอตะไคร้เขียวชอุ่มเรียงแถว', 'พุ่มดอกไม้และฝูงผีเสื้อ', 'ต้นไม้ใหญ่ให้ร่มเงาด้านขวาล่าง'],
    position: [17.5, 0, 16.5],
    labelHeight: 3.4,
    cameraOffset: [-5.5, 4.8, 9.5],
    targetYOffset: 0.7,
    accentColor: '#16a34a',
  },
];

export const OVERVIEW_CAMERA = {
  position: [0, 34, 48] as [number, number, number],
  target: [0, 0, 3] as [number, number, number],
};
