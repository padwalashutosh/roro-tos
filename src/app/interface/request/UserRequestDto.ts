import { UsersDto } from "./userDto";


export class UserRequestDto {
  roleId?: number[];
  usersDto?: UsersDto;

  constructor(
    roleId?: number[],
    usersDto?: UsersDto
  ) {
    this.roleId = roleId;
    this.usersDto = usersDto;
  }
}