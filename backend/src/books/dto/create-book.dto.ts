import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateBookDto {
  @ApiProperty({ example: 'O Hobbit', maxLength: 200 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({ example: 'J. R. R. Tolkien', maxLength: 150 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  author: string;

  @ApiProperty({ example: 'Fantasia', maxLength: 80 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  category: string;

  @ApiProperty({ example: 1937, description: 'Ano de publicação' })
  @IsInt()
  @Min(1)
  @Max(9999)
  year: number;

  @ApiProperty({ example: 5, minimum: 1, description: 'Quantidade de exemplares' })
  @IsInt()
  @Min(1)
  @Max(10000)
  total: number;
}
