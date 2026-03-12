import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar }  from './components/navbar/navbar';
import { Narbar1 } from './components/narbar1/narbar1';
import { Marquee } from './components/marquee/marquee';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar, Narbar1, Marquee],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}