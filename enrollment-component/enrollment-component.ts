import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-enrollment-component',
  imports: [CommonModule],
  templateUrl: './enrollment-component.html',
  styleUrl: './enrollment-component.css',
})
export class EnrollmentComponent {
  course = {
    title: 'Introduction to React',
    description: 'Learn the fundamentals of React and build modern web applications',
    enrolled: 3,
    completed: 2,
    inProgress: 1,
    image: 'https://miro.medium.com/v2/resize:fit:1200/1*B5x8kS1mJ5kzJ3xkO3pZ1w.png'
  };

  users = [
    {
      name: 'Sarah Johnson',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
      progress: 100
    },
    {
      name: 'Michael Chen',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
      progress: 65
    },
    {
      name: 'Emily Rodriguez',
      avatar: 'https://randomuser.me/api/portraits/women/65.jpg',
      progress: 100
    }
  ];
}
