/**
 * Types definition for DojoConnect
 */

export type UserRole = 'landing' | 'teacher' | 'parent' | 'student' | 'leader';

export interface AvatarConfig {
  bodyColor: string; // hex or tailwind class color name
  eyes: number; // 1, 2, 3
  mouth: 'smile' | 'fangs' | 'open' | 'flat';
  horns: number; // 0, 1, 2
  accessory: 'none' | 'sunglasses' | 'crown' | 'wizard' | 'halo' | 'party';
  level: number; // 1, 2, 3 (based on points threshold)
}

export interface Student {
  id: string;
  name: string;
  points: number;
  avatar: AvatarConfig;
  classId: string;
  parentEmail: string;
  parentName: string;
}

export interface Class {
  id: string;
  name: string;
  teacherId: string;
  teacherName: string;
  studentCount: number;
  parentCount: number;
}

export interface PointFeedback {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  type: 'positive' | 'improvement';
  skillName: string;
  skillEmoji: string;
  points: number;
  timestamp: string;
}

export interface StoryComment {
  id: string;
  author: string;
  role: 'teacher' | 'parent' | 'leader';
  text: string;
  timestamp: string;
}

export interface Story {
  id: string;
  classId: string;
  className: string;
  teacherName: string;
  content: string;
  image: string | null; // Base64 canvas string or URL
  timestamp: string;
  likes: number;
  comments: StoryComment[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'teacher' | 'parent' | 'leader';
  recipientId: string;
  recipientName: string;
  content: string;
  translations?: Record<string, string>; // language code -> translated string
  timestamp: string;
  isRead: boolean;
}

export interface SchoolEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string;
  classId?: string; // Empty if institution-wide
  type: 'event' | 'reminder' | 'meeting';
}

export interface AttendanceRecord {
  date: string; // YYYY-MM-DD
  classId: string;
  records: Record<string, 'present' | 'absent' | 'late'>; // studentId -> status
}

export interface PortfolioItem {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  title: string;
  type: 'draw' | 'image' | 'text' | 'audio';
  content: string; // SVG path, text, simulated base64 audio description
  timestamp: string;
  status: 'pending' | 'approved';
}

export interface SyncQueueItem {
  id: string;
  action: 'add_point' | 'add_story' | 'send_message' | 'save_attendance' | 'add_event' | 'submit_portfolio';
  payload: any;
  timestamp: string;
}

export interface PrivacySettings {
  essential: boolean;
  performance: boolean;
  functional: boolean;
  pupilPrivacyConsent: boolean;
  dataRetentionMonths: number;
}
