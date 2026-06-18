import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateChildDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsInt()
  @Min(1)
  @Max(5)
  grade: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  avatar?: string;
}
