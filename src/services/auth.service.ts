import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { RegisterInput, LoginInput } from '../schemas/user.schema';

const userRepository = AppDataSource.getRepository(User);

export const authService = {
  async register(data: RegisterInput): Promise<Omit<User, 'password'>> {
    const existingUser = await userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = userRepository.create({
      ...data,
      password: hashedPassword,
    });

    await userRepository.save(user);

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  async login(data: LoginInput): Promise<User> {
    const user = await userRepository.findOne({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    return user;
  },
};
