import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-marquee',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './marquee.html',
  styleUrl: './marquee.css'
})
export class Marquee implements OnDestroy {
  photoUrl: string | null = null;

  ngOnDestroy() {
    // nothing to clean up — animation is pure CSS
  }

  onPhotoChange(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e: any) => { this.photoUrl = e.target.result; };
    reader.readAsDataURL(file);
  }
}