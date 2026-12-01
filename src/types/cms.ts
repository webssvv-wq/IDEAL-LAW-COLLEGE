export interface AdminRole {
  id: string;
  name: string;
  permissions: string[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  roleId: string;
  active: boolean;
  lastLogin?: string;
  createdAt: string;
}

export type PublicAdminUser = Omit<AdminUser, 'passwordHash'> & {
  roleName?: string;
  permissions?: string[];
};

export interface SiteSettings {
  collegeNameEn: string;
  collegeNameHi: string;
  affiliationEn: string;
  affiliationHi: string;
  collegeCode: string;
  logoUrl: string;
  patronImageUrl: string;
  faviconUrl: string;
  email: string;
  phone: string;
  whatsapp: string;
  addressEn: string;
  addressHi: string;
  websiteTitle: string;
  seoDescription: string;
  seoKeywords: string;
  primaryColor: string;
  accentColor: string;
  mapEmbedUrl: string;
  maintenanceMode: boolean;
  facebookUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  visitorCount: number;
  lastUpdated: string;
  topBarTags: { label: string; url: string; isNew?: boolean }[];
}

export interface MenuItem {
  id: string;
  titleEn: string;
  titleHi: string;
  url: string;
  pageId?: string;
  parentId: string | null;
  sortOrder: number;
  active: boolean;
  openInNewTab: boolean;
}

export interface CmsPage {
  id: string;
  titleEn: string;
  titleHi: string;
  slug: string;
  bannerUrl: string;
  imageUrl: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  status: 'published' | 'draft';
  layout: 'standard' | 'sidebar' | 'fullwidth';
  createdAt: string;
  updatedAt: string;
}

export interface SliderItem {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  buttonText: string;
  buttonUrl: string;
  imageUrl: string;
  sortOrder: number;
  active: boolean;
}

export interface DignitaryItem {
  id: string;
  name: string;
  designation: string;
  roleTitle: string;
  imageUrl: string;
  message: string;
  sortOrder: number;
  active: boolean;
}

export interface HomepageSection {
  id: string;
  key:
    | 'hero_slider'
    | 'whats_new'
    | 'featured_courses'
    | 'quick_portals'
    | 'central_hub'
    | 'stats_counters'
    | 'events_carousel'
    | 'gallery_strip'
    | 'campus_map';
  titleEn: string;
  titleHi: string;
  visible: boolean;
  sortOrder: number;
}

export interface StatCounter {
  id: string;
  label: string;
  value: string;
  icon: string;
  color: string;
  sortOrder: number;
}

export interface QuickPortalLink {
  id: string;
  label: string;
  url: string;
  icon: string;
  color: string;
  isNew?: boolean;
  sortOrder: number;
  active: boolean;
}

export interface CourseItem {
  id: string;
  name: string;
  nameHi: string;
  shortName: string;
  duration: string;
  description: string;
  eligibility: string;
  seats: number;
  fee: string;
  imageUrl: string;
  syllabusUrl: string;
  status: 'published' | 'draft';
  featured: boolean;
  sortOrder: number;
}

export interface FacultyItem {
  id: string;
  name: string;
  photoUrl: string;
  designation: string;
  qualification: string;
  specialization: string;
  experience: string;
  email: string;
  department: string;
  bio: string;
  sortOrder: number;
  active: boolean;
}

export interface NoticeItem {
  id: string;
  title: string;
  date: string;
  category: 'Notice' | 'Circular' | 'News' | 'Exam';
  language: 'English' | 'Hindi' | 'Bilingual';
  description: string;
  pdfUrl: string;
  imageUrl: string;
  fileSize: string;
  important: boolean;
  published: boolean;
  createdAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  location: string;
  language: string;
  fileSize: string;
  description: string;
  imageUrl: string;
  published: boolean;
}

export interface AdmissionInfo {
  overview: string;
  procedure: string;
  eligibility: string;
  importantDates: { id: string; label: string; date: string }[];
  feeStructure: { id: string; program: string; annualFee: string; seats: string }[];
  documentsRequired: string[];
  formLink: string;
  brochureUrl: string;
}

export interface AdmissionEnquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  program: string;
  category: string;
  percentage: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Contacted';
  createdAt: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  category: string;
  type: 'photo' | 'video';
  coverUrl: string;
  description: string;
  createdAt: string;
}

export interface GalleryMediaItem {
  id: string;
  galleryId: string;
  url: string;
  videoUrl?: string;
  caption: string;
  sortOrder: number;
}

export interface DocumentItem {
  id: string;
  title: string;
  category:
    | 'Prospectus'
    | 'Academic Calendar'
    | 'Syllabus'
    | 'Policies'
    | 'Reports'
    | 'Important Documents';
  fileUrl: string;
  fileType: string;
  fileSize: string;
  downloads: number;
  published: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Replied' | 'Archived';
  adminReplyNote: string;
  createdAt: string;
}

export interface FooterLink {
  id: string;
  column: 'quick' | 'important';
  label: string;
  url: string;
  sortOrder: number;
  active: boolean;
}

export interface FooterConfig {
  aboutText: string;
  copyrightText: string;
  feedbackUrl: string;
  googleAppUrl: string;
  cmsAppUrl: string;
}

export interface ActivityLog {
  id: string;
  adminName: string;
  action: string;
  module: string;
  details: string;
  createdAt: string;
}

export interface SiteDataPayload {
  settings: SiteSettings;
  menus: MenuItem[];
  pages: CmsPage[];
  sliders: SliderItem[];
  dignitaries: DignitaryItem[];
  homepageSections: HomepageSection[];
  stats: StatCounter[];
  quickPortals: QuickPortalLink[];
  courses: CourseItem[];
  faculty: FacultyItem[];
  notices: NoticeItem[];
  events: EventItem[];
  admissions: AdmissionInfo;
  galleries: GalleryAlbum[];
  galleryImages: GalleryMediaItem[];
  documents: DocumentItem[];
  footerLinks: FooterLink[];
  footerConfig: FooterConfig;
}
