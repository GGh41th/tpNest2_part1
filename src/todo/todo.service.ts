import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';

@Injectable()
export class TodoService {
  constructor(
    @InjectRepository(Todo)
    private todoRepository: Repository<Todo>,
  ) {}

  async create(createTodoDto: CreateTodoDto, userId: number): Promise<Todo> {
    const todo = this.todoRepository.create({
      ...createTodoDto,
      userId,
    });
    return await this.todoRepository.save(todo);
  }

  async findAll(userId: number): Promise<Todo[]> {
    return await this.todoRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, userId: number): Promise<Todo> {
    const todo = await this.todoRepository.findOne({
      where: { id, userId },
    });

    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    return todo;
  }

  async update(id: number, updateTodoDto: UpdateTodoDto, userId: number): Promise<Todo> {
    const todo = await this.findOne(id, userId);
    
    Object.assign(todo, updateTodoDto);
    
    return await this.todoRepository.save(todo);
  }

  async remove(id: number, userId: number): Promise<void> {
    const todo = await this.findOne(id, userId);
    await this.todoRepository.remove(todo);
  }

  // Seed method for adding mock data
  async seedMockData(): Promise<void> {
    const mockTodos = [
      { title: 'Buy groceries', description: 'Milk, eggs, bread', completed: false, userId: 1 },
      { title: 'Finish NestJS project', description: 'Complete TP2 exercises', completed: false, userId: 1 },
      { title: 'Read documentation', description: 'TypeORM and JWT', completed: true, userId: 1 },
      { title: 'Exercise', description: 'Go to gym', completed: false, userId: 2 },
      { title: 'Call dentist', description: 'Schedule appointment', completed: false, userId: 2 },
      { title: 'Write tests', description: 'Unit and e2e tests', completed: false, userId: 3 },
    ];

    for (const todoData of mockTodos) {
      const exists = await this.todoRepository.findOne({
        where: { title: todoData.title, userId: todoData.userId },
      });

      if (!exists) {
        const todo = this.todoRepository.create(todoData);
        await this.todoRepository.save(todo);
      }
    }
  }
}
