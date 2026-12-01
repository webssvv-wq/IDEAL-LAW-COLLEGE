import React from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Download,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Gavel,
  Globe,
  GraduationCap,
  Landmark,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Scale,
  Building2,
  Users,
  GraduationCap,
  BookOpen,
  Award,
  Landmark,
  Briefcase,
  Gavel,
  Globe,
  FileText,
  CheckCircle2,
  UserCheck,
  CalendarCheck,
  FilePlus2,
  ClipboardList,
  FileSpreadsheet,
  Download,
  BookMarked,
  ShieldCheck,
};

export const DynamicIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  const IconComp = ICON_MAP[name] || Scale;
  return <IconComp className={className} />;
};
