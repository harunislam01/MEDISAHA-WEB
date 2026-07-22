import { Controller } from '@nestjs/common';
import { FinancialsService } from './financials.service';

@Controller('financials')
export class FinancialsController {
    constructor(private readonly financialsService: FinancialsService) { }
}