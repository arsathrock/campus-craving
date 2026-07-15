import { z } from "zod";

export const menuSchema = z.object({
 id: z.string().trim().min(1, "ID is required"),

name: z.string().trim().min(1, "Name is required"),

price: z.number().positive("Price must be greater than 0"),

category: z.enum([
    "Snacks",
    "Fast Food",
    "Juices",
    "Stationery"
], {
    message : "Invaild category"
}
), 

rating: z.number().min(0).max(5),

votesAvailable: z.number().nonnegative(),

votesUnavailable: z.number().nonnegative(),

popularity: z.number().nonnegative(),

image : z.string().trim().min(1 , "Image is required"),
description: z.string().trim().min(10).max(100),
isStationery: z.boolean(),
isVeg : z.boolean(),


});

export const voteSchema = z.object({
    vote: z.enum(["available", "unavailable"])
});

//data model from (infer) zod schema
//Create schema
export type MenuItem = z.infer<typeof menuSchema>;
//update schema
export const updateMenuItemp = menuSchema.partial();

export type updateMenuItem = z.infer<typeof updateMenuItemp>;