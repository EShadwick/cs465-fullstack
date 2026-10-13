import { Inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { TripDataService } from '../services/trip-data.service';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  // Setup our storage and service access
  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) { }

  // Variable to handle Authentication Responses
  authResp: AuthResponse = new AuthResponse();

  // Get our token from our Storage provider.
  // NOTE: For this application we have decided that we will name
  // the key for our token 'travlr-token'
  public getToken(): string {
    const out = this.storage.getItem('travlr-token');

    // Make sure we return a string even if we don't have a token
    if (!out) {
      return '';
    }
    return out;
  }

  // Save our token to our Storage provider.
  public saveToken(token: string): void {
    this.storage.setItem('travlr-token', token);
  }

  // Logout of our application and remove the JWT from Storage
  public logout(): void {
    this.storage.removeItem('travlr-token');
  }

  // Boolean to determine if we are logged in and the token is
  // still valid. Even if we have a token we will still have to
  // reauthenticate if the token has expired
  public isLoggedIn(): boolean {
    const token: string = this.getToken();
    if (!token) {
      return false;
    }
    try {
      const payload = this.decodePayload(token);
      return payload.exp > (Date.now() / 1000);
    } catch {
      // Token in storage is not a readable JWT, treat as logged out
      return false;
    }
  }

  // Retrieve the current user. This function should only be called
  // after the calling method has checked to make sure that the user
  // isLoggedIn.
  public getCurrentUser(): User {
    const token: string = this.getToken();
    const { email, name } = this.decodePayload(token);
    return { email, name } as User;
  }

  // Login method that leverages the login method in tripDataService.
  // The token is saved as soon as the API returns it. The Observable is
  // handed back so the login form can react to success or failure
  // (for example, show "Incorrect email or password.").
  public login(user: User, passwd: string): Observable<AuthResponse> {
    return this.tripDataService.login(user, passwd)
      .pipe(tap((value: AuthResponse) => this.handleAuthResponse(value)));
  }

  // Register method that leverages the register method in
  // tripDataService. The API logs a new user in immediately upon
  // registration, so the returned token is saved the same way.
  public register(user: User, passwd: string): Observable<AuthResponse> {
    return this.tripDataService.register(user, passwd)
      .pipe(tap((value: AuthResponse) => this.handleAuthResponse(value)));
  }

  private handleAuthResponse(value: AuthResponse): void {
    if (value && value.token) {
      // console.log(value);
      this.authResp = value;
      this.saveToken(this.authResp.token);
    }
  }

  // Read the payload (middle section) of a JWT.
  // JWTs use base64url encoding ('-' and '_' instead of '+' and '/'),
  // which atob() rejects, so convert it first. TextDecoder keeps any
  // non-ASCII characters in a user's name intact.
  private decodePayload(token: string): any {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
}
