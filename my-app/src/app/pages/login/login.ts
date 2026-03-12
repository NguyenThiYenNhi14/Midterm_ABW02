import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  activeTab: 'login' | 'register' = 'login';

  error = '';
  successMsg = '';
  loading = false;

  // Login
  email = '';
  password = '';
  showPassword = false;

  // Register
  reg = { name: '', email: '', password: '', confirmPassword: '', phone: '', address: '' };
  showRegPassword = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  switchTab(tab: 'login' | 'register') {
    this.activeTab = tab;
    this.error = '';
    this.successMsg = '';
    this.loading = false;
    this.cdr.detectChanges();
  }

  login() {
    if (!this.email || !this.password) {
      this.error = 'Please enter email and password.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.auth.saveUser(res.token, res.user);
        this.loading = false;
        if (res.user.role === 'employee') {
          this.router.navigate(['/revenue']);
        } else {
          this.router.navigate(['/products']);
        }
      },
      error: () => {
        this.error = 'Invalid email or password.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  register() {
    this.error = '';
    this.successMsg = '';

    if (!this.reg.name.trim()) { this.error = 'Full name is required.'; return; }
    if (!this.reg.email.trim()) { this.error = 'Email is required.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.reg.email)) { this.error = 'Please enter a valid email address.'; return; }
    if (!this.reg.password) { this.error = 'Password is required.'; return; }
    if (this.reg.password.length < 6) { this.error = 'Password must be at least 6 characters.'; return; }
    if (this.reg.password !== this.reg.confirmPassword) { this.error = 'Passwords do not match.'; return; }

    this.loading = true;
    this.cdr.detectChanges();

    this.auth.register({
      name:     this.reg.name.trim(),
      email:    this.reg.email.trim().toLowerCase(),
      password: this.reg.password,
      phone:    this.reg.phone.trim(),
      address:  this.reg.address.trim()
    }).subscribe({
      next: (res) => {
        const savedName = this.reg.name;
        // Reset form và dừng loading TRƯỚC
        this.reg = { name: '', email: '', password: '', confirmPassword: '', phone: '', address: '' };
        this.loading = false;
        this.successMsg = `Account created! Welcome, ${savedName}. Please sign in.`;
        this.cdr.detectChanges();

        // Chuyển sang login sau 1.8s
        setTimeout(() => {
          this.activeTab = 'login';
          this.successMsg = '';
          this.error = '';
          this.cdr.detectChanges();
        }, 1800);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Registration failed. Email may already be in use.';
        this.cdr.detectChanges();
      }
    });
  }
}