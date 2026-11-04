import type {
  Course,
  CourseWithModules,
} from "@core/domain/entities/Course.js";

export interface CourseRepository {
  findAllPublished(): Promise<Course[]>;
  findById(id: number): Promise<CourseWithModules | null>;
  findBySlug(slug: string): Promise<CourseWithModules | null>;
}
