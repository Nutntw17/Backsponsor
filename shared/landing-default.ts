/**
 * เนื้อหา Landing / หน้างานสปอนเซอร์ — เก็บใน site_settings.key = "landing"
 * หน้าบ้าน (Next.js) ให้ดึง GET /site/public แล้วใช้ data.landing ผูกกับคอมโพเนนต์
 */
export const landingPageDefault = {
  /** รูปแบนเนอร์ใหญ่ด้านบน (อัปโหลดแล้วใส่ URL เต็ม หรือ /uploads/...) */
  heroBannerUrl: "",
  badge: "เปิดรับสมัคร",
  title: "งานปฐมนิเทศเภสัชกรใหม่ ปี 2569",
  chipDate: "17 พ.ค. 2569 · 10:00–16:00 น.",
  chipLocation: "กระทรวงสาธารณสุข จังหวัดนนทบุรี",
  chipDeadline: "ปิดรับสปอนเซอร์: 30 เม.ย. 2569",
  ctaPrimary: "สนใจเข้าร่วม",
  ctaSecondary: "โหลดเอกสารนำเสนอ",
  countdownTarget: "2026-05-17T10:00:00+07:00",
  aboutHeading: "เกี่ยวกับงาน",
  aboutOrganizer: "จัดโดย สภาเภสัชกรรม",
  aboutParagraphs: [
    "ในปี 2569 คาดว่ามีเภสัชกรใหม่เข้าสู่ระบบประมาณ 2,000 คน งานนี้จัดเพื่อต้อนรับและแนะแนวทางวิชาชีพ",
    "ภายในงานมี Pharmacy Job Fair ให้องค์กรตั้งบูธรับสมัครและประชาสัมพันธ์",
  ],
  stats: [
    { value: "2,000+", label: "เภสัชกรใหม่" },
    { value: "80%", label: "สนใจ INDUSTRY" },
    { value: "1 Day", label: "งานเต็มวัน" },
  ],
  jobFairIntro:
    "Pharmacy Job Fair สำหรับบริษัท/องค์กร ตั้งบูธรับสมัครและประชาสัมพันธ์",
  jobFairBullets: [
    "พื้นที่ 2×2 เมตร",
    "โต๊ะ 1 ตัว",
    "เก้าอี้ 2 ตัว",
    "ค่าสนับสนุน 2,000 บาท",
  ],
  packagesIntro:
    "แต่ละแพ็กเกจกำหนดสิทธิประโยชน์และพื้นที่การมองเห็นที่แตกต่างกัน เพื่อให้เหมาะกับวัตถุประสงค์ขององค์กรคุณอย่างดีที่สุด",
  packagesHeading: "เลือกแพ็กเกจที่เหมาะสม",
  packages: [
    {
      name: "STANDARD",
      title: "บูธรับสมัครงาน",
      price: "2,000",
      currency: "THB",
      badge: "รับจำนวนจำกัด",
      features: [
        "พื้นที่บูธมาตรฐาน (2×2 ม.)",
        "โต๊ะ 1 ตัว เก้าอี้ 2 ตัว",
        "พบผู้จบใหม่โดยตรง",
        "ไม่มีสปอนเซอร์ใหญ่แย่งความสนใจ",
      ],
      cta: "สมัครแพ็กเกจนี้",
    },
  ],
  benefitsSubtitle: "ประโยชน์สำหรับผู้สนับสนุน",
  benefitsHeading: "สิ่งที่คุณจะได้รับจากงานนี้",
  benefitsParagraph:
    "การสนับสนุนงานช่วยให้องค์กรเชื่อมกับเภสัชกรรุ่นใหม่และขยายโอกาสทางธุรกิจ",
  benefitAccordions: [
    { title: "พบเภสัชกรใหม่โดยตรง" },
    { title: "การมองเห็นของแบรนด์" },
    { title: "โอกาสสร้างเครือข่าย" },
    { title: "ผู้เข้าร่วมกว่า 2,000 คน" },
  ],
  sponsorsHeading: "ผู้สนับสนุนที่ผ่านมา",
  sponsorLogos: ["", "", "", ""],
  timelineHeading: "ไทม์ไลน์งาน",
  timeline: [
    {
      period: "MAR 2026",
      title: "เปิดรับสมัครสปอนเซอร์",
      subtitle: "เปิดรับแบบฟอร์มสมัครออนไลน์",
    },
    {
      period: "MAY 2026",
      title: "ส่งสื่อและโลโก้",
      subtitle: "ส่งโลโก้และสื่อประชาสัมพันธ์",
    },
    {
      period: "APR 2026",
      title: "ปิดรับสมัคร",
      subtitle: "วันสุดท้ายสำหรับทุกเส้นทาง",
    },
    {
      period: "17 MAY 2026",
      title: "วันจัดงาน",
      subtitle: "งานเต็มวัน — 10:00–18:00 น.",
      highlight: true,
    },
  ],
  gallerySubtitle: "บรรยากาศงานที่ผ่านมา",
  galleryHeading: "ความประทับใจจากปีที่ผ่านมา",
  gallerySlides: [
    { caption: "ผู้เข้าร่วมงาน", sub: "งานปี '24", imageUrl: "" },
    { caption: "บรรยากาศบูธ", sub: "Job Fair", imageUrl: "" },
  ],
};

export type LandingPageContent = typeof landingPageDefault;
