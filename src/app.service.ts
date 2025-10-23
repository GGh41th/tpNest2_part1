import { Injectable } from '@nestjs/common';
import { TodoService } from './todo/todo.service';

@Injectable()
export class AppService {
  constructor(private readonly todoService: TodoService) {}

  getHello(): string {
    return 'Hello World!';
  }

  async seedDatabase(): Promise<void> {
    await this.todoService.seedMockData();
  }
}
