// What the /api/login and /api/register endpoints send back: { token: '<JWT>' }
export class AuthResponse {
  token: string;

  constructor() {
    this.token = '';
  }
}
