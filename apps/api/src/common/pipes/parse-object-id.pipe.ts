import {
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

import { isObjectIdOrHexString } from 'mongoose';

@Injectable()
export class ParseObjectIdPipe
  implements PipeTransform<unknown, string>
{
  transform(value: unknown): string {
    if (
      typeof value !== 'string' ||
      !isObjectIdOrHexString(value)
    ) {
      throw new BadRequestException(
        'Invalid MongoDB ObjectId',
      );
    }

    return value;
  }
}