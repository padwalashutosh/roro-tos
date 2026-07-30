import { Injectable } from "@angular/core";

const TOKEN_KEY = 'AuthToken';

@Injectable()
export class TokenStorage {

  constructor() { }

  signOut() {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.clear();
  }

  public saveToken(token: string) {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.setItem(TOKEN_KEY,  token);

  }

  public getToken(): string |null  {
    return sessionStorage.getItem(TOKEN_KEY);
  }

   public saveUserId(userId: number) {           // ← ADD
    window.sessionStorage.setItem('AuthUserId', userId.toString());
  }

  public getUserId(): string | null {           // ← ADD
    return window.sessionStorage.getItem('AuthUserId');
  }
}
