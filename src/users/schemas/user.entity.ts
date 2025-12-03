import {
  Entity,
  Column,
  ObjectIdColumn,
  BeforeInsert,
  AfterInsert,
} from 'typeorm';
import { Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ObjectId } from 'mongodb';

@Entity('users')
export class User {
  private static logger = new Logger('UserEntity');

  @ObjectIdColumn()
  _id: ObjectId;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  active: boolean;

  @BeforeInsert()
  async beforeInsert() {
    User.logger.log(`BeforeInsert: inserting user ${this.email}`);

    if (this.password) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  @AfterInsert()
  afterInsert() {
    User.logger.log(`AfterInsert: user inserted ${this.email}`);
  }
}
