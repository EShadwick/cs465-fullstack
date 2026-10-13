import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';
import { User } from '../models/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  public formError: string = '';
  submitted = false;

  credentials = {
    name: '',
    email: '',
    password: ''
  }

  constructor(
    private router: Router,
    private authenticationService: AuthenticationService
  ) { }

  ngOnInit(): void {
  }

  // Runs when the user clicks Sign In!
  // Only email and password are needed to log in. (The guide's form also
  // required a Name, which the login endpoint never uses.)
  public onLoginSubmit(): void {
    this.formError = '';
    if (!this.credentials.email || !this.credentials.password) {
      this.formError = 'Email and password are required, please try again';
    } else {
      this.doLogin();
    }
  }

  // Sends the credentials to the API through the AuthenticationService.
  // Waits for the API's answer instead of polling with a timer, so a good
  // login goes straight to the trip list and a bad one shows the reason.
  private doLogin(): void {
    let newUser = {
      name: this.credentials.name,
      email: this.credentials.email
    } as User;

    // console.log('LoginComponent::doLogin');
    this.submitted = true;

    this.authenticationService.login(newUser, this.credentials.password)
      .subscribe({
        next: () => {
          this.submitted = false;
          if (this.authenticationService.isLoggedIn()) {
            // console.log('Router::Direct');
            this.router.navigate(['']);
          } else {
            this.formError = 'Login failed, please try again';
          }
        },
        error: (error: HttpErrorResponse) => {
          this.submitted = false;
          if (error.status === 0) {
            this.formError = 'Cannot reach the API server. Is Express running on port 3000?';
          } else {
            this.formError = error.error?.message || 'Login failed, please try again';
          }
        }
      });
  }
}
