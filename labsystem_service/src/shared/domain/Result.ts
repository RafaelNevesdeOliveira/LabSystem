import { AppError } from '../errors/AppError';

export class Result<T> {
  private constructor(
    private readonly value: T | null,
    private readonly error: AppError | null,
  ) {}

  static ok<TValue>(value: TValue): Result<TValue> {
    return new Result(value, null);
  }

  static fail<TValue>(error: AppError): Result<TValue> {
    return new Result<TValue>(null, error);
  }

  get isSuccess(): boolean {
    return this.error === null;
  }

  getValue(): T {
    if (this.error) throw this.error;
    return this.value as T;
  }

  getError(): AppError | null {
    return this.error;
  }
}
