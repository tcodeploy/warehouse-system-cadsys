import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // При старте приложения создаём тестовых пользователей, если их нет
  async onModuleInit() {
    await this.seedUsers();
  }

  private async seedUsers() {
    const usersToSeed = [
      {
        email: 'admin@warehouse.ru',
        password: 'admin123',
        fullName: 'Администратор Системы',
        role: UserRole.ADMIN,
      },
      {
        email: 'store@warehouse.ru',
        password: 'store123',
        fullName: 'Иванов Иван (Кладовщик)',
        role: UserRole.STOREKEEPER,
      },
      {
        email: 'purchase@warehouse.ru',
        password: 'purchase123',
        fullName: 'Петрова Мария (Закупщик)',
        role: UserRole.PURCHASER,
      },
    ];

    for (const userData of usersToSeed) {
      const existing = await this.usersRepository.findOne({ where: { email: userData.email } });
      if (!existing) {
        const passwordHash = await bcrypt.hash(userData.password, 10);
        const newUser = this.usersRepository.create({
          ...userData,
          passwordHash,
        });
        await this.usersRepository.save(newUser);
        console.log(`✅ Создан пользователь: ${userData.email} (${userData.role})`);
      }
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({ where: { email } });
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) return null;

    return user;
  }
}