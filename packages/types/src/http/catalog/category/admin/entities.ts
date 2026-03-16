import type { CategoryDto } from "@/dtos/catalog/category/category";
import type { AdminProduct } from "../../product/admin";

export interface AdminCategory extends CategoryDto {
    products?: AdminProduct[];
}
