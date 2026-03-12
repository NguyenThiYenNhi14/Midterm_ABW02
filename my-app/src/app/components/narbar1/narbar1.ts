import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-narbar1',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './narbar1.html',
  styleUrl: './narbar1.css'
})
export class Narbar1 {
  constructor(
    public auth: AuthService,
    private router: Router
  ) {}

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}