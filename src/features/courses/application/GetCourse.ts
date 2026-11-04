import type { CourseRepository } from "@core/ports/CourseRepository.js";
import type { CourseWithModules } from "@core/domain/entities/Course.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export function makeGetCourse(courseRepo: CourseRepository) {
  return async (idOrSlug: string): Promise<CourseWithModules> => {
    let course: CourseWithModules | null;

    // Si es numérico, buscar por ID; sino por slug
    if (/^\d+$/.test(idOrSlug)) {
      course = await courseRepo.findById(Number(idOrSlug));
    } else {
      course = await courseRepo.findBySlug(idOrSlug);
    }

    if (!course) {
      throw new NotFoundError("Curso no encontrado");
    }

    return course;
  };
}
