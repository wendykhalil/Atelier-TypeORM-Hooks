import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { ObjectId } from 'mongodb';
import { User } from './schemas/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private repo: MongoRepository<User>,
  ) {}

  async create(dto: CreateUserDto) {
    const exists = await this.repo.findOne({ where: { email: dto.email } });
    if (exists) throw new BadRequestException('Email already in use');

    const user = this.repo.create({
      email: dto.email,
      password: dto.password,
      active: false,
    });

    return this.repo.save(user);
  }

  findAll() {
    return this.repo.find();
  }

  async findOneById(id: string) {
    const user = await this.repo.findOne({
      where: { _id: new ObjectId(id) } as any,
    });

    if (!user) throw new NotFoundException();
    return user;
  }

  async findOneByEmail(email: string) {
    const user = await this.repo.findOne({ where: { email } });
    if (!user) throw new NotFoundException();
    return user;
  }

  findActive() {
    return this.repo.find({ where: { active: true } });
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.findOneById(id);

    if (dto.password) {
      const salt = await bcrypt.genSalt(10);
      dto.password = await bcrypt.hash(dto.password, salt);
    }

    Object.assign(user, dto);
    return this.repo.save(user);
  }

  async remove(id: string) {
    const result = await this.repo.delete(new ObjectId(id) as any);

    if (result.affected === 0) throw new NotFoundException();
  }

  async activate(email: string, password: string) {
    const user = await this.findOneByEmail(email);

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new BadRequestException('Incorrect password');

    user.active = true;
    return this.repo.save(user);
  }
}
