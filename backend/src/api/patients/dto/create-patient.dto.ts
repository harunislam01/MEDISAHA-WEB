import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';

export class CreatePatientDto {

    @IsString()
    @IsNotEmpty({ message: 'T.C. Kimlik No zorunludur!' })
    @Length(11, 11, { message: 'T.C. Kimlik No 11 haneli olmalıdır!' })
    identityNo!: string;


    @IsString()
    @IsNotEmpty({ message: 'Hasta adı zorunludur!' })
    @IsNotEmpty({ message: 'Hasta ismi boş bırakılamaz!' })
    name!: string;



    @IsString()
    @IsNotEmpty({ message: 'Telefon numarası zorunludur' })
    @Length(11, 15, { message: 'Telefon numarası en fazla 15 karakter olabilir!' })
    phone!: string;

    @IsString()
    @IsNotEmpty({ message: 'Adres zorunludur' })
    @Length(10, 255, { message: 'Adres bilgisi çok uzun.' })
    address!: string;

    @IsString()
    @IsOptional()
    @Length(0, 255, { message: 'Açıklama bilgisi çok uzun.' })
    description?: string;
}
