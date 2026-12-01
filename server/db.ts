import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  ActivityLog,
  AdminRole,
  AdminUser,
  AdmissionEnquiry,
  AdmissionInfo,
  CmsPage,
  ContactMessage,
  CourseItem,
  DignitaryItem,
  DocumentItem,
  EventItem,
  FacultyItem,
  FooterConfig,
  FooterLink,
  GalleryAlbum,
  GalleryMediaItem,
  HomepageSection,
  MenuItem,
  NoticeItem,
  QuickPortalLink,
  SiteDataPayload,
  SiteSettings,
  SliderItem,
  StatCounter,
} from '../src/types/cms.ts';

export interface DatabaseState extends SiteDataPayload {
  adminRoles: AdminRole[];
  admins: AdminUser[];
  admissionEnquiries: AdmissionEnquiry[];
  contactMessages: ContactMessage[];
  activityLogs: ActivityLog[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'law_college.json');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createInitialState(): DatabaseState {
  const now = new Date().toISOString();

  const adminRoles: AdminRole[] = [
    {
      id: 'role-super-admin',
      name: 'Super Admin',
      permissions: ['*'],
    },
    {
      id: 'role-editor',
      name: 'Content Editor',
      permissions: ['pages', 'menus', 'sliders', 'courses', 'faculty', 'gallery'],
    },
    {
      id: 'role-notice',
      name: 'Notice Manager',
      permissions: ['notices', 'events', 'documents', 'enquiries'],
    },
  ];

  const settings: SiteSettings = {
    collegeNameEn: 'Bharat Institute of Law, Jaunpur (U.P.), India',
    collegeNameHi: 'भारत विधि महाविद्यालय, बेलौना कला, बरसठी, जौनपुर (उ०प्र०), भारत',
    affiliationEn:
      'Affiliated to Veer Bahadur Singh Purvanchal University, Jaunpur | Approved by Bar Council of India (BCI)',
    affiliationHi:
      'सम्बद्ध - वीर बहादुर सिंह पूर्वांचल विश्वविद्यालय, जौनपुर (उ०प्र०) | बार काउंसिल ऑफ इंडिया द्वारा मान्यता प्राप्त',
    collegeCode: '0999',
    logoUrl: '/src/assets/images/law_college_crest_1796112760965.jpg',
    patronImageUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
    faviconUrl: '/src/assets/images/law_college_crest_1796112760965.jpg',
    email: 'registrar@bharatlawcollege.edu.in',
    phone: '+91-05452-2774067 / 05452-2774068',
    whatsapp: '+919450012345',
    addressEn:
      'Bharat Institute of Law, Belauna Kalan, Barsathi, Mariahu, Jaunpur - 222162, Uttar Pradesh, India',
    addressHi:
      'भारत विधि महाविद्यालय, बेलौना कला, बरसठी, मड़ियाहूँ, जौनपुर - 222162, उत्तर प्रदेश, भारत',
    websiteTitle: 'Bharat Institute of Law — Dynamic Law College & Admin CMS',
    seoDescription:
      'Bharat Institute of Law offers BCI-approved LL.B., B.A. LL.B., B.B.A. LL.B., and LL.M. programmes with moot court training, legal aid clinics, and dedicated law library.',
    seoKeywords: 'Law College, LL.B., BA LLB, BBA LLB, LLM, Moot Court, BCI Approved, Indian Law University',
    primaryColor: '#7C1D24',
    accentColor: '#0F3A6D',
    mapEmbedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=82.58%2C25.56%2C82.72%2C25.66&layer=mapnik',
    maintenanceMode: false,
    facebookUrl: 'https://facebook.com',
    twitterUrl: 'https://x.com',
    youtubeUrl: 'https://youtube.com',
    instagramUrl: 'https://instagram.com',
    visitorCount: 37171652,
    lastUpdated: '01 December 2026',
    topBarTags: [
      { label: 'LL.B. / B.A. LL.B.', url: '/courses', isNew: false },
      { label: 'Admission 2026-27', url: '/admissions', isNew: true },
      { label: 'BCI Approved Legal Institution', url: '/page/about-college', isNew: false },
      { label: 'College Prospectus 2026-27', url: '/documents', isNew: true },
      { label: 'Online E-Library', url: '/page/library', isNew: true },
      { label: 'College Code :- 0999', url: '/contact', isNew: false },
    ],
  };

  const pages: CmsPage[] = [
    {
      id: 'page-about',
      titleEn: 'About the College',
      titleHi: 'महाविद्यालय का परिचय',
      slug: 'about-college',
      bannerUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      imageUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      content: `<h2>Institutional Legacy &amp; Vision</h2>
<p>Bharat Institute of Law was established with a solemn commitment to cultivate ethical advocates, constitutional scholars, and judicial leaders. Situated in a serene academic campus in Jaunpur, Uttar Pradesh, the institution combines rigorous doctrinal instruction with clinical legal education.</p>
<p>Recognized by the Bar Council of India (BCI) and affiliated to Veer Bahadur Singh Purvanchal University, the college offers 3-Year LL.B., 5-Year Integrated B.A. LL.B. (Hons.), B.B.A. LL.B., and 2-Year LL.M. programmes.</p>
<h3>Key Institutional Pillars</h3>
<ul>
  <li>Dedicated Moot Court Hall modeled on High Court courtrooms for weekly advocacy trials.</li>
  <li>22,000+ Legal Volumes, AIR, SCC, Manupatra, and HeinOnline digital research access.</li>
  <li>Free Legal Aid Clinic serving rural communities under District Legal Services Authority (DLSA).</li>
  <li>Distinguished faculty comprising Ph.D. jurists, former judicial officers, and senior practitioners.</li>
</ul>`,
      seoTitle: 'About the College | Bharat Institute of Law',
      seoDescription: 'Learn about Bharat Institute of Law heritage, BCI recognition, and academic excellence.',
      seoKeywords: 'About Bharat Law College, BCI Approved, Legal Education',
      status: 'published',
      layout: 'sidebar',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'page-vision',
      titleEn: 'Vision & Mission',
      titleHi: 'दृष्टि एवं लक्ष्य',
      slug: 'vision-mission',
      bannerUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      imageUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      content: `<h2>Our Vision</h2>
<p>To stand as a premier centre of legal scholarship and constitutional jurisprudence in North India, preparing jurists who uphold justice, rule of law, and social equity.</p>
<h2>Our Mission</h2>
<ul>
  <li>Deliver practice-oriented legal curricula integrating BNS, BNSS, BSA, and constitutional law.</li>
  <li>Foster courtroom advocacy through national moot court competitions, client counselling, and mediation clinics.</li>
  <li>Promote interdisciplinary socio-legal research addressing rural justice and corporate governance.</li>
</ul>`,
      seoTitle: 'Vision & Mission | Bharat Institute of Law',
      seoDescription: 'Institutional vision and mission of Bharat Institute of Law.',
      seoKeywords: 'Vision, Mission, Legal Education',
      status: 'published',
      layout: 'standard',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'page-principal',
      titleEn: "Principal's Message",
      titleHi: 'प्राचार्य का संदेश',
      slug: 'principals-message',
      bannerUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      imageUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
      content: `<h2>From the Desk of the Principal</h2>
<p>Dear Students and Parents,</p>
<p>Legal education is not merely the memorization of statutes; it is the cultivation of reasoned judgment, ethical courage, and empathetic advocacy. At Bharat Institute of Law, every classroom discussion, moot argument, and legal aid camp is designed to transform students into conscientious officers of the court.</p>
<p>With updated curricula covering Bharatiya Nyaya Sanhita (BNS), Bharatiya Nagarik Suraksha Sanhita (BNSS), and Bharatiya Sakshya Adhiniyam (BSA), alongside digital legal databases, our graduates enter the Bar, Judiciary, and Corporate Legal Teams with confidence.</p>
<p><strong>Prof. (Dr.) Arvind Narayan Shukla</strong><br/>Principal &amp; Dean, Faculty of Law</p>`,
      seoTitle: "Principal's Message | Bharat Institute of Law",
      seoDescription: 'Message from Prof. (Dr.) Arvind Narayan Shukla, Principal of Bharat Institute of Law.',
      seoKeywords: 'Principal Message, Dean of Law',
      status: 'published',
      layout: 'sidebar',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'page-chairman',
      titleEn: "Chairman's Message",
      titleHi: 'अध्यक्ष का संदेश',
      slug: 'chairmans-message',
      bannerUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      imageUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      content: `<h2>Message from the Hon'ble Chairman</h2>
<p>Education is the cornerstone of a just and vibrant democracy. Our Management Committee established Bharat Institute of Law to bring National Law University standards of infrastructure, faculty mentorship, and legal research directly to aspiring scholars in Purvanchal.</p>
<p>We continuously invest in smart lecture halls, digital legal repositories, and student scholarships so that merit and dedication always find opportunity.</p>`,
      seoTitle: "Chairman's Message | Bharat Institute of Law",
      seoDescription: 'Message from the Management Committee Chairman.',
      seoKeywords: 'Chairman Message, Management',
      status: 'published',
      layout: 'standard',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'page-library',
      titleEn: 'Central Law Library & E-Resources',
      titleHi: 'केंद्रीय विधि पुस्तकालय एवं ई-संसाधन',
      slug: 'library',
      bannerUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      imageUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      content: `<h2>Central Law Library</h2>
<p>The Central Law Library spans 6,500 sq. ft. with seating for 180 scholars, housing over 22,000 textbooks, commentaries, Constitutional Assembly Debates, All India Reporters (AIR since 1950), Supreme Court Cases (SCC), and Criminal Law Journals.</p>
<table>
  <thead>
    <tr><th>Resource Category</th><th>Holdings / Access</th><th>Availability</th></tr>
  </thead>
  <tbody>
    <tr><td>Print Law Volumes &amp; Commentaries</td><td>22,400+ Volumes</td><td>Mon–Sat, 08:30 AM – 06:30 PM</td></tr>
    <tr><td>Legal Databases</td><td>SCC Online, Manupatra, AIR InfoTech</td><td>24x7 Campus Wi-Fi &amp; Digital Lab</td></tr>
    <tr><td>Periodicals &amp; Law Journals</td><td>48 National &amp; International Journals</td><td>Reading Room Access</td></tr>
  </tbody>
</table>`,
      seoTitle: 'Law Library | Bharat Institute of Law',
      seoDescription: 'Explore our 22,000+ volume law library and digital legal research databases.',
      seoKeywords: 'Law Library, SCC Online, Manupatra',
      status: 'published',
      layout: 'standard',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'page-infrastructure',
      titleEn: 'Campus Infrastructure & Moot Court',
      titleHi: 'परिसर संरचना एवं मूट कोर्ट',
      slug: 'infrastructure',
      bannerUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      imageUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      content: `<h2>Academic &amp; Clinical Facilities</h2>
<p>Our campus is purpose-built for immersive legal training: air-conditioned Moot Court Hall, Seminar Auditorium (450 capacity), Legal Aid &amp; Mediation Centre, Computer Legal Research Lab, and separate Hostels for boys and girls.</p>`,
      seoTitle: 'Infrastructure & Moot Court | Bharat Institute of Law',
      seoDescription: 'Moot court hall, auditorium, legal aid clinic, and smart classrooms.',
      seoKeywords: 'Moot Court, Infrastructure, Law Campus',
      status: 'published',
      layout: 'standard',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'page-student-corner',
      titleEn: 'Student Corner & Anti-Ragging Policy',
      titleHi: 'छात्र कॉर्नर एवं एंटी-रैगिंग नीति',
      slug: 'student-corner',
      bannerUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      imageUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      content: `<h2>Student Welfare, Anti-Ragging &amp; Grievance Redressal</h2>
<p>Bharat Institute of Law maintains a zero-tolerance policy toward ragging in compliance with UGC Regulations and Bar Council of India directives. Students may access scholarships, internship placement assistance, moot court society registrations, and the online grievance cell.</p>
<p><strong>24x7 Anti-Ragging Helpline:</strong> +91-94500-12345 | Email: antiragging@bharatlawcollege.edu.in</p>`,
      seoTitle: 'Student Corner & Anti-Ragging | Bharat Institute of Law',
      seoDescription: 'Student support, scholarships, internship cell, and anti-ragging compliance.',
      seoKeywords: 'Anti-Ragging, Student Corner, Scholarships',
      status: 'published',
      layout: 'standard',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const menus: MenuItem[] = [
    {
      id: 'menu-home',
      titleEn: 'Home',
      titleHi: 'मुख्य पृष्ठ',
      url: '/',
      parentId: null,
      sortOrder: 1,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-about',
      titleEn: 'About the College',
      titleHi: 'महाविद्यालय परिचय',
      url: '/page/about-college',
      pageId: 'page-about',
      parentId: null,
      sortOrder: 2,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-about-vision',
      titleEn: 'Vision & Mission',
      titleHi: 'दृष्टि एवं लक्ष्य',
      url: '/page/vision-mission',
      pageId: 'page-vision',
      parentId: 'menu-about',
      sortOrder: 1,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-about-principal',
      titleEn: "Principal's Message",
      titleHi: 'प्राचार्य संदेश',
      url: '/page/principals-message',
      pageId: 'page-principal',
      parentId: 'menu-about',
      sortOrder: 2,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-about-chairman',
      titleEn: "Chairman's Message",
      titleHi: 'अध्यक्ष संदेश',
      url: '/page/chairmans-message',
      pageId: 'page-chairman',
      parentId: 'menu-about',
      sortOrder: 3,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-academics',
      titleEn: 'Academics',
      titleHi: 'शैक्षणिक',
      url: '/courses',
      parentId: null,
      sortOrder: 3,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-academics-courses',
      titleEn: 'Law Courses',
      titleHi: 'विधि पाठ्यक्रम',
      url: '/courses',
      parentId: 'menu-academics',
      sortOrder: 1,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-academics-faculty',
      titleEn: 'Faculty Directory',
      titleHi: 'शिक्षक संकाय',
      url: '/faculty',
      parentId: 'menu-academics',
      sortOrder: 2,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-academics-library',
      titleEn: 'Law Library',
      titleHi: 'विधि पुस्तकालय',
      url: '/page/library',
      pageId: 'page-library',
      parentId: 'menu-academics',
      sortOrder: 3,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-admissions',
      titleEn: 'Admissions',
      titleHi: 'प्रवेश',
      url: '/admissions',
      parentId: null,
      sortOrder: 4,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-notices',
      titleEn: 'Notices & Exams',
      titleHi: 'सूचना एवं परीक्षा',
      url: '/notices',
      parentId: null,
      sortOrder: 5,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-facilities',
      titleEn: 'Facilities',
      titleHi: 'सुविधाएँ',
      url: '/page/infrastructure',
      pageId: 'page-infrastructure',
      parentId: null,
      sortOrder: 6,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-facilities-infra',
      titleEn: 'Moot Court & Campus',
      titleHi: 'मूट कोर्ट एवं परिसर',
      url: '/page/infrastructure',
      pageId: 'page-infrastructure',
      parentId: 'menu-facilities',
      sortOrder: 1,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-facilities-student',
      titleEn: 'Student Corner & Anti-Ragging',
      titleHi: 'छात्र कॉर्नर',
      url: '/page/student-corner',
      pageId: 'page-student-corner',
      parentId: 'menu-facilities',
      sortOrder: 2,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-gallery',
      titleEn: 'Gallery',
      titleHi: 'गैलरी',
      url: '/gallery',
      parentId: null,
      sortOrder: 7,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-documents',
      titleEn: 'Documents',
      titleHi: 'प्रपत्र एवं पाठ्यक्रम',
      url: '/documents',
      parentId: null,
      sortOrder: 8,
      active: true,
      openInNewTab: false,
    },
    {
      id: 'menu-contact',
      titleEn: 'Contact Us',
      titleHi: 'संपर्क करें',
      url: '/contact',
      parentId: null,
      sortOrder: 9,
      active: true,
      openInNewTab: false,
    },
  ];

  const sliders: SliderItem[] = [
    {
      id: 'slide-1',
      titleEn: 'Bharat Institute of Law — Admissions Open 2026-27',
      titleHi: 'भारत विधि महाविद्यालय — प्रवेश प्रारंभ 2026-27',
      subtitleEn: 'BCI Approved LL.B. (3 Yr), B.A. LL.B. (5 Yr), B.B.A. LL.B. & LL.M. Programmes',
      subtitleHi: 'बार काउंसिल ऑफ इंडिया द्वारा मान्यता प्राप्त विधि पाठ्यक्रम',
      buttonText: 'Apply for Admission',
      buttonUrl: '/admissions',
      imageUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      sortOrder: 1,
      active: true,
    },
    {
      id: 'slide-2',
      titleEn: 'National Moot Court & Clinical Advocacy Training',
      titleHi: 'राष्ट्रीय मूट कोर्ट एवं विधिक अभ्यास प्रशिक्षण',
      subtitleEn: 'Hands-on courtroom simulation mentored by Senior Advocates & Former Judges',
      subtitleHi: 'वरिष्ठ अधिवक्ताओं एवं पूर्व न्यायाधीशों के मार्गदर्शन में व्यावहारिक प्रशिक्षण',
      buttonText: 'Explore Moot Court',
      buttonUrl: '/page/infrastructure',
      imageUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      sortOrder: 2,
      active: true,
    },
    {
      id: 'slide-3',
      titleEn: 'Central Law Library & Digital Legal Research Hub',
      titleHi: 'केंद्रीय विधि पुस्तकालय एवं डिजिटल शोध केंद्र',
      subtitleEn: '22,000+ Legal Reporters, SCC Online, Manupatra & AIR Archives',
      subtitleHi: '22,000+ विधि पुस्तकें एवं ऑनलाइन विधिक डेटाबेस की सुविधा',
      buttonText: 'Visit Library',
      buttonUrl: '/page/library',
      imageUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      sortOrder: 3,
      active: true,
    },
  ];

  const dignitaries: DignitaryItem[] = [
    {
      id: 'dig-1',
      name: 'Hon. Justice (Retd.) R. K. Tiwari',
      designation: 'Patron & Chief Advisor',
      roleTitle: 'Former Judge, High Court · Patron Message',
      imageUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
      message:
        'Legal education shapes the moral spine of society. Uphold integrity and diligent scholarship in every brief you prepare.',
      sortOrder: 1,
      active: true,
    },
    {
      id: 'dig-2',
      name: 'Shri Devendra Pratap Singh',
      designation: 'Chairman, Governing Body',
      roleTitle: 'Bharat Educational Trust · Management',
      imageUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      message:
        'We are dedicated to providing affordable, national-caliber legal education with world-class moot court and library infrastructure.',
      sortOrder: 2,
      active: true,
    },
    {
      id: 'dig-3',
      name: 'Prof. (Dr.) Vandana Mishra',
      designation: 'Hon’ble Vice-Chancellor',
      roleTitle: 'Affiliating University · Academic Council',
      imageUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      message:
        'Interdisciplinary legal training grounded in constitutional values prepares students for modern judicial and corporate leadership.',
      sortOrder: 3,
      active: true,
    },
    {
      id: 'dig-4',
      name: 'Prof. (Dr.) Arvind N. Shukla',
      designation: 'Principal & Dean of Law',
      roleTitle: 'Bharat Institute of Law',
      imageUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
      message:
        'Welcome to Bharat Institute of Law. Join our vibrant community of future judges, advocates, and policy scholars.',
      sortOrder: 4,
      active: true,
    },
  ];

  const homepageSections: HomepageSection[] = [
    { id: 'sec-1', key: 'hero_slider', titleEn: 'Hero Banner & Leadership', titleHi: 'मुख्य बैनर एवं नेतृत्व', visible: true, sortOrder: 1 },
    { id: 'sec-2', key: 'whats_new', titleEn: "What's New Ticker", titleHi: 'ताजा समाचार', visible: true, sortOrder: 2 },
    { id: 'sec-3', key: 'featured_courses', titleEn: 'Featured Law Programmes', titleHi: 'प्रमुख विधि पाठ्यक्रम', visible: true, sortOrder: 3 },
    { id: 'sec-4', key: 'quick_portals', titleEn: 'Quick Access Portals', titleHi: 'त्वरित सेवाएं', visible: true, sortOrder: 4 },
    { id: 'sec-5', key: 'central_hub', titleEn: 'News, About & Circulars', titleHi: 'समाचार, परिचय एवं परिपत्र', visible: true, sortOrder: 5 },
    { id: 'sec-6', key: 'stats_counters', titleEn: 'Institutional Statistics', titleHi: 'संस्थान के आँकड़े', visible: true, sortOrder: 6 },
    { id: 'sec-7', key: 'events_carousel', titleEn: 'College Events & Seminars', titleHi: 'महाविद्यालय कार्यक्रम', visible: true, sortOrder: 7 },
    { id: 'sec-8', key: 'gallery_strip', titleEn: 'Recent Activity & Gallery', titleHi: 'हाल की गतिविधियाँ', visible: true, sortOrder: 8 },
    { id: 'sec-9', key: 'campus_map', titleEn: 'Campus Location Map', titleHi: 'परिसर मानचित्र', visible: true, sortOrder: 9 },
  ];

  const stats: StatCounter[] = [
    { id: 'st-1', label: 'BCI Approved Programmes', value: '4', icon: 'Scale', color: '#2F8F9D', sortOrder: 1 },
    { id: 'st-2', label: 'Acre Academic Campus', value: '12', icon: 'Building2', color: '#D95D39', sortOrder: 2 },
    { id: 'st-3', label: 'Law Faculty & Jurists', value: '34', icon: 'Users', color: '#274C77', sortOrder: 3 },
    { id: 'st-4', label: 'Enrolled Law Students', value: '1,420', icon: 'GraduationCap', color: '#E09F3E', sortOrder: 4 },
    { id: 'st-5', label: 'Law Library Volumes', value: '22,400', icon: 'BookOpen', color: '#8C4A6B', sortOrder: 5 },
    { id: 'st-6', label: 'Moot Court Trophies', value: '28', icon: 'Award', color: '#6E7F80', sortOrder: 6 },
    { id: 'st-7', label: 'Legal Aid Camps Held', value: '64', icon: 'Landmark', color: '#2D6A4F', sortOrder: 7 },
    { id: 'st-8', label: 'Judicial & Bar Selections', value: '185', icon: 'Briefcase', color: '#3D5A80', sortOrder: 8 },
    { id: 'st-9', label: 'Visiting Senior Advocates', value: '42', icon: 'Gavel', color: '#B56576', sortOrder: 9 },
    { id: 'st-10', label: 'E-Journals & Databases', value: '48', icon: 'Globe', color: '#C84B31', sortOrder: 10 },
    { id: 'st-11', label: 'Research Publications', value: '310', icon: 'FileText', color: '#4A6FA5', sortOrder: 11 },
    { id: 'st-12', label: 'Scholarship Beneficiaries', value: '520', icon: 'CheckCircle2', color: '#588157', sortOrder: 12 },
  ];

  const quickPortals: QuickPortalLink[] = [
    { id: 'qp-1', label: 'Student Portal', url: '/page/student-corner', icon: 'UserCheck', color: '#7D3C98', sortOrder: 1, active: true },
    { id: 'qp-2', label: 'Online Attendance', url: '/page/student-corner', icon: 'CalendarCheck', color: '#707B7C', sortOrder: 2, active: true },
    { id: 'qp-3', label: 'Admissions 2026', url: '/admissions', icon: 'FilePlus2', color: '#1E8449', sortOrder: 3, active: true },
    { id: 'qp-4', label: 'Examinations', url: '/notices', icon: 'ClipboardList', color: '#B7950B', sortOrder: 4, active: true },
    { id: 'qp-5', label: 'Results & Gazettes', url: '/notices', icon: 'FileSpreadsheet', color: '#A93226', sortOrder: 5, active: true },
    { id: 'qp-6', label: 'Moot Court Society', url: '/page/infrastructure', icon: 'Gavel', color: '#884EA0', sortOrder: 6, active: true },
    { id: 'qp-7', label: 'Legal Aid Clinic', url: '/page/about-college', icon: 'Scale', color: '#1F618D', sortOrder: 7, active: true },
    { id: 'qp-8', label: 'Law E-Library', url: '/page/library', icon: 'BookOpen', color: '#6C3483', isNew: true, sortOrder: 8, active: true },
    { id: 'qp-9', label: 'Syllabus & Calendar', url: '/documents', icon: 'Download', color: '#C0392B', sortOrder: 9, active: true },
    { id: 'qp-10', label: 'Prospectus PDF', url: '/documents', icon: 'BookMarked', color: '#2471A3', sortOrder: 10, active: true },
    { id: 'qp-11', label: 'Faculty Directory', url: '/faculty', icon: 'Users', color: '#A04000', sortOrder: 11, active: true },
    { id: 'qp-12', label: 'Placement & Bar Cell', url: '/courses', icon: 'Briefcase', color: '#117A65', sortOrder: 12, active: true },
    { id: 'qp-13', label: 'Anti-Ragging Cell', url: '/page/student-corner', icon: 'ShieldCheck', color: '#1A5276', sortOrder: 13, active: true },
    { id: 'qp-14', label: 'BCI & Affiliation', url: '/page/about-college', icon: 'Landmark', color: '#6E2C00', sortOrder: 14, active: true },
  ];

  const courses: CourseItem[] = [
    {
      id: 'course-llb',
      name: 'Bachelor of Laws (LL.B.)',
      nameHi: 'विधि स्नातक (एलएल०बी० - त्रिवर्षीय पाठ्यक्रम)',
      shortName: 'LL.B.',
      duration: '3 Years (6 Semesters)',
      description:
        'Comprehensive three-year professional law degree covering Constitutional Law, Bharatiya Nyaya Sanhita (BNS), Contracts, Jurisprudence, Civil & Criminal Procedure, Evidence, Family Law, and Clinical Moot Court Training.',
      eligibility: 'Graduation in any discipline with minimum 45% marks (42% OBC, 40% SC/ST) as per BCI norms.',
      seats: 120,
      fee: '₹28,500 / Year',
      imageUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      syllabusUrl: '/api/sample-pdf/llb-syllabus',
      status: 'published',
      featured: true,
      sortOrder: 1,
    },
    {
      id: 'course-ballb',
      name: 'B.A. LL.B. (Integrated Honours)',
      nameHi: 'बी०ए० एलएल०बी० (पञ्चवर्षीय एकीकृत पाठ्यक्रम)',
      shortName: 'B.A. LL.B.',
      duration: '5 Years (10 Semesters)',
      description:
        'Integrated undergraduate law programme blending Political Science, Sociology, Economics, and Legal History with core substantive and procedural law, mandatory court internships, and moot advocacy.',
      eligibility: '10+2 or equivalent examination with minimum 45% marks (42% OBC, 40% SC/ST).',
      seats: 120,
      fee: '₹34,000 / Year',
      imageUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      syllabusUrl: '/api/sample-pdf/ba-llb-syllabus',
      status: 'published',
      featured: true,
      sortOrder: 2,
    },
    {
      id: 'course-bballb',
      name: 'B.B.A. LL.B. (Corporate & Business Law)',
      nameHi: 'बी०बी०ए० एलएल०बी० (वाणिज्य एवं विधि पाठ्यक्रम)',
      shortName: 'B.B.A. LL.B.',
      duration: '5 Years (10 Semesters)',
      description:
        'Designed for future corporate counsel, combining Principles of Management, Financial Accounting, Corporate Governance, Taxation, Intellectual Property, and Arbitration Law.',
      eligibility: '10+2 in any stream with minimum 45% marks (42% OBC, 40% SC/ST).',
      seats: 60,
      fee: '₹38,000 / Year',
      imageUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      syllabusUrl: '/api/sample-pdf/bba-llb-syllabus',
      status: 'published',
      featured: false,
      sortOrder: 3,
    },
    {
      id: 'course-llm',
      name: 'Master of Laws (LL.M.)',
      nameHi: 'विधि स्नातकोत्तर (एलएल०एम० - द्विवर्षीय)',
      shortName: 'LL.M.',
      duration: '2 Years (4 Semesters)',
      description:
        'Postgraduate research degree offering specializations in Constitutional & Administrative Law, Criminal Law, and Corporate Jurisprudence with mandatory dissertation and seminar teaching.',
      eligibility: 'LL.B. (3-Year or 5-Year Integrated) with minimum 50% aggregate marks.',
      seats: 40,
      fee: '₹42,000 / Year',
      imageUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      syllabusUrl: '/api/sample-pdf/llm-syllabus',
      status: 'published',
      featured: true,
      sortOrder: 4,
    },
  ];

  const faculty: FacultyItem[] = [
    {
      id: 'fac-1',
      name: 'Prof. (Dr.) Arvind Narayan Shukla',
      photoUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
      designation: 'Principal & Professor of Law',
      qualification: 'LL.M., Ph.D. (Constitutional Law)',
      specialization: 'Constitutional & Administrative Law',
      experience: '24 Years',
      email: 'principal@bharatlawcollege.edu.in',
      department: 'Department of Constitutional Studies',
      bio: 'Author of four treatises on Indian Federalism and former member of the University Academic Council.',
      sortOrder: 1,
      active: true,
    },
    {
      id: 'fac-2',
      name: 'Dr. Meenakshi Chaturvedi',
      photoUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      designation: 'Associate Professor & Moot Court Convenor',
      qualification: 'LL.M., Ph.D., UGC-NET',
      specialization: 'Criminal Justice & Bharatiya Nyaya Sanhita',
      experience: '15 Years',
      email: 'meenakshi.law@bharatlawcollege.edu.in',
      department: 'Department of Criminal Law',
      bio: 'Mentored 14 national moot court winning teams and leads the Women Legal Awareness Clinic.',
      sortOrder: 2,
      active: true,
    },
    {
      id: 'fac-3',
      name: 'Dr. Raghavendra Pratap Verma',
      photoUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      designation: 'Associate Professor',
      qualification: 'B.A. LL.B., LL.M., Ph.D.',
      specialization: 'Corporate Law, Insolvency & IBC',
      experience: '12 Years',
      email: 'raghavendra.law@bharatlawcollege.edu.in',
      department: 'Department of Corporate & Business Law',
      bio: 'Regular contributor to Journal of Indian Law Institute on corporate governance and arbitration.',
      sortOrder: 3,
      active: true,
    },
    {
      id: 'fac-4',
      name: 'Ms. Ananya Srivastava',
      photoUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      designation: 'Assistant Professor',
      qualification: 'LL.M. (NLSIU), UGC-NET (JRF)',
      specialization: 'Intellectual Property Rights & Cyber Law',
      experience: '8 Years',
      email: 'ananya.law@bharatlawcollege.edu.in',
      department: 'Department of Technology & IPR Law',
      bio: 'Coordinates digital legal research workshops and cyber forensics seminars for undergraduate scholars.',
      sortOrder: 4,
      active: true,
    },
    {
      id: 'fac-5',
      name: 'Shri Vivek Kumar Pandey',
      photoUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
      designation: 'Assistant Professor & Legal Aid Coordinator',
      qualification: 'LL.M., UGC-NET',
      specialization: 'Civil Procedure, Evidence & Family Law',
      experience: '10 Years',
      email: 'vivek.law@bharatlawcollege.edu.in',
      department: 'Department of Procedural Law',
      bio: 'Supervises District Court internship placements and free rural legal aid camps.',
      sortOrder: 5,
      active: true,
    },
  ];

  const notices: NoticeItem[] = [
    {
      id: 'not-1',
      title: 'Admission Notice 2026-27: Online Registration Open for LL.B., B.A. LL.B., B.B.A. LL.B. & LL.M.',
      date: '2026-11-28',
      category: 'Notice',
      language: 'Bilingual',
      description:
        'Applications are invited from eligible candidates for admission to 3-Year LL.B., 5-Year Integrated B.A. LL.B., B.B.A. LL.B., and 2-Year LL.M. programmes for Academic Session 2026-27.',
      pdfUrl: '/api/sample-pdf/admission-notice-2026',
      imageUrl: '',
      fileSize: '420 KB',
      important: true,
      published: true,
      createdAt: now,
    },
    {
      id: 'not-2',
      title: 'Date Extension for Odd Semester Examination Form Submission & Practical Viva-Voce Schedule',
      date: '2026-11-24',
      category: 'Circular',
      language: 'English',
      description:
        'Students of LL.B. (Sem I, III, V) and B.A. LL.B. are informed that the last date for examination form verification without late fee has been extended.',
      pdfUrl: '/api/sample-pdf/exam-form-extension',
      imageUrl: '',
      fileSize: '271 KB',
      important: true,
      published: true,
      createdAt: now,
    },
    {
      id: 'not-3',
      title: 'Online Issuance & Application Process for Provisional Degree and Migration Certificate',
      date: '2026-11-18',
      category: 'Notice',
      language: 'English',
      description:
        'Graduating batches of 2024-25 and 2025-26 may submit their No-Dues Clearance and apply for Provisional Certificate at the Registrar Counter.',
      pdfUrl: '/api/sample-pdf/provisional-certificate',
      imageUrl: '',
      fileSize: '1.0 MB',
      important: false,
      published: true,
      createdAt: now,
    },
    {
      id: 'not-4',
      title: 'Notice Regarding Mandatory 4-Week Court & Advocate Chamber Internship Report Submission',
      date: '2026-11-12',
      category: 'Exam',
      language: 'Bilingual',
      description:
        'Final year LL.B. and B.A. LL.B. students must submit their bound Court Diary and Senior Advocate Certificate before the Viva Board.',
      pdfUrl: '/api/sample-pdf/internship-guidelines',
      imageUrl: '',
      fileSize: '640 KB',
      important: false,
      published: true,
      createdAt: now,
    },
    {
      id: 'not-5',
      title: 'Walk-in Interview Notification for Guest Faculty in Constitutional Law & Corporate Law',
      date: '2026-11-05',
      category: 'Circular',
      language: 'Hindi',
      description:
        'Eligible candidates possessing LL.M. with NET/Ph.D. as per UGC & BCI norms are invited for Walk-in Interview in the Principal Chamber.',
      pdfUrl: '/api/sample-pdf/faculty-interview',
      imageUrl: '',
      fileSize: '315 KB',
      important: false,
      published: true,
      createdAt: now,
    },
    {
      id: 'not-6',
      title: 'UP Scholarship Renewal & Fresh Verification Notice for Law Students (Session 2026-27)',
      date: '2026-10-29',
      category: 'News',
      language: 'Hindi',
      description:
        'All eligible SC/ST/OBC/General/Minority students must submit hard copies of scholarship forms along with fee receipts in Room No. 04.',
      pdfUrl: '/api/sample-pdf/scholarship-notice',
      imageUrl: '',
      fileSize: '510 KB',
      important: true,
      published: true,
      createdAt: now,
    },
  ];

  const events: EventItem[] = [
    {
      id: 'evt-1',
      title: '7th National Moot Court & Constitutional Advocacy Competition 2026',
      date: '2026-12-18',
      location: 'Main Moot Court Hall',
      language: 'English',
      fileSize: '1.2 MB',
      description:
        'Annual inter-university moot court competition judged by Hon’ble sitting and retired High Court Justices.',
      imageUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      published: true,
    },
    {
      id: 'evt-2',
      title: 'National Legal Seminar on Bharatiya Nyaya Sanhita (BNS) & Digital Evidence',
      date: '2026-11-22',
      location: 'College Auditorium',
      language: 'Bilingual',
      fileSize: '1.8 MB',
      description:
        'One-day academic symposium examining procedural reforms under BNSS and admissibility of electronic evidence under BSA.',
      imageUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      published: true,
    },
    {
      id: 'evt-3',
      title: 'Constitution Day (Samvidhan Diwas) & Legal Literacy Camp',
      date: '2026-11-26',
      location: 'Central Lawn & Mariahu Tehsil',
      language: 'Hindi & English',
      fileSize: '950 KB',
      description:
        'Preamble reading ceremony followed by free legal awareness camp conducted by our Legal Aid Clinic.',
      imageUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      published: true,
    },
    {
      id: 'evt-4',
      title: 'Legal Research Workshop: SCC Online & Manupatra Citation Mastery',
      date: '2026-10-14',
      location: 'Central Law Library',
      language: 'English',
      fileSize: '780 KB',
      description:
        'Hands-on training for first-year law scholars on case-law mining, statutory interpretation, and memorial drafting.',
      imageUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      published: true,
    },
  ];

  const admissions: AdmissionInfo = {
    overview:
      'Admissions to Bharat Institute of Law are conducted strictly on merit and entrance evaluation in accordance with Bar Council of India (BCI) and Veer Bahadur Singh Purvanchal University guidelines.',
    procedure:
      '1. Fill the Online Admission Enquiry / Registration Form.\n2. Attend Document Verification & Counselling at the College Admission Cell.\n3. Deposit prescribed annual academic fee and collect Enrollment Receipt.\n4. Attend Induction & Moot Court Orientation Week.',
    eligibility:
      'For 5-Year B.A. LL.B. / B.B.A. LL.B.: 10+2 pass with min 45% (General), 42% (OBC), 40% (SC/ST). For 3-Year LL.B.: Bachelor’s degree with min 45% (General). For LL.M.: LL.B. degree with min 50% aggregate.',
    importantDates: [
      { id: 'dt-1', label: 'Online Application Commencement', date: '15 May 2026' },
      { id: 'dt-2', label: 'First Merit List & Counselling', date: '10 July 2026' },
      { id: 'dt-3', label: 'Spot Counselling & Late Registration', date: '25 August 2026' },
      { id: 'dt-4', label: 'Orientation & Classes Begin', date: '01 September 2026' },
    ],
    feeStructure: [
      { id: 'fee-1', program: 'LL.B. (3-Year)', annualFee: '₹28,500', seats: '120 Seats' },
      { id: 'fee-2', program: 'B.A. LL.B. (5-Year Integrated)', annualFee: '₹34,000', seats: '120 Seats' },
      { id: 'fee-3', program: 'B.B.A. LL.B. (5-Year Integrated)', annualFee: '₹38,000', seats: '60 Seats' },
      { id: 'fee-4', program: 'LL.M. (2-Year Postgraduate)', annualFee: '₹42,000', seats: '40 Seats' },
    ],
    documentsRequired: [
      'High School (10th) & Intermediate (12th) Marksheets and Certificates',
      'Graduation Marksheets (for LL.B. & LL.M. applicants)',
      'Original Transfer Certificate (TC) / Migration Certificate',
      'Character Certificate from last attended institution',
      'Caste & Income Certificate (for Reservation / Scholarship)',
      'Aadhaar Card Copy & 6 Passport Size Photographs',
    ],
    formLink: '#enquiry-form',
    brochureUrl: '/api/sample-pdf/prospectus-2026-27',
  };

  const galleries: GalleryAlbum[] = [
    {
      id: 'gal-1',
      title: 'Moot Court & Advocacy Trials 2026',
      category: 'Moot Court',
      type: 'photo',
      coverUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      description: 'Highlights from the National Moot Court Competition final rounds.',
      createdAt: now,
    },
    {
      id: 'gal-2',
      title: 'Campus Architecture & Academic Blocks',
      category: 'Campus',
      type: 'photo',
      coverUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      description: 'Main academic building, manicured lawns, and central courtyard.',
      createdAt: now,
    },
    {
      id: 'gal-3',
      title: 'Legal Seminar & Convocation Ceremony',
      category: 'Events',
      type: 'photo',
      coverUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      description: 'Keynote addresses by jurists and award distribution to meritorious graduates.',
      createdAt: now,
    },
    {
      id: 'gal-4',
      title: 'Virtual Campus Tour & Library Highlights',
      category: 'Campus Video',
      type: 'video',
      coverUrl: '/src/assets/images/law_library_interior_1796112763697.jpg',
      description: 'Guided video showcase of our law library, moot court hall, and auditorium.',
      createdAt: now,
    },
  ];

  const galleryImages: GalleryMediaItem[] = [
    {
      id: 'gi-1',
      galleryId: 'gal-1',
      url: '/src/assets/images/hero_moot_court_1796112762284.jpg',
      caption: 'Final Round Oral Arguments before Senior Judicial Panel',
      sortOrder: 1,
    },
    {
      id: 'gi-2',
      galleryId: 'gal-1',
      url: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      caption: 'Valedictory Session & Best Memorial Award Presentation',
      sortOrder: 2,
    },
    {
      id: 'gi-3',
      galleryId: 'gal-2',
      url: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      caption: 'Bharat Institute of Law Main Academic Facade',
      sortOrder: 1,
    },
    {
      id: 'gi-4',
      galleryId: 'gal-2',
      url: '/src/assets/images/law_library_interior_1796112763697.jpg',
      caption: 'Central Law Library Reading Hall',
      sortOrder: 2,
    },
    {
      id: 'gi-5',
      galleryId: 'gal-3',
      url: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
      caption: 'Annual Convocation & Constitutional Law Symposium',
      sortOrder: 1,
    },
    {
      id: 'gi-6',
      galleryId: 'gal-4',
      url: '/src/assets/images/law_library_interior_1796112763697.jpg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      caption: 'Central Law Library & Moot Court Walkthrough',
      sortOrder: 1,
    },
  ];

  const documents: DocumentItem[] = [
    {
      id: 'doc-1',
      title: 'Official College Prospectus & Information Brochure 2026-27',
      category: 'Prospectus',
      fileUrl: '/api/sample-pdf/prospectus-2026-27',
      fileType: 'PDF',
      fileSize: '2.4 MB',
      downloads: 1842,
      published: true,
      createdAt: now,
    },
    {
      id: 'doc-2',
      title: 'Academic Calendar (Odd & Even Semesters) 2026-27',
      category: 'Academic Calendar',
      fileUrl: '/api/sample-pdf/academic-calendar-2026',
      fileType: 'PDF',
      fileSize: '540 KB',
      downloads: 1290,
      published: true,
      createdAt: now,
    },
    {
      id: 'doc-3',
      title: 'LL.B. (3-Year) Revised Syllabus — BNS, BNSS & BSA Compliant',
      category: 'Syllabus',
      fileUrl: '/api/sample-pdf/llb-syllabus',
      fileType: 'PDF',
      fileSize: '1.1 MB',
      downloads: 2310,
      published: true,
      createdAt: now,
    },
    {
      id: 'doc-4',
      title: 'B.A. LL.B. (5-Year Integrated) Complete Ordinance & Syllabus',
      category: 'Syllabus',
      fileUrl: '/api/sample-pdf/ba-llb-syllabus',
      fileType: 'PDF',
      fileSize: '1.4 MB',
      downloads: 1680,
      published: true,
      createdAt: now,
    },
    {
      id: 'doc-5',
      title: 'UGC & BCI Anti-Ragging Compliance Undertaking & Policy',
      category: 'Policies',
      fileUrl: '/api/sample-pdf/anti-ragging-policy',
      fileType: 'PDF',
      fileSize: '390 KB',
      downloads: 945,
      published: true,
      createdAt: now,
    },
    {
      id: 'doc-6',
      title: 'Annual Legal Aid Clinic & Moot Court Activity Report 2025-26',
      category: 'Reports',
      fileUrl: '/api/sample-pdf/annual-report',
      fileType: 'PDF',
      fileSize: '1.9 MB',
      downloads: 612,
      published: true,
      createdAt: now,
    },
  ];

  const footerLinks: FooterLink[] = [
    { id: 'fl-1', column: 'quick', label: 'Right to Information (RTI)', url: '/page/about-college', sortOrder: 1, active: true },
    { id: 'fl-2', column: 'quick', label: 'Academic Calendar', url: '/documents', sortOrder: 2, active: true },
    { id: 'fl-3', column: 'quick', label: 'Law Courses & Syllabus', url: '/courses', sortOrder: 3, active: true },
    { id: 'fl-4', column: 'quick', label: 'Anti-Ragging Policy', url: '/page/student-corner', sortOrder: 4, active: true },
    { id: 'fl-5', column: 'quick', label: 'Moot Court & Legal Aid', url: '/page/infrastructure', sortOrder: 5, active: true },
    { id: 'fl-6', column: 'quick', label: 'Central Law Library', url: '/page/library', sortOrder: 6, active: true },
    { id: 'fl-7', column: 'quick', label: 'Admissions 2026-27', url: '/admissions', sortOrder: 7, active: true },
    { id: 'fl-8', column: 'quick', label: 'Sitemap', url: '/sitemap', sortOrder: 8, active: true },
    { id: 'fl-9', column: 'important', label: 'Bar Council of India (BCI)', url: 'https://www.barcouncilofindia.org', sortOrder: 1, active: true },
    { id: 'fl-10', column: 'important', label: 'V.B.S. Purvanchal University', url: 'https://www.vbspu.ac.in', sortOrder: 2, active: true },
    { id: 'fl-11', column: 'important', label: 'Bharatiya Nyaya Sanhita (BNS)', url: '/documents', sortOrder: 3, active: true },
    { id: 'fl-12', column: 'important', label: 'National Cyber Crime Portal', url: 'https://cybercrime.gov.in', sortOrder: 4, active: true },
    { id: 'fl-13', column: 'important', label: 'UP Scholarship Portal', url: 'https://scholarship.up.gov.in', sortOrder: 5, active: true },
    { id: 'fl-14', column: 'important', label: 'Faculty Directory', url: '/faculty', sortOrder: 6, active: true },
    { id: 'fl-15', column: 'important', label: 'Contact & Grievance Cell', url: '/contact', sortOrder: 7, active: true },
    { id: 'fl-16', column: 'important', label: 'Admin CMS Portal', url: '/admin', sortOrder: 8, active: true },
  ];

  const footerConfig: FooterConfig = {
    aboutText:
      'Bharat Institute of Law — Approved by Bar Council of India and affiliated to Veer Bahadur Singh Purvanchal University, committed to excellence in legal education.',
    copyrightText: '© 2026 Bharat Institute of Law, Jaunpur (U.P.). All Rights Reserved.',
    feedbackUrl: '/contact',
    googleAppUrl: '/page/student-corner',
    cmsAppUrl: '/admin',
  };

  const admissionEnquiries: AdmissionEnquiry[] = [
    {
      id: 'enq-1',
      fullName: 'Aarav Mishra',
      email: 'aarav.mishra@example.com',
      phone: '+91 98390 11223',
      program: 'B.A. LL.B. (5-Year)',
      category: 'General',
      percentage: '84.5%',
      message: 'Interested in hostel availability and CLAT/merit admission schedule.',
      status: 'New',
      createdAt: now,
    },
    {
      id: 'enq-2',
      fullName: 'Priya Singh',
      email: 'priya.singh@example.com',
      phone: '+91 94152 88990',
      program: 'LL.B. (3-Year)',
      category: 'OBC',
      percentage: '72.0%',
      message: 'Completed B.Com in 2026; requesting document checklist for July counselling.',
      status: 'Contacted',
      createdAt: now,
    },
  ];

  const contactMessages: ContactMessage[] = [
    {
      id: 'msg-1',
      name: 'Adv. Rajesh Kumar Dubey',
      email: 'rajesh.dubey@example.com',
      phone: '+91 99350 44556',
      subject: 'Internship Offer for Final Year LL.B. Students',
      message: 'Our District Court chamber is accepting 4 summer legal interns from Bharat Institute of Law.',
      status: 'New',
      adminReplyNote: '',
      createdAt: now,
    },
  ];

  const activityLogs: ActivityLog[] = [
    {
      id: 'log-1',
      adminName: 'System Initializer',
      action: 'INITIALIZE',
      module: 'Database',
      details: 'Law College CMS schema & sample institutional records initialized.',
      createdAt: now,
    },
  ];

  return {
    adminRoles,
    admins: [],
    settings,
    menus,
    pages,
    sliders,
    dignitaries,
    homepageSections,
    stats,
    quickPortals,
    courses,
    faculty,
    notices,
    events,
    admissions,
    admissionEnquiries,
    galleries,
    galleryImages,
    documents,
    contactMessages,
    footerLinks,
    footerConfig,
    activityLogs,
  };
}

let cachedState: DatabaseState | null = null;

export function getDb(): DatabaseState {
  if (cachedState) return cachedState;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      cachedState = JSON.parse(raw) as DatabaseState;
      return cachedState;
    } catch (err) {
      console.error('Failed to read DB file, recreating:', err);
    }
  }

  cachedState = createInitialState();
  saveDb(cachedState);
  return cachedState;
}

export function saveDb(nextState?: DatabaseState): void {
  const stateToWrite = nextState ?? cachedState;
  if (!stateToWrite) return;
  cachedState = stateToWrite;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(stateToWrite, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function addActivityLog(adminName: string, action: string, module: string, details: string): void {
  const db = getDb();
  const entry: ActivityLog = {
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    adminName,
    action,
    module,
    details,
    createdAt: new Date().toISOString(),
  };
  db.activityLogs.unshift(entry);
  if (db.activityLogs.length > 150) {
    db.activityLogs = db.activityLogs.slice(0, 150);
  }
  saveDb();
}
