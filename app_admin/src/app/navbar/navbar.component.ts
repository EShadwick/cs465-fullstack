import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit {

  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) { }

  ngOnInit() { }

  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  // Name from the JWT payload, shown next to the Log Out link
  public getUserName(): string {
    return this.authenticationService.getCurrentUser().name;
  }

  // Clear the token and return to the trip list, where the
  // Add/Edit/Delete buttons are now hidden
  public onLogout(): void {
    this.authenticationService.logout();
    this.router.navigate(['']);
  }
}
