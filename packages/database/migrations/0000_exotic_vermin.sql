CREATE SCHEMA "catalog";
--> statement-breakpoint
CREATE SCHEMA "org";
--> statement-breakpoint
CREATE SCHEMA "access";
--> statement-breakpoint
CREATE SCHEMA "ordering";
--> statement-breakpoint
CREATE TABLE "catalog"."categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_definition_id" uuid NOT NULL,
	"location_id" uuid NOT NULL,
	"visibility" text DEFAULT 'visible' NOT NULL,
	"position" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "catalog"."categories" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "catalog"."category_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"managed_by" text NOT NULL,
	"owner_location_id" uuid,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "category_definitions_managed_by_owner_location_id_check" CHECK (
                (managed_by = 'organization' AND owner_location_id IS NULL)
                  OR
                (managed_by = 'location' AND owner_location_id IS NOT NULL)
            )
);
--> statement-breakpoint
ALTER TABLE "catalog"."category_definitions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "catalog"."product_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identity" text DEFAULT upper('PRD-' || substring(replace(gen_random_uuid()::text, '-', '') from 1 for 12)) NOT NULL,
	"managed_by" text NOT NULL,
	"owner_location_id" uuid,
	"category_definition_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"image_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "product_definitions_managed_by_owner_location_id_check" CHECK (
                (managed_by = 'organization' AND owner_location_id IS NULL)
                  OR
                (managed_by = 'location' AND owner_location_id IS NOT NULL)
            )
);
--> statement-breakpoint
CREATE TABLE "catalog"."variant_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_definition_id" uuid NOT NULL,
	"title" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"price_id" uuid NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "variant_definitions_default_must_be_active_check" CHECK ((NOT "catalog"."variant_definitions"."is_default") OR "catalog"."variant_definitions"."is_active")
);
--> statement-breakpoint
CREATE TABLE "catalog"."products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_definition_id" uuid NOT NULL,
	"location_id" uuid NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"published_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "catalog"."variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"variant_definition_id" uuid NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sku" text,
	"price_override_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "variants_default_must_be_active_check" CHECK ((NOT "catalog"."variants"."is_default") OR "catalog"."variants"."is_active")
);
--> statement-breakpoint
CREATE TABLE "catalog"."product_definition_modifier_links" (
	"modifier_definition_id" uuid NOT NULL,
	"product_definition_id" uuid NOT NULL,
	"position" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "product_definition_modifier_links_modifier_definition_id_product_definition_id_pk" PRIMARY KEY("modifier_definition_id","product_definition_id")
);
--> statement-breakpoint
CREATE TABLE "catalog"."product_definition_tag_links" (
	"product_definition_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	"position" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "product_definition_tag_links_product_definition_id_tag_id_pk" PRIMARY KEY("product_definition_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "catalog"."modifier_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"managed_by" text DEFAULT 'organization' NOT NULL,
	"owner_location_id" uuid,
	"name" text NOT NULL,
	"min_select" integer DEFAULT 0 NOT NULL,
	"max_select" integer,
	"is_required" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "modifier_definitions_managed_by_owner_location_id_check" CHECK (
                (managed_by = 'organization' AND owner_location_id IS NULL)
                  OR
                (managed_by = 'location' AND owner_location_id IS NOT NULL)
            ),
	CONSTRAINT "modifier_definitions_max_select_check" CHECK ("catalog"."modifier_definitions"."max_select" IS NULL OR "catalog"."modifier_definitions"."max_select" >= "catalog"."modifier_definitions"."min_select")
);
--> statement-breakpoint
ALTER TABLE "catalog"."modifier_definitions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "catalog"."modifier_option_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"modifier_definition_id" uuid NOT NULL,
	"name" text NOT NULL,
	"price_adjustment" integer DEFAULT 0 NOT NULL,
	"position" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "catalog"."modifier_option_definitions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "catalog"."modifier_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"modifier_id" uuid NOT NULL,
	"modifier_option_definition_id" uuid NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"position" text NOT NULL,
	"price_adjustment_override" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "catalog"."modifier_options" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "catalog"."modifiers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"modifier_definition_id" uuid NOT NULL,
	"location_id" uuid NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "catalog"."modifiers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "catalog"."tag" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"key" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "tag_name_key_unique" UNIQUE("name","key")
);
--> statement-breakpoint
CREATE TABLE "catalog"."bundle_component_product_link" (
	"bundle_component_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"price_adjustment" integer DEFAULT 0 NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "bundle_component_product_link_bundle_component_id_product_id_pk" PRIMARY KEY("bundle_component_id","product_id")
);
--> statement-breakpoint
CREATE TABLE "catalog"."bundle_component" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bundle_id" uuid NOT NULL,
	"name" text NOT NULL,
	"min_quantity" integer DEFAULT 1 NOT NULL,
	"max_quantity" integer DEFAULT 1 NOT NULL,
	"position" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "bundle_component_bundle_name_unique" UNIQUE("bundle_id","name")
);
--> statement-breakpoint
CREATE TABLE "catalog"."bundle" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"location_id" uuid,
	"name" text NOT NULL,
	"description" text,
	"image_url" text,
	"price_mode" text DEFAULT 'COMPUTED' NOT NULL,
	"price_amount" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "catalog"."bundle" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "catalog"."price_adjustments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"managed_by" text NOT NULL,
	"location_id" uuid,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone,
	"kind" text NOT NULL,
	"amount" integer DEFAULT 0 NOT NULL,
	"percent_bps" integer,
	"priority" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "price_adjustments_managed_by_location_id_check" CHECK (
          (managed_by = 'organization' AND location_id IS NULL)
          OR
          (managed_by = 'location' AND location_id IS NOT NULL)
        ),
	CONSTRAINT "price_adjustments_window_check" CHECK (ends_at IS NULL OR ends_at > starts_at),
	CONSTRAINT "price_adjustments_kind_payload_check" CHECK (
          (
            kind = 'percent_off'
            AND percent_bps IS NOT NULL
            AND amount IS NULL
          )
          OR
          (
            kind IN ('amount_off', 'set_price')
            AND amount IS NOT NULL
            AND percent_bps IS NULL
          )
        ),
	CONSTRAINT "price_adjustments_percent_range_check" CHECK (percent_bps IS NULL OR (percent_bps > 0 AND percent_bps <= 10000))
);
--> statement-breakpoint
CREATE TABLE "catalog"."prices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"amount" integer DEFAULT 0 NOT NULL,
	"managed_by" text NOT NULL,
	"location_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "adjustments_managed_by_location_requires_location_id" CHECK (
                  (managed_by = 'organization')
                  OR
                  (managed_by = 'location' AND location_id IS NOT NULL)
                )
);
--> statement-breakpoint
CREATE TABLE "catalog"."product_price_adjustment_links" (
	"product_id" uuid NOT NULL,
	"price_adjustment_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "product_price_adjustment_links_product_id_price_adjustment_id_pk" PRIMARY KEY("product_id","price_adjustment_id")
);
--> statement-breakpoint
CREATE TABLE "catalog"."product_variant_price_adjustment_links" (
	"product_variant_id" uuid NOT NULL,
	"price_adjustment_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "product_variant_price_adjustment_links_product_variant_id_price_adjustment_id_pk" PRIMARY KEY("product_variant_id","price_adjustment_id")
);
--> statement-breakpoint
CREATE TABLE "org"."organization" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "ensure_single_tenant" CHECK (id = 1)
);
--> statement-breakpoint
CREATE TABLE "org"."location" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"address_line1" text NOT NULL,
	"address_line2" text,
	"city" text NOT NULL,
	"postal_code" text NOT NULL,
	"country_code" text NOT NULL,
	"country" text NOT NULL,
	"currency_code" text DEFAULT 'EUR' NOT NULL,
	"timezone" text DEFAULT 'Europe/Berlin' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "system_state" (
	"id" boolean PRIMARY KEY DEFAULT true NOT NULL,
	"initialized_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "user_profile" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text,
	"display_name" text,
	"phone" text,
	"avatar_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "access"."admin_location_membership" (
	"location_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admin_location_membership_location_id_user_id_pk" PRIMARY KEY("location_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "ordering"."checkout_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"location_id" uuid NOT NULL,
	"currency_code" text DEFAULT 'EUR' NOT NULL,
	"tax_rate_bps" integer DEFAULT 700 NOT NULL,
	"service_fee" integer DEFAULT 0 NOT NULL,
	"delivery_base_fee" integer DEFAULT 0 NOT NULL,
	"delivery_free_threshold" integer DEFAULT 0 NOT NULL,
	"min_order_amount" integer DEFAULT 0 NOT NULL,
	"is_delivery_enabled" boolean DEFAULT true NOT NULL,
	"is_pickup_enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "checkout_settings_non_negative_amounts" CHECK ("ordering"."checkout_settings"."service_fee" >= 0 AND "ordering"."checkout_settings"."delivery_base_fee" >= 0 AND "ordering"."checkout_settings"."delivery_free_threshold" >= 0 AND "ordering"."checkout_settings"."min_order_amount" >= 0),
	CONSTRAINT "checkout_settings_tax_rate_bps_range" CHECK ("ordering"."checkout_settings"."tax_rate_bps" >= 0 AND "ordering"."checkout_settings"."tax_rate_bps" <= 10000)
);
--> statement-breakpoint
CREATE TABLE "ordering"."customer_order" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"location_id" uuid NOT NULL,
	"customer_id" uuid,
	"status" text DEFAULT 'pending' NOT NULL,
	"order_type" text NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"delivery_street" text,
	"delivery_city" text,
	"delivery_postal_code" text,
	"delivery_country_code" text,
	"delivery_instructions" text,
	"subtotal" integer DEFAULT 0 NOT NULL,
	"delivery_fee" integer DEFAULT 0 NOT NULL,
	"discount_amount" integer DEFAULT 0 NOT NULL,
	"tax_amount" integer DEFAULT 0 NOT NULL,
	"total" integer DEFAULT 0 NOT NULL,
	"payment_status" text DEFAULT 'pending' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "customer_order_non_negative_amounts" CHECK ("ordering"."customer_order"."subtotal" >= 0 AND "ordering"."customer_order"."delivery_fee" >= 0 AND "ordering"."customer_order"."discount_amount" >= 0 AND "ordering"."customer_order"."tax_amount" >= 0 AND "ordering"."customer_order"."total" >= 0)
);
--> statement-breakpoint
CREATE TABLE "ordering"."fulfillment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"order_type" text NOT NULL,
	"current_status" text DEFAULT 'pending' NOT NULL,
	"estimated_ready_at" timestamp,
	"estimated_delivery_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "ordering"."order_item_modifier" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_item_id" uuid NOT NULL,
	"modifier_group_id" uuid,
	"modifier_group_name" text NOT NULL,
	"modifier_option_id" uuid,
	"modifier_option_name" text NOT NULL,
	"price_delta" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "ordering"."order_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"product_id" uuid,
	"product_variant_id" uuid,
	"product_title" text NOT NULL,
	"variant_title" text,
	"quantity" integer DEFAULT 1 NOT NULL,
	"unit_price" integer DEFAULT 0 NOT NULL,
	"total_price" integer DEFAULT 0 NOT NULL,
	"special_instructions" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "order_item_positive_quantity" CHECK ("ordering"."order_item"."quantity" > 0),
	CONSTRAINT "order_item_non_negative_amounts" CHECK ("ordering"."order_item"."unit_price" >= 0 AND "ordering"."order_item"."total_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "ordering"."order_status_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"changed_by_user_id" uuid,
	"reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "order_status_history_change_check" CHECK ("ordering"."order_status_history"."from_status" IS NULL OR "ordering"."order_status_history"."from_status" <> "ordering"."order_status_history"."to_status")
);
--> statement-breakpoint
CREATE TABLE "ordering"."payment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"method" text DEFAULT 'cash' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"amount" integer DEFAULT 0 NOT NULL,
	"currency_code" text DEFAULT 'EUR' NOT NULL,
	"received_by_user_id" uuid,
	"received_at" timestamp,
	"failure_reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "payment_non_negative_amount" CHECK ("ordering"."payment"."amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "child" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"parent_id" uuid
);
--> statement-breakpoint
CREATE TABLE "parent" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text
);
--> statement-breakpoint
ALTER TABLE "catalog"."categories" ADD CONSTRAINT "categories_category_definition_id_category_definitions_id_fk" FOREIGN KEY ("category_definition_id") REFERENCES "catalog"."category_definitions"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."categories" ADD CONSTRAINT "categories_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."category_definitions" ADD CONSTRAINT "category_definitions_owner_location_id_location_id_fk" FOREIGN KEY ("owner_location_id") REFERENCES "org"."location"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_definitions" ADD CONSTRAINT "product_definitions_owner_location_id_location_id_fk" FOREIGN KEY ("owner_location_id") REFERENCES "org"."location"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_definitions" ADD CONSTRAINT "product_definitions_category_definition_id_category_definitions_id_fk" FOREIGN KEY ("category_definition_id") REFERENCES "catalog"."category_definitions"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."variant_definitions" ADD CONSTRAINT "variant_definitions_product_definition_id_product_definitions_id_fk" FOREIGN KEY ("product_definition_id") REFERENCES "catalog"."product_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."variant_definitions" ADD CONSTRAINT "variant_definitions_price_id_prices_id_fk" FOREIGN KEY ("price_id") REFERENCES "catalog"."prices"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."products" ADD CONSTRAINT "products_product_definition_id_product_definitions_id_fk" FOREIGN KEY ("product_definition_id") REFERENCES "catalog"."product_definitions"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."products" ADD CONSTRAINT "products_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."variants" ADD CONSTRAINT "variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "catalog"."products"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."variants" ADD CONSTRAINT "variants_variant_definition_id_variant_definitions_id_fk" FOREIGN KEY ("variant_definition_id") REFERENCES "catalog"."variant_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."variants" ADD CONSTRAINT "variants_price_override_id_prices_id_fk" FOREIGN KEY ("price_override_id") REFERENCES "catalog"."prices"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_definition_modifier_links" ADD CONSTRAINT "product_definition_modifier_links_modifier_definition_id_modifier_definitions_id_fk" FOREIGN KEY ("modifier_definition_id") REFERENCES "catalog"."modifier_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_definition_modifier_links" ADD CONSTRAINT "product_definition_modifier_links_product_definition_id_product_definitions_id_fk" FOREIGN KEY ("product_definition_id") REFERENCES "catalog"."product_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_definition_tag_links" ADD CONSTRAINT "product_definition_tag_links_product_definition_id_product_definitions_id_fk" FOREIGN KEY ("product_definition_id") REFERENCES "catalog"."product_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_definition_tag_links" ADD CONSTRAINT "product_definition_tag_links_tag_id_tag_id_fk" FOREIGN KEY ("tag_id") REFERENCES "catalog"."tag"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."modifier_definitions" ADD CONSTRAINT "modifier_definitions_owner_location_id_location_id_fk" FOREIGN KEY ("owner_location_id") REFERENCES "org"."location"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."modifier_option_definitions" ADD CONSTRAINT "modifier_option_definitions_modifier_definition_id_modifier_definitions_id_fk" FOREIGN KEY ("modifier_definition_id") REFERENCES "catalog"."modifier_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."modifier_options" ADD CONSTRAINT "modifier_options_modifier_id_modifiers_id_fk" FOREIGN KEY ("modifier_id") REFERENCES "catalog"."modifiers"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."modifier_options" ADD CONSTRAINT "modifier_options_modifier_option_definition_id_modifier_option_definitions_id_fk" FOREIGN KEY ("modifier_option_definition_id") REFERENCES "catalog"."modifier_option_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."modifiers" ADD CONSTRAINT "modifiers_modifier_definition_id_modifier_definitions_id_fk" FOREIGN KEY ("modifier_definition_id") REFERENCES "catalog"."modifier_definitions"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."modifiers" ADD CONSTRAINT "modifiers_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."bundle_component_product_link" ADD CONSTRAINT "bundle_component_product_link_bundle_component_id_bundle_component_id_fk" FOREIGN KEY ("bundle_component_id") REFERENCES "catalog"."bundle_component"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."bundle_component_product_link" ADD CONSTRAINT "bundle_component_product_link_product_id_product_definitions_id_fk" FOREIGN KEY ("product_id") REFERENCES "catalog"."product_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."bundle_component" ADD CONSTRAINT "bundle_component_bundle_id_bundle_id_fk" FOREIGN KEY ("bundle_id") REFERENCES "catalog"."bundle"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."bundle" ADD CONSTRAINT "bundle_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."price_adjustments" ADD CONSTRAINT "price_adjustments_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."prices" ADD CONSTRAINT "prices_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_price_adjustment_links" ADD CONSTRAINT "product_price_adjustment_links_product_id_product_definitions_id_fk" FOREIGN KEY ("product_id") REFERENCES "catalog"."product_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_price_adjustment_links" ADD CONSTRAINT "product_price_adjustment_links_price_adjustment_id_price_adjustments_id_fk" FOREIGN KEY ("price_adjustment_id") REFERENCES "catalog"."price_adjustments"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_variant_price_adjustment_links" ADD CONSTRAINT "product_variant_price_adjustment_links_product_variant_id_variant_definitions_id_fk" FOREIGN KEY ("product_variant_id") REFERENCES "catalog"."variant_definitions"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "catalog"."product_variant_price_adjustment_links" ADD CONSTRAINT "product_variant_price_adjustment_links_price_adjustment_id_price_adjustments_id_fk" FOREIGN KEY ("price_adjustment_id") REFERENCES "catalog"."price_adjustments"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "user_profile" ADD CONSTRAINT "user_profile_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access"."admin_location_membership" ADD CONSTRAINT "admin_location_membership_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "access"."admin_location_membership" ADD CONSTRAINT "admin_location_membership_user_id_user_profile_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profile"("user_id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."checkout_settings" ADD CONSTRAINT "checkout_settings_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."customer_order" ADD CONSTRAINT "customer_order_location_id_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "org"."location"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."customer_order" ADD CONSTRAINT "customer_order_customer_id_user_profile_user_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."user_profile"("user_id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."fulfillment" ADD CONSTRAINT "fulfillment_order_id_customer_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "ordering"."customer_order"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_item_modifier" ADD CONSTRAINT "order_item_modifier_order_item_id_order_item_id_fk" FOREIGN KEY ("order_item_id") REFERENCES "ordering"."order_item"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_item_modifier" ADD CONSTRAINT "order_item_modifier_modifier_group_id_modifiers_id_fk" FOREIGN KEY ("modifier_group_id") REFERENCES "catalog"."modifiers"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_item_modifier" ADD CONSTRAINT "order_item_modifier_modifier_option_id_modifier_options_id_fk" FOREIGN KEY ("modifier_option_id") REFERENCES "catalog"."modifier_options"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_item" ADD CONSTRAINT "order_item_order_id_customer_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "ordering"."customer_order"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_item" ADD CONSTRAINT "order_item_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "catalog"."products"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_item" ADD CONSTRAINT "order_item_product_variant_id_variants_id_fk" FOREIGN KEY ("product_variant_id") REFERENCES "catalog"."variants"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_status_history" ADD CONSTRAINT "order_status_history_order_id_customer_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "ordering"."customer_order"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."order_status_history" ADD CONSTRAINT "order_status_history_changed_by_user_id_user_profile_user_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."user_profile"("user_id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."payment" ADD CONSTRAINT "payment_order_id_customer_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "ordering"."customer_order"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "ordering"."payment" ADD CONSTRAINT "payment_received_by_user_id_user_profile_user_id_fk" FOREIGN KEY ("received_by_user_id") REFERENCES "public"."user_profile"("user_id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "child" ADD CONSTRAINT "child_parent_id_parent_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parent"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "categories_unique_definition_location_pair" ON "catalog"."categories" USING btree ("category_definition_id","location_id");--> statement-breakpoint
CREATE INDEX "categories_location_position_idx" ON "catalog"."categories" USING btree ("location_id","position");--> statement-breakpoint
CREATE INDEX "categories_definition_idx" ON "catalog"."categories" USING btree ("category_definition_id");--> statement-breakpoint
CREATE INDEX "categories_visibility_idx" ON "catalog"."categories" USING btree ("location_id","visibility");--> statement-breakpoint
CREATE INDEX "category_definition_managed_by_idx" ON "catalog"."category_definitions" USING btree ("managed_by");--> statement-breakpoint
CREATE INDEX "category_definition_owner_location_idx" ON "catalog"."category_definitions" USING btree ("owner_location_id") WHERE owner_location_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "category_definition_name_idx" ON "catalog"."category_definitions" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "category_definition_unique_org_name_kind" ON "catalog"."category_definitions" USING btree ("name","kind") WHERE owner_location_id IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "category_definition_unique_location_name_kind" ON "catalog"."category_definitions" USING btree ("owner_location_id","name","kind") WHERE owner_location_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "product_definition_identity_idx" ON "catalog"."product_definitions" USING btree ("identity");--> statement-breakpoint
CREATE INDEX "product_definition_location_only_idx" ON "catalog"."product_definitions" USING btree ("owner_location_id") WHERE managed_by = 'location';--> statement-breakpoint
CREATE INDEX "product_definition_category_definition_idx" ON "catalog"."product_definitions" USING btree ("category_definition_id");--> statement-breakpoint
CREATE INDEX "product_definition_org_only_idx" ON "catalog"."product_definitions" USING btree ("managed_by") WHERE managed_by = 'organization';--> statement-breakpoint
CREATE UNIQUE INDEX "variant_definition_unique_title_per_product_definition" ON "catalog"."variant_definitions" USING btree ("product_definition_id","title");--> statement-breakpoint
CREATE INDEX "variant_definition_product_definition_available_idx" ON "catalog"."variant_definitions" USING btree ("product_definition_id","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "variant_definition_one_default_per_product_definition" ON "catalog"."variant_definitions" USING btree ("product_definition_id") WHERE is_default;--> statement-breakpoint
CREATE UNIQUE INDEX "products_unique_definition_location_pair" ON "catalog"."products" USING btree ("product_definition_id","location_id");--> statement-breakpoint
CREATE INDEX "products_location_idx" ON "catalog"."products" USING btree ("location_id");--> statement-breakpoint
CREATE INDEX "products_definition_idx" ON "catalog"."products" USING btree ("product_definition_id");--> statement-breakpoint
CREATE INDEX "products_status_idx" ON "catalog"."products" USING btree ("status");--> statement-breakpoint
CREATE INDEX "products_loc_sellable_idx" ON "catalog"."products" USING btree ("location_id","product_definition_id") WHERE status = 'published' AND deleted_at IS NULL;--> statement-breakpoint
CREATE INDEX "variants_product_idx" ON "catalog"."variants" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "variants_definition_idx" ON "catalog"."variants" USING btree ("variant_definition_id");--> statement-breakpoint
CREATE INDEX "variants_price_override_idx" ON "catalog"."variants" USING btree ("price_override_id");--> statement-breakpoint
CREATE INDEX "variants_active_idx" ON "catalog"."variants" USING btree ("product_id","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "variants_unique_definition_product_pair" ON "catalog"."variants" USING btree ("variant_definition_id","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "variants_one_default_per_product" ON "catalog"."variants" USING btree ("product_id") WHERE is_default;--> statement-breakpoint
CREATE UNIQUE INDEX "variants_unique_sku" ON "catalog"."variants" USING btree ("product_id","sku") WHERE sku IS NOT NULL;--> statement-breakpoint
CREATE INDEX "product_definition_modifier_link_product_position_idx" ON "catalog"."product_definition_modifier_links" USING btree ("product_definition_id","position");--> statement-breakpoint
CREATE INDEX "product_definition_tag_link_product_position_idx" ON "catalog"."product_definition_tag_links" USING btree ("product_definition_id","position");--> statement-breakpoint
CREATE INDEX "modifier_definition_managed_by_idx" ON "catalog"."modifier_definitions" USING btree ("managed_by");--> statement-breakpoint
CREATE INDEX "modifier_definition_owner_location_idx" ON "catalog"."modifier_definitions" USING btree ("owner_location_id") WHERE owner_location_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "modifier_definition_name_idx" ON "catalog"."modifier_definitions" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "modifier_definition_unique_org_name" ON "catalog"."modifier_definitions" USING btree ("name") WHERE owner_location_id IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "modifier_definition_unique_location_name" ON "catalog"."modifier_definitions" USING btree ("owner_location_id","name") WHERE owner_location_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "modifier_option_definition_modifier_position_idx" ON "catalog"."modifier_option_definitions" USING btree ("modifier_definition_id","position","name");--> statement-breakpoint
CREATE UNIQUE INDEX "modifier_option_definition_unique_name" ON "catalog"."modifier_option_definitions" USING btree ("modifier_definition_id","name");--> statement-breakpoint
CREATE UNIQUE INDEX "modifier_options_unique_definition_modifier_pair" ON "catalog"."modifier_options" USING btree ("modifier_option_definition_id","modifier_id");--> statement-breakpoint
CREATE INDEX "modifier_options_modifier_position_idx" ON "catalog"."modifier_options" USING btree ("modifier_id","position");--> statement-breakpoint
CREATE INDEX "modifier_options_active_idx" ON "catalog"."modifier_options" USING btree ("modifier_id","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "modifiers_unique_definition_location_pair" ON "catalog"."modifiers" USING btree ("modifier_definition_id","location_id");--> statement-breakpoint
CREATE INDEX "modifiers_definition_idx" ON "catalog"."modifiers" USING btree ("modifier_definition_id");--> statement-breakpoint
CREATE INDEX "modifiers_active_idx" ON "catalog"."modifiers" USING btree ("location_id","is_active");--> statement-breakpoint
CREATE INDEX "bundle_component_product_link_product_idx" ON "catalog"."bundle_component_product_link" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "bundle_component_bundle_position_idx" ON "catalog"."bundle_component" USING btree ("bundle_id","position","name");--> statement-breakpoint
CREATE INDEX "bundle_location_idx" ON "catalog"."bundle" USING btree ("location_id");--> statement-breakpoint
CREATE INDEX "price_adjustments_location_idx" ON "catalog"."price_adjustments" USING btree ("location_id") WHERE managed_by = 'location';--> statement-breakpoint
CREATE INDEX "price_adjustments_active_window_idx" ON "catalog"."price_adjustments" USING btree ("is_active","starts_at","ends_at");--> statement-breakpoint
CREATE INDEX "prices_managed_by_idx" ON "catalog"."prices" USING btree ("managed_by");--> statement-breakpoint
CREATE INDEX "prices_location_only_idx" ON "catalog"."prices" USING btree ("location_id") WHERE managed_by = 'location';--> statement-breakpoint
CREATE UNIQUE INDEX "checkout_settings_location_unique" ON "ordering"."checkout_settings" USING btree ("location_id");--> statement-breakpoint
CREATE UNIQUE INDEX "customer_order_order_number_unique" ON "ordering"."customer_order" USING btree ("order_number");--> statement-breakpoint
CREATE INDEX "customer_order_location_status_idx" ON "ordering"."customer_order" USING btree ("location_id","status");--> statement-breakpoint
CREATE INDEX "customer_order_created_at_idx" ON "ordering"."customer_order" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "fulfillment_order_unique" ON "ordering"."fulfillment" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "fulfillment_status_idx" ON "ordering"."fulfillment" USING btree ("current_status");--> statement-breakpoint
CREATE INDEX "order_item_modifier_item_idx" ON "ordering"."order_item_modifier" USING btree ("order_item_id");--> statement-breakpoint
CREATE INDEX "order_item_order_idx" ON "ordering"."order_item" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "order_status_history_order_created_idx" ON "ordering"."order_status_history" USING btree ("order_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_order_unique" ON "ordering"."payment" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "payment_status_idx" ON "ordering"."payment" USING btree ("status");--> statement-breakpoint
CREATE VIEW "catalog"."category_view" AS (select "catalog"."categories"."id" as "category_id", "catalog"."categories"."category_definition_id" as "category_definition_id", "catalog"."categories"."location_id" as "category_location_id", "catalog"."categories"."visibility" as "category_visibility", "catalog"."categories"."position" as "category_position", "catalog"."categories"."created_at" as "category_created_at", "catalog"."categories"."updated_at" as "category_updated_at", "catalog"."categories"."deleted_at" as "category_deleted_at", "catalog"."category_definitions"."id" as "category_definition_id_ref", "catalog"."category_definitions"."managed_by" as "category_definition_managed_by", "catalog"."category_definitions"."owner_location_id" as "category_definition_owner_location_id", "catalog"."category_definitions"."name" as "category_definition_name", "catalog"."category_definitions"."kind" as "category_definition_kind", "catalog"."category_definitions"."created_at" as "category_definition_created_at", "catalog"."category_definitions"."updated_at" as "category_definition_updated_at", "catalog"."category_definitions"."deleted_at" as "category_definition_deleted_at", "catalog"."category_definitions"."name" as "name", "catalog"."category_definitions"."kind" as "kind", 
                count(distinct "catalog"."products"."id")
                filter (
                    where "catalog"."products"."deleted_at" is null
                    and "catalog"."product_definitions"."id" is not null
                )::int
             as "product_count" from "catalog"."categories" inner join "catalog"."category_definitions" on "catalog"."category_definitions"."id" = "catalog"."categories"."category_definition_id" and "catalog"."category_definitions"."deleted_at" is null left join "catalog"."products" on "catalog"."products"."location_id" = "catalog"."categories"."location_id" and "catalog"."products"."deleted_at" is null left join "catalog"."product_definitions" on 
                "catalog"."product_definitions"."id" = "catalog"."products"."product_definition_id"
                and "catalog"."product_definitions"."category_definition_id" = "catalog"."categories"."category_definition_id"
                and "catalog"."product_definitions"."deleted_at" is null
             where "catalog"."categories"."deleted_at" IS NULL group by "catalog"."categories"."id", "catalog"."categories"."category_definition_id", "catalog"."categories"."location_id", "catalog"."categories"."visibility", "catalog"."categories"."position", "catalog"."categories"."created_at", "catalog"."categories"."updated_at", "catalog"."categories"."deleted_at", "catalog"."category_definitions"."id", "catalog"."category_definitions"."managed_by", "catalog"."category_definitions"."owner_location_id", "catalog"."category_definitions"."name", "catalog"."category_definitions"."kind", "catalog"."category_definitions"."created_at", "catalog"."category_definitions"."updated_at", "catalog"."category_definitions"."deleted_at");--> statement-breakpoint
CREATE VIEW "catalog"."product_definition_modifier_view" AS (select "catalog"."product_definition_modifier_links"."modifier_definition_id" as "link_modifier_definition_id", "catalog"."product_definition_modifier_links"."product_definition_id" as "link_product_definition_id", "catalog"."product_definition_modifier_links"."position" as "link_position", "catalog"."product_definition_modifier_links"."created_at" as "link_created_at", "catalog"."product_definition_modifier_links"."updated_at" as "link_updated_at", "catalog"."product_definition_modifier_links"."deleted_at" as "link_deleted_at", "catalog"."modifier_definitions"."id" as "modifier_definition_id", "catalog"."modifier_definitions"."owner_location_id" as "modifier_definition_owner_location_id", "catalog"."modifier_definitions"."managed_by" as "modifier_definition_managed_by", "catalog"."modifier_definitions"."name" as "modifier_definition_name", "catalog"."modifier_definitions"."min_select" as "modifier_definition_min_select", "catalog"."modifier_definitions"."max_select" as "modifier_definition_max_select", "catalog"."modifier_definitions"."is_required" as "modifier_definition_is_required", "catalog"."modifier_definitions"."created_at" as "modifier_definition_created_at", "catalog"."modifier_definitions"."updated_at" as "modifier_definition_updated_at", "catalog"."modifier_definitions"."deleted_at" as "modifier_definition_deleted_at" from "catalog"."product_definition_modifier_links" inner join "catalog"."modifier_definitions" on "catalog"."modifier_definitions"."id" = "catalog"."product_definition_modifier_links"."modifier_definition_id");--> statement-breakpoint
CREATE VIEW "catalog"."product_definition_tag_view" AS (select "catalog"."product_definition_tag_links"."product_definition_id" as "link_product_definition_id", "catalog"."product_definition_tag_links"."tag_id" as "link_tag_id", "catalog"."product_definition_tag_links"."position" as "link_position", "catalog"."product_definition_tag_links"."created_at" as "link_created_at", "catalog"."product_definition_tag_links"."updated_at" as "link_updated_at", "catalog"."product_definition_tag_links"."deleted_at" as "link_deleted_at", "catalog"."tag"."id" as "tag_id", "catalog"."tag"."name" as "tag_name", "catalog"."tag"."is_system" as "tag_is_system", "catalog"."tag"."key" as "tag_key", "catalog"."tag"."created_at" as "tag_created_at", "catalog"."tag"."updated_at" as "tag_updated_at", "catalog"."tag"."deleted_at" as "tag_deleted_at" from "catalog"."product_definition_tag_links" inner join "catalog"."tag" on "catalog"."tag"."id" = "catalog"."product_definition_tag_links"."tag_id");--> statement-breakpoint
CREATE VIEW "catalog"."product_modifier_view" AS (select "catalog"."products"."id" as "product_id", "catalog"."products"."product_definition_id" as "product_definition_id", "catalog"."products"."location_id" as "product_location_id", "catalog"."product_definition_modifier_links"."modifier_definition_id" as "link_modifier_definition_id", "catalog"."product_definition_modifier_links"."product_definition_id" as "link_product_definition_id", "catalog"."product_definition_modifier_links"."position" as "link_position", "catalog"."product_definition_modifier_links"."created_at" as "link_created_at", "catalog"."product_definition_modifier_links"."updated_at" as "link_updated_at", "catalog"."product_definition_modifier_links"."deleted_at" as "link_deleted_at", "catalog"."modifiers"."id" as "modifier_id", "catalog"."modifiers"."modifier_definition_id" as "modifier_definition_id", "catalog"."modifiers"."location_id" as "modifier_location_id", "catalog"."modifiers"."is_active" as "modifier_is_active", "catalog"."modifiers"."created_at" as "modifier_created_at", "catalog"."modifiers"."updated_at" as "modifier_updated_at", "catalog"."modifiers"."deleted_at" as "modifier_deleted_at", "catalog"."modifier_definitions"."id" as "modifier_definition_id_ref", "catalog"."modifier_definitions"."managed_by" as "modifier_definition_managed_by", "catalog"."modifier_definitions"."owner_location_id" as "modifier_definition_owner_location_id", "catalog"."modifier_definitions"."name" as "modifier_definition_name", "catalog"."modifier_definitions"."min_select" as "modifier_definition_min_select", "catalog"."modifier_definitions"."max_select" as "modifier_definition_max_select", "catalog"."modifier_definitions"."is_required" as "modifier_definition_is_required", "catalog"."modifier_definitions"."created_at" as "modifier_definition_created_at", "catalog"."modifier_definitions"."updated_at" as "modifier_definition_updated_at", "catalog"."modifier_definitions"."deleted_at" as "modifier_definition_deleted_at" from "catalog"."products" inner join "catalog"."product_definition_modifier_links" on "catalog"."product_definition_modifier_links"."product_definition_id" = "catalog"."products"."product_definition_id" inner join "catalog"."modifiers" on 
                "catalog"."modifiers"."modifier_definition_id" = "catalog"."product_definition_modifier_links"."modifier_definition_id"
                AND "catalog"."modifiers"."location_id" = "catalog"."products"."location_id"
             inner join "catalog"."modifier_definitions" on "catalog"."modifier_definitions"."id" = "catalog"."modifiers"."modifier_definition_id");--> statement-breakpoint
CREATE VIEW "catalog"."product_tag_view" AS (select "catalog"."products"."id" as "product_id", "catalog"."products"."product_definition_id" as "product_definition_id", "catalog"."products"."location_id" as "product_location_id", "catalog"."product_definition_tag_links"."product_definition_id" as "link_product_definition_id", "catalog"."product_definition_tag_links"."tag_id" as "link_tag_id", "catalog"."product_definition_tag_links"."position" as "link_position", "catalog"."product_definition_tag_links"."created_at" as "link_created_at", "catalog"."product_definition_tag_links"."updated_at" as "link_updated_at", "catalog"."product_definition_tag_links"."deleted_at" as "link_deleted_at", "catalog"."tag"."id" as "tag_id", "catalog"."tag"."name" as "tag_name", "catalog"."tag"."is_system" as "tag_is_system", "catalog"."tag"."key" as "tag_key", "catalog"."tag"."created_at" as "tag_created_at", "catalog"."tag"."updated_at" as "tag_updated_at", "catalog"."tag"."deleted_at" as "tag_deleted_at" from "catalog"."products" inner join "catalog"."product_definition_tag_links" on "catalog"."product_definition_tag_links"."product_definition_id" = "catalog"."products"."product_definition_id" inner join "catalog"."tag" on "catalog"."tag"."id" = "catalog"."product_definition_tag_links"."tag_id");--> statement-breakpoint
CREATE VIEW "catalog"."product_view" AS (select "catalog"."products"."id" as "product_id", "catalog"."products"."product_definition_id" as "product_definition_id", "catalog"."products"."location_id" as "product_location_id", "catalog"."categories"."id" as "product_category_id", "catalog"."products"."status" as "product_status", "catalog"."products"."published_at" as "product_published_at", "catalog"."products"."created_at" as "product_created_at", "catalog"."products"."updated_at" as "product_updated_at", "catalog"."products"."deleted_at" as "product_deleted_at", "catalog"."product_definitions"."id" as "product_definition_id_ref", "catalog"."product_definitions"."identity" as "product_definition_identity", "catalog"."product_definitions"."owner_location_id" as "product_definition_owner_location_id", "catalog"."product_definitions"."category_definition_id" as "product_definition_category_definition_id", "catalog"."product_definitions"."managed_by" as "product_definition_managed_by", "catalog"."product_definitions"."title" as "product_definition_title", "catalog"."product_definitions"."description" as "product_definition_description", "catalog"."product_definitions"."image_url" as "product_definition_image_url", "catalog"."product_definitions"."created_at" as "product_definition_created_at", "catalog"."product_definitions"."updated_at" as "product_definition_updated_at", "catalog"."product_definitions"."deleted_at" as "product_definition_deleted_at", 
                "catalog"."products"."status" = 'published'
                AND "catalog"."products"."deleted_at" IS NULL
                AND "catalog"."product_definitions"."deleted_at" IS NULL
             as "is_sellable" from "catalog"."products" inner join "catalog"."product_definitions" on "catalog"."product_definitions"."id" = "catalog"."products"."product_definition_id" inner join "catalog"."categories" on 
                "catalog"."categories"."category_definition_id" = "catalog"."product_definitions"."category_definition_id"
                AND "catalog"."categories"."location_id" = "catalog"."products"."location_id"
            );--> statement-breakpoint
CREATE VIEW "catalog"."variant_view" AS (select "catalog"."variants"."id" as "variant_id", "catalog"."variants"."product_id" as "variant_product_id", "catalog"."variants"."variant_definition_id" as "variant_definition_id", "catalog"."variants"."is_default" as "variant_is_default", "catalog"."variants"."is_active" as "variant_is_active", "catalog"."variants"."sku" as "variant_sku", "catalog"."variants"."price_override_id" as "variant_price_override_id", "catalog"."variants"."created_at" as "variant_created_at", "catalog"."variants"."updated_at" as "variant_updated_at", "catalog"."variants"."deleted_at" as "variant_deleted_at", "catalog"."variant_definitions"."id" as "variant_definition_id_ref", "catalog"."variant_definitions"."product_definition_id" as "variant_definition_product_definition_id", "catalog"."variant_definitions"."title" as "variant_definition_title", "catalog"."variant_definitions"."is_default" as "variant_definition_is_default", "catalog"."variant_definitions"."is_active" as "variant_definition_is_active", "catalog"."variant_definitions"."price_id" as "variant_definition_price_id", "catalog"."variant_definitions"."created_at" as "variant_definition_created_at", "catalog"."variant_definitions"."updated_at" as "variant_definition_updated_at", "catalog"."variant_definitions"."deleted_at" as "variant_definition_deleted_at", 
                coalesce("catalog"."variants"."price_override_id", "catalog"."variant_definitions"."price_id")
             as "effective_price_id" from "catalog"."variants" inner join "catalog"."variant_definitions" on "catalog"."variant_definitions"."id" = "catalog"."variants"."variant_definition_id");--> statement-breakpoint
CREATE VIEW "catalog"."modifier_option_view" AS (select "catalog"."modifier_options"."id" as "modifier_option_id", "catalog"."modifier_options"."modifier_id" as "modifier_id", "catalog"."modifier_options"."modifier_option_definition_id" as "modifier_option_definition_id", "catalog"."modifier_options"."is_active" as "modifier_option_is_active", "catalog"."modifier_options"."position" as "modifier_option_position", "catalog"."modifier_options"."price_adjustment_override" as "modifier_option_price_adjustment_override", "catalog"."modifier_options"."created_at" as "modifier_option_created_at", "catalog"."modifier_options"."updated_at" as "modifier_option_updated_at", "catalog"."modifier_options"."deleted_at" as "modifier_option_deleted_at", "catalog"."modifier_option_definitions"."id" as "modifier_option_definition_id_ref", "catalog"."modifier_option_definitions"."modifier_definition_id" as "modifier_option_definition_modifier_definition_id", "catalog"."modifier_option_definitions"."name" as "modifier_option_definition_name", "catalog"."modifier_option_definitions"."price_adjustment" as "modifier_option_definition_price_adjustment", "catalog"."modifier_option_definitions"."position" as "modifier_option_definition_position", "catalog"."modifier_option_definitions"."created_at" as "modifier_option_definition_created_at", "catalog"."modifier_option_definitions"."updated_at" as "modifier_option_definition_updated_at", "catalog"."modifier_option_definitions"."deleted_at" as "modifier_option_definition_deleted_at", "catalog"."modifier_option_definitions"."name" as "name", 
                coalesce("catalog"."modifier_options"."position", "catalog"."modifier_option_definitions"."position")
             as "position", 
                coalesce(
                    "catalog"."modifier_options"."price_adjustment_override",
                    "catalog"."modifier_option_definitions"."price_adjustment"
                )
             as "price_adjustment" from "catalog"."modifier_options" inner join "catalog"."modifier_option_definitions" on "catalog"."modifier_option_definitions"."id" = "catalog"."modifier_options"."modifier_option_definition_id");--> statement-breakpoint
CREATE VIEW "catalog"."modifier_view" AS (select "catalog"."modifiers"."id" as "modifier_id", "catalog"."modifiers"."modifier_definition_id" as "modifier_definition_id", "catalog"."modifiers"."location_id" as "modifier_location_id", "catalog"."modifiers"."is_active" as "modifier_is_active", "catalog"."modifiers"."created_at" as "modifier_created_at", "catalog"."modifiers"."updated_at" as "modifier_updated_at", "catalog"."modifiers"."deleted_at" as "modifier_deleted_at", "catalog"."modifier_definitions"."id" as "modifier_definition_id_ref", "catalog"."modifier_definitions"."managed_by" as "modifier_definition_managed_by", "catalog"."modifier_definitions"."owner_location_id" as "modifier_definition_owner_location_id", "catalog"."modifier_definitions"."name" as "modifier_definition_name", "catalog"."modifier_definitions"."min_select" as "modifier_definition_min_select", "catalog"."modifier_definitions"."max_select" as "modifier_definition_max_select", "catalog"."modifier_definitions"."is_required" as "modifier_definition_is_required", "catalog"."modifier_definitions"."created_at" as "modifier_definition_created_at", "catalog"."modifier_definitions"."updated_at" as "modifier_definition_updated_at", "catalog"."modifier_definitions"."deleted_at" as "modifier_definition_deleted_at", 
                count(distinct "catalog"."products"."id")
                filter (where "catalog"."products"."deleted_at" is null)::int
             as "product_count" from "catalog"."modifiers" inner join "catalog"."modifier_definitions" on ("catalog"."modifier_definitions"."id" = "catalog"."modifiers"."modifier_definition_id" and "catalog"."modifier_definitions"."deleted_at" is null) left join "catalog"."product_definition_modifier_links" on ("catalog"."product_definition_modifier_links"."modifier_definition_id" = "catalog"."modifiers"."modifier_definition_id" and "catalog"."product_definition_modifier_links"."deleted_at" is null) left join "catalog"."products" on ("catalog"."products"."product_definition_id" = "catalog"."product_definition_modifier_links"."product_definition_id" and "catalog"."products"."location_id" = "catalog"."modifiers"."location_id" and "catalog"."products"."deleted_at" is null) where "catalog"."modifiers"."deleted_at" is null group by "catalog"."modifiers"."id", "catalog"."modifiers"."modifier_definition_id", "catalog"."modifiers"."location_id", "catalog"."modifiers"."is_active", "catalog"."modifiers"."created_at", "catalog"."modifiers"."updated_at", "catalog"."modifiers"."deleted_at", "catalog"."modifier_definitions"."id", "catalog"."modifier_definitions"."managed_by", "catalog"."modifier_definitions"."owner_location_id", "catalog"."modifier_definitions"."name", "catalog"."modifier_definitions"."min_select", "catalog"."modifier_definitions"."max_select", "catalog"."modifier_definitions"."is_required", "catalog"."modifier_definitions"."created_at", "catalog"."modifier_definitions"."updated_at", "catalog"."modifier_definitions"."deleted_at");--> statement-breakpoint
CREATE VIEW "public"."child_view" AS (select "id", "name", "description", "parent_id", true as "is_view", "description" as "desco" from "child");