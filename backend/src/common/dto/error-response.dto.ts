import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ example: 409 })
  statusCode: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Não há exemplares disponíveis de "O Hobbit"',
    description: 'Mensagem do erro; nos erros de validação (400) é uma lista',
  })
  message: string | string[];

  @ApiProperty({ example: 'Conflict' })
  error: string;
}
