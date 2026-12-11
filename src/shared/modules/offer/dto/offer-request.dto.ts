import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsBoolean, IsDateString, IsInt, IsNumber, IsString, IsIn, IsOptional, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { City, Good, HousingType } from '../../../../types/offer.type.js';
import { GOODS, HOUSING_TYPES, CITY_COORDINATES } from '../../../../const.js';

export class GeoLocation {
  @IsNumber() @Min(-90) @Max(90)
    latitude!: number;

  @IsNumber() @Min(-180) @Max(180)
    longitude!: number;
}

export class CreateOfferRequestDto {
  @IsString() @MinLength(10) @MaxLength(100)
    title!: string;

  @IsString() @MinLength(20) @MaxLength(1024)
    description!: string;

  @IsDateString()
    publishDate!: Date;

  @IsIn(Object.keys(CITY_COORDINATES))
    city!: City;

  @IsString()
    previewImage!: string;

  @IsArray() @ArrayMinSize(6) @ArrayMaxSize(6) @IsString({ each: true })
    images!: string[];

  @IsBoolean()
    isPremium!: boolean;

  @IsIn(HOUSING_TYPES)
    type!: HousingType;

  @IsInt() @Min(1) @Max(8)
    rooms!: number;

  @IsInt() @Min(1) @Max(10)
    guests!: number;

  @IsInt() @Min(100) @Max(100000)
    price!: number;

  @IsArray() @ArrayMinSize(1) @ArrayUnique() @IsIn(GOODS, { each: true })
    goods!: Good[];

  @ValidateNested() @Type(() => GeoLocation)
    location!: GeoLocation;
}

export class UpdateOfferRequestDto {
  @IsOptional()
  @IsString() @MinLength(10) @MaxLength(100) title?: string;

  @IsOptional()
  @IsString() @MinLength(20) @MaxLength(1024) description?: string;

  @IsOptional()
  @IsDateString() publishDate?: Date;

  @IsOptional()
  @IsIn(Object.keys(CITY_COORDINATES)) city?: City;

  @IsOptional()
  @IsString() previewImage?: string;

  @IsOptional()
  @IsArray() @ArrayMinSize(6) @ArrayMaxSize(6) @IsString({ each: true }) images?: string[];

  @IsOptional()
  @IsBoolean() isPremium?: boolean;

  @IsOptional()
  @IsIn(HOUSING_TYPES) type?: HousingType;

  @IsOptional()
  @IsInt() @Min(1) @Max(8) rooms?: number;

  @IsOptional()
  @IsInt() @Min(1) @Max(10) guests?: number;

  @IsOptional()
  @IsInt() @Min(100) @Max(100000) price?: number;

  @IsOptional()
  @IsArray() @ArrayMinSize(1) @ArrayUnique() @IsIn(GOODS, { each: true }) goods?: Good[];

  @IsOptional()
  @ValidateNested() @Type(() => GeoLocation) location?: GeoLocation;
}
