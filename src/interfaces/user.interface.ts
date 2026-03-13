import { Product } from "./product.interface";
export interface User{
    id:number;
    name : string;
    age: number;
    email:string;
    Products?: Product[];
}

