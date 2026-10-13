// The admin user as the Angular app sees it.
// The password hash and salt stay on the server, so only email and name
// are tracked here.
export class User {
  email: string;
  name: string;

  constructor() {
    this.email = '';
    this.name = '';
  }
}
