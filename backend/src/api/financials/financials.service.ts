import { Injectable } from '@nestjs/common';
import { FinancialsRepository } from './financials.repository';

@Injectable()
export class FinancialsService {
    constructor(private readonly financialsRepository: FinancialsRepository) { }
    // İş mantığı buraya gelecek
}