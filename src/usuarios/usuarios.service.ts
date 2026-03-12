import { Injectable } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { user } from '../interfaces/user.interface';

@Injectable()
export class UsuariosService {
  private usuarios:user[]=[];
  private id:number = 1;
  create(dto: CreateUsuarioDto) {
    const user = {id:this.id++,...dto};
    this.usuarios.push(user);
    return user;

  }

  findAll() {
    return this.usuarios;
  }

  findOne(id: number) {
    return this.usuarios.find(user => user.id === id);
  }

  update(id: number, dto: UpdateUsuarioDto) {

    const index = this.usuarios.findIndex(user => user.id === id);
    this.usuarios[index] = {...this.usuarios[index],...dto}
    return this.usuarios[index];
  }

  remove(id: number) {
    this.usuarios = this.usuarios.filter(user => user.id !== id);
    return {delete:true};
  }
}
