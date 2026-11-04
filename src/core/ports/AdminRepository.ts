import { AdminCourseSummary } from "@core/domain/entities/Admin";
export interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  completionRate: number;
  certificatesIssued: number;
  quizzesPassedRate: number;
  monthlyEnrollments: { month: string; count: number }[];
  recentActivity: {
    id: string;
    student: string;
    action: string;
    course: string;
    date: string;
  }[];
  latestDraft: { id: string; title: string; updatedAt: string } | null;
  sectionStats: { name: string; count: number }[];
}

export interface AdminRepository {
  getStats(): Promise<AdminStats>;
  getStats(userId: number): Promise<AdminStats>;
  getCoursesWithStats(userId: number): Promise<AdminCourseSummary[]>;

  getMySections(userId: number): Promise<Section[]>;
}

export interface Section {
  id: number;
  name: string;
  slug: string;
}
export interface AdminCourseDetail {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  imageUrl: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  sectionId: string | null;
  createdAt: string;
}
