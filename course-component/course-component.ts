import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../../app/services/course.service';
import { CoursebaseModel } from '../../../models/coursebasemodel';
import { CourseCreateModel } from '../../../models/course-create-model';
import { UUIDTypes } from 'uuid';
import { ChangeDetectorRef } from '@angular/core';
import { ModuleCreateModel } from '../../../models/module-create-modle';
import { ModuleService } from '../../../app/services/admin-module.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-course-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './course-component.html',
  styleUrl: './course-component.css',
})
export class CourseComponent implements OnInit {
  isSaving = false;
  isEditMode = false;
  editCourseId: UUIDTypes | null = '';

  showModal = false;
  courses: CoursebaseModel[] = [];

  newCourse: CourseCreateModel = {
    courseName: '',
    courseDescription: '',
    thumbnail: '',
    created_on: Date.now(),
  };
  courseid: UUIDTypes = '';
  constructor(
    private courseService: CourseService,
    private cdr: ChangeDetectorRef,
    private moduleService: ModuleService,
  ) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses() {
    this.courseService.getAllCourses().subscribe({
      next: (res) => {
        this.courses = res;
      },
      error: (err) => console.error(err),
    });
  }

  modules: ModuleCreateModel[] = [];

  onShowModal() {
    this.showModal = true;
    console.log(this.courses);
  }

  onCloseModal() {
    this.showModal = false;
    this.resetForm();
  }

  createCourse() {
    if (!this.isEditMode) {
      if (!this.newCourse.courseName || !this.newCourse.courseDescription) {
        alert('Please fill all fields');
        return;
      }

      this.isSaving = true;

      this.courseService.addCourse(this.newCourse).subscribe({
        next: (res) => {
          this.courseid = res.courseId;

          if (this.modules.length === 0) {
            this.afterSave();
            return;
          }

          const requests = this.modules.map((m, index) => {
            return this.moduleService.addModule({
              courseId: this.courseid,
              module_title: m.module_title,
              module_html_url: m.module_html_url,
              module_order: index + 1,
              is_active: true,
            });
          });

          // 🔥 WAIT for all module inserts
          forkJoin(requests).subscribe({
            next: () => {
              this.afterSave();
            },
            error: (err) => {
              console.error('Module save failed', err);
              this.isSaving = false;
            },
          });
        },
        error: (err) => {
          console.error(err);
          this.isSaving = false;
        },
      });
    } else {
      this.isSaving = true;

      // 1️⃣ Update course first
      this.courseService.updateCourse(this.editCourseId!, this.newCourse).subscribe({
        next: () => {
          // 2️⃣ Prepare module operations
          const requests = this.modules.map((m, index) => {
            const payload = {
              courseId: this.editCourseId!,
              module_title: m.module_title,
              module_html_url: m.module_html_url,
              module_order: index + 1,
              is_active: true,
            };

            // 🔹 Update if module exists
            if (m.courseId) {
              return this.moduleService.updateModule(m.courseId, payload);
            }

            // 🔹 Otherwise create new module
            return this.moduleService.addModule(payload);
          });

          // 3️⃣ Execute all module operations
          forkJoin(requests).subscribe({
            next: () => {
              this.afterSave();
            },
            error: (err) => {
              console.error('Module update failed', err);
              this.isSaving = false;
            },
          });
        },
        error: (err) => {
          console.error('Course update failed', err);
          this.isSaving = false;
        },
      });
    }
  }

  afterSave() {
    this.showModal = false;
    this.resetForm();
    this.modules = [];
    this.isSaving = false;
    this.loadCourses();
  }

  editCourse(course: CoursebaseModel) {
    this.isEditMode = true;
    this.editCourseId = course.courseId;
    console.log(course);

    this.newCourse = {
      courseName: course.course_title,
      courseDescription: course.course_description,
      thumbnail: course.thumbnail || '',
      created_on: Date.now(),
    };

    // ✅ LOAD MODULES HERE
    this.moduleService.getModulesByCourse(course.courseId).subscribe({
      next: (res) => {
        this.modules = res;
      },
      error: (err) => console.error(err),
    });

    this.showModal = true;
  }

  resetForm() {
    this.newCourse = {
      courseName: '',
      courseDescription: '',
      thumbnail: '',
      created_on: Date.now(),
    };
    this.isEditMode = false;
    this.editCourseId = null;
  }
  deleteCourse(id: UUIDTypes) {
    if (!confirm('Are you sure?')) return;

    this.courseService.deleteCourse(id).subscribe({
      next: () => {
        setTimeout(() => {
          this.loadCourses();
        }, 0);
      },
      error: (err) => console.error(err),
    });
    this.cdr.detectChanges();
  }

  newModule: ModuleCreateModel = {
    courseId: '',
    module_title: '',
    module_order: 0,
    module_html_url: '',
    is_active: true,
  };

  addModule() {
    if (!this.newModule.module_title || !this.newModule.module_html_url) return;

    this.modules.push({
      ...this.newModule,
      module_order: this.modules.length + 1,
    });

    this.newModule = {
      courseId: '',
      module_title: '',
      module_order: 0,
      module_html_url: '',
      is_active: true,
    };
  }

  removeModule(index: number) {
    this.modules.splice(index, 1);
  }
}
