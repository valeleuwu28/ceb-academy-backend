import type { CourseRepository } from "@core/ports/CourseRepository.js";
import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";

export function makeGetMyCourses(
  courseRepo: CourseRepository,
  enrollmentRepo: EnrollmentRepository,
) {
  return async (userId: number) => {
    const enrollments = await enrollmentRepo.findAllByUser(userId);
    const courses = await courseRepo.findAllPublished();
    const byId = new Map(courses.map((c) => [c.id, c]));

    return enrollments
      .map((e) => {
        const course = byId.get(e.courseId);
        return course ? { course, enrollment: e } : null;
      })
      .filter((x): x is { course: any; enrollment: any } => x !== null);
  };
}
