import type { CourseRepository } from "@core/ports/CourseRepository.js";
import type { Course } from "@core/domain/entities/Course.js";

export function makeGetCourses(courseRepo: CourseRepository) {
  return async (): Promise<Course[]> => {
    return courseRepo.findAllPublished();
  };
}
