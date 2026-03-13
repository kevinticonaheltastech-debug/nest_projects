# CRUD con NestJS + Prisma + PostgreSQL

Documentación del proceso para implementar un CRUD completo con NestJS, Prisma y PostgreSQL, con los recursos `usuarios` y `products` relacionados entre sí.

---

## Requisitos previos

- Node.js v18+
- PostgreSQL instalado y corriendo
- NestJS CLI instalado

```bash
npm install -g @nestjs/cli
```

---

## 1. Crear el proyecto NestJS

```bash
nest new nombre-proyecto
cd nombre-proyecto
```

---

## 2. Generar los recursos

```bash
nest g resource usuarios --no-spec
nest g resource products --no-spec
```

Seleccionar **REST API** y **Yes** para generar los puntos de entrada CRUD.

---

## 3. Instalar Prisma

```bash
npm install prisma@5 @prisma/client@5
npx prisma init
```

Esto genera:
```
prisma/
  schema.prisma
.env
```

---

## 4. Configurar la base de datos

En `.env`:

```env
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/nombre_db"
```

---

## 5. Definir las interfaces

```typescript
// src/interfaces/user.interface.ts
import { Product } from "./product.interface";

export interface User {
  id: number;
  name: string;
  age: number;
  email: string;
  products?: Product[];
}
```

```typescript
// src/interfaces/product.interface.ts
import { User } from "./user.interface";

export interface Product {
  id: number;
  name: string;
  price: number;
  descripcion: string;
  compradorId: number;
  Comprador: User;
}
```

---

## 6. Configurar el schema de Prisma

En `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Product {
  id          Int    @id @default(autoincrement())
  name        String
  price       Float
  descripcion String
  compradorId Int
  Comprador   User   @relation(fields: [compradorId], references: [id])
}

model User {
  id       Int       @id @default(autoincrement())
  name     String
  age      Int
  email    String    @unique
  products Product[]
}
```

---

## 7. Ejecutar la migración

```bash
npx prisma migrate dev --name init
```

Esto crea las tablas en PostgreSQL y genera el Prisma Client.

---

## 8. Crear el PrismaModule

```bash
nest g module prisma/prisma --no-spec
nest g service prisma/prisma --no-spec
```

```typescript
// src/prisma/prisma.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
}
```

```typescript
// src/prisma/prisma.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

---

## 9. Registrar PrismaModule en AppModule

```typescript
// src/app.module.ts
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [ProductsModule, UsuariosModule, PrismaModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

---

## 10. Configurar los DTOs

```typescript
// src/usuarios/dto/create-usuario.dto.ts
export class CreateUsuarioDto {
  name: string;
  age: number;
  email: string;
}
```

```typescript
// src/usuarios/dto/update-usuario.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateUsuarioDto } from './create-usuario.dto';

export class UpdateUsuarioDto extends PartialType(CreateUsuarioDto) {}
```

```typescript
// src/products/dto/create-product.dto.ts
export class CreateProductDto {
  name: string;
  price: number;
  descripcion: string;
  compradorId: number;
}
```

```typescript
// src/products/dto/update-product.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto extends PartialType(CreateProductDto) {}
```

---

## 11. Implementar los servicios

```typescript
// src/usuarios/usuarios.service.ts
import { Injectable } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateUsuarioDto) {
    return this.prisma.user.create({ data: dto });
  }

  findAll() {
    return this.prisma.user.findMany();
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  update(id: number, dto: UpdateUsuarioDto) {
    return this.prisma.user.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.user.delete({ where: { id } });
  }
}
```

```typescript
// src/products/products.service.ts
import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        name: dto.name,
        price: dto.price,
        descripcion: dto.descripcion,
        Comprador: {
          connect: { id: dto.compradorId },
        },
      },
    });
  }

  findAll() {
    return this.prisma.product.findMany({ include: { Comprador: true } });
  }

  findOne(id: number) {
    return this.prisma.product.findUnique({
      where: { id },
      include: { Comprador: true },
    });
  }

  update(id: number, dto: UpdateProductDto) {
    return this.prisma.product.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.product.delete({ where: { id } });
  }
}
```

---

## 12. Levantar el servidor

```bash
npm run start:dev
```

---

## 13. Probar los endpoints

### Usuarios

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/usuarios` | Crear usuario |
| GET | `/usuarios` | Listar usuarios |
| GET | `/usuarios/:id` | Obtener usuario |
| PATCH | `/usuarios/:id` | Actualizar usuario |
| DELETE | `/usuarios/:id` | Eliminar usuario |

**Body para crear usuario:**
```json
{
  "name": "Kevin",
  "age": 22,
  "email": "kevin@gmail.com"
}
```

### Products

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/products` | Crear producto |
| GET | `/products` | Listar productos |
| GET | `/products/:id` | Obtener producto |
| PATCH | `/products/:id` | Actualizar producto |
| DELETE | `/products/:id` | Eliminar producto |

**Body para crear producto:**
```json
{
  "name": "Laptop",
  "price": 999.99,
  "descripcion": "Laptop gamer",
  "compradorId": 1
}
```

---

## 14. Ver datos en Prisma Studio

```bash
npx prisma studio
```

Abre `http://localhost:5555` para visualizar las tablas.
