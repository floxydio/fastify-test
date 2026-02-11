import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { UpdateUserInput } from '../schemas/user.schema';

const userRepository = AppDataSource.getRepository(User);

export const userService = {
  async findById(id: number): Promise<Omit<User, 'password'> | null> {
    const user = await userRepository.findOne({ where: { id } });
    if (!user) return null;

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  async update(
    id: number,
    data: UpdateUserInput
  ): Promise<Omit<User, 'password'>> {
    const user = await userRepository.findOne({ where: { id } });

    if (!user) {
      throw new Error('User not found');
    }

    if (data.email && data.email !== user.email) {
      const existingUser = await userRepository.findOne({
        where: { email: data.email },
      });
      if (existingUser) {
        throw new Error('Email already in use');
      }
    }

    Object.assign(user, data);
    await userRepository.save(user);

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  async uploadPhoto(
    id: number,
    file: { filename: string; file: NodeJS.ReadableStream }
  ): Promise<Omit<User, 'password'>> {
    const user = await userRepository.findOne({ where: { id } });

    if (!user) {
      throw new Error('User not found');
    }

    // Delete old photo if exists
    if (user.photo) {
      const oldPhotoPath = path.join(process.cwd(), user.photo);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Generate unique filename
    const ext = path.extname(file.filename);
    const filename = `${id}-${Date.now()}${ext}`;
    const uploadPath = path.join(process.cwd(), 'uploads', filename);

    // Save file
    const writeStream = fs.createWriteStream(uploadPath);
    await pipeline(file.file, writeStream);

    // Update user photo path
    user.photo = `uploads/${filename}`;
    await userRepository.save(user);

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },
};
