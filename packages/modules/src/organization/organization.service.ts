// import { Injectable } from '@nestjs/common';
// import { OrganizationRepo } from './organization.repo';
// import { CreateOrganizationDto, OrganizationDto, UpdateOrganizationDto } from '@starter/types';
// import { toOrganizationDto } from './mappers';

// @Injectable()
// export class OrganizationService {
//     constructor(private readonly repo: OrganizationRepo) { }

//     async create(input: CreateOrganizationDto) {
//         return this.repo.create(input);
//     }

//     async update(input: UpdateOrganizationDto): Promise<OrganizationDto> {
//         const row = await this.repo.update(input);
//         return toOrganizationDto(row);
//     }

//     async get() {
//         const row = await this.repo.get();
//         return toOrganizationDto(row);
//     }
// }