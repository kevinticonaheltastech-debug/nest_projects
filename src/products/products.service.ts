import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { product } from '../interfaces/product.interface';
@Injectable()
export class ProductsService {
  private products:product[] = [];
  private idCounter = 1;
  create(dto: CreateProductDto) {
    const product = {id: this.idCounter++,...dto};
    this.products.push(product);
    return product;
  }

  findAll() {
    return this.products;
  }

  findOne(id: number) {
    return this.products.find(p => p.id === id);
  }

  update(id: number, dto: UpdateProductDto) {
    const index = this.products.findIndex(p => p.id === id);
    this.products[index] = {...this.products[index],...dto};
    return this.products[index];
  }

  remove(id: number) {
    this.products = this.products.filter(p => p.id != id);
    return {delete : true};
  }
}
