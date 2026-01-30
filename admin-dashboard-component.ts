import { Component, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute, RouterOutlet } from '@angular/router';
import { NavBarComponent } from '../nav-bar-component/nav-bar-component';


@Component({
  selector: 'app-admin-dashboard-component',
  standalone: true,
  imports: [NavBarComponent, RouterOutlet],
  templateUrl: './admin-dashboard-component.html',
  styleUrls: ['./admin-dashboard-component.css'],
})
export class AdminDashboardComponent  {
  

  
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  onCourse() {
    this.router.navigate(['course'], { relativeTo: this.route });
  }

  onUsers() {
    this.router.navigate(['users'], { relativeTo: this.route });
  }

  onEnrollments() {
    this.router.navigate(['enrollments'], { relativeTo: this.route });
  }
}
