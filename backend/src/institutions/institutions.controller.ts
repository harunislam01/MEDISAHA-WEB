import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from "@nestjs/common";
import { InstitutionsService } from "./institutions.service";
import { CreateInstitutionDto, UpdateInstitutionDto } from "./dto/institutions.dto";
import { AuthGuard } from "src/common/guards/auth.guard";
import { RolesGuard } from "src/common/guards/roles.guard";
import { Roles } from "src/common/decorators/roles.decorator";

@Controller('institutions')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN') // Sadece ADMIN rolüne sahip olanlar bu kapıdan geçebilir (403 Barikatı)
export class InstitutionsController {
    constructor(private readonly institutionsService: InstitutionsService) { }

    @Post()
    create(@Body() createInstitutionDto: CreateInstitutionDto) {
        return this.institutionsService.create(createInstitutionDto);
    }

    @Get()
    findAll() {
        return this.institutionsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.institutionsService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateInstitutionDto: UpdateInstitutionDto) {
        return this.institutionsService.update(id, updateInstitutionDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.institutionsService.remove(id);
    }
}