// import { Injectable } from '@nestjs/common';
// import { SupabaseService } from '@/common/db/supabase/supabase.service';
// import { TypedSupabaseClient } from '@/common/db/supabase/supabase.types';
// import { OrganizationRow, OrganizationInsert, OrganizationUpdate } from '@starter/types';
// import { RepositoryError } from '@/common/exceptions/repository.error';

// @Injectable()
// export class OrganizationRepo {
//     private readonly client: TypedSupabaseClient;

//     constructor(private readonly supabase: SupabaseService) {
//         this.client = this.supabase.client;
//     }

//     async create(input: OrganizationInsert): Promise<OrganizationRow> {
//         const { data, error } = await this.client
//             .schema('org')
//             .from('organization')
//             .insert(input)
//             .select()
//             .single();
//         if (error) throw error;
//         return data;
//     }

//     async update(input: OrganizationUpdate): Promise<OrganizationRow> {
//         const { data, error } = await this.client
//             .schema('org')
//             .from('organization')
//             .update(input)
//             .eq('id', 1)
//             .select()
//             .single();
//         if (error) throw error;
//         return data
//     }

//     /** This cascades the deletion of the whole system */
//     async delete(): Promise<void> {
//         const { error } = await this.client
//             .schema('org')
//             .from('organization')
//             .delete()
//             .eq('id', 1);
//         if (error) throw error;
//     }

//     async get(): Promise<OrganizationRow> {
//         const { data, error } = await this.client
//             .schema('org')
//             .from('organization')
//             .select('*')
//             .eq('id', 1)
//             .single();
//         if (error) throw new RepositoryError(error);
//         return data
//     }
// }