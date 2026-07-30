export class UserDetailsShortDTO {
    id?: number;
    userId?: string;
    password?: string;
    email?: string;
    roles?: string[];
    token?: string;
    username?: string;
    constructor(
        id?: number,
        userId?: string,
        username?: string,
        password?: string,
        email?: string,
        roles?: string[],
        token?: string
    ) {
        this.id = id;
        this.userId = userId;
        this.password = password;
        this.email = email;
        this.roles = roles;
        this.token = token;
        this.username = username;
    }
}
