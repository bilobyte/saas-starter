import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
    private readonly logger = new Logger(SupabaseService.name);
    client: SupabaseClient;

    constructor(private configService: ConfigService) {
        const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
        const supabaseKey = this.configService.get<string>('SUPABASE_SECRET_KEY');

        if (!supabaseUrl || !supabaseKey) {
            this.logger.error('Supabase URL or Secret Key is missing from environment variables');
            throw new Error('Supabase configuration missing');
        }

        this.client = createClient(supabaseUrl, supabaseKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
                detectSessionInUrl: false,

            },
        });


        this.#testConnection()
    }


    async #testConnection() {
        this.client.schema("public").from("user_profile").select("user_id").limit(1).then((res) => {
            if (res.error) {
                console.error("Supabase connection failed", res.error.message)
                return
            }
            this.logger.log("Supabase connection successful")
        })
    }
}