import { User } from "./user.interface";
export interface Product{
    id:number;
    name:string;
    price:number;
    descripcion : string
    compradorId : number;
    Comprador : User;
}
