
import { Request, Response } from "express";
import { menuSchema , updateMenuItemp } from "../schemas/menuSchemas.js";
import   { getAllMenuItems , getMenuById , addMenuItem , updateMenu , delMenu , voteMenuItem} from "../services/menuService.js";
import { voteSchema } from "../schemas/menuSchemas.js";

// get the item from menu
export const getAllMenuItem = async (req: Request, res: Response) => {
  const menu = await getAllMenuItems();
  return res.status(200).json({
    success: true,
    data: menu
});
}

// get the item from menu by id 
export const getMenuByIdController = async (req: Request, res: Response) => {
    const { id } = req.params;

    const item = await getMenuById(id as string);

    if (!item) {
        return res.status(404).json({
            success : false,
            message: "Menu not found"
        });
    }

    return res.status(200).json({
    success: true,
    data: item
});
};

// Add menu item controller
  //add function (post)


export const addMenuItemController = async (req : Request , res : Response) =>{
//Vaildation 
const Vaildationschema = menuSchema.safeParse(req.body);

if (!Vaildationschema.success){
    return res.status(400).json({
        success : false,
        message : "Validation Failed",
        errors : Vaildationschema.error.issues.map(issue =>({
            field : issue.path[0],
            message : issue.message

        }) )
    })
}
    const newMenu = Vaildationschema.data; 

    const createdMenu =  await addMenuItem(newMenu)

    return res.status(201).json({
    success : true,
    message: "Menu added successfully",
    data: createdMenu

    


});
}

  //update function (put)
export const updateMenuController = async (req : Request , res: Response) => {

    const {id} = req.params;
    const VaildationschemaPut = updateMenuItemp.safeParse(req.body);
if (!VaildationschemaPut.success){
    return res.status(400).json({
        success : false,
        message : "Validation Failed",
        errors : VaildationschemaPut.error.issues.map(issue => ({
            field : issue.path[0],
            message : issue.message
        }))
    })
}

    const updatedData = VaildationschemaPut.data;

    const updatedMenu = await updateMenu(id as string , updatedData);

    if (!updatedMenu){
        return res.status(404).json({
            success : false ,
            message: "Menu not found"

        });
    }

     return res.status(200).json({
        success : true,
        message : "Menu Updated successfully" ,
        data : updatedMenu
    });
};

  //delete function (delete)

export const delMenuController = async ( req : Request , res : Response ) => {
const { id } = req.params;


const deletemenubody = await delMenu(id as string);
if(!deletemenubody){
    return res.status(404).json({
        success: false ,
        message : "Menu not found"

    })
}
return res.status(200).json({
    success : true,
    message : "Menu Deleted successfully",
    data : deletemenubody
})}


// features 
// vote system 
export const voteController = async (req : Request , res : Response) =>{
    const {id} = req.params;
const validatedData = voteSchema.parse(req.body);
    const result = await voteMenuItem(id as string, validatedData.vote);
if (!result) {
    return res.status(404).json({
        success: false,
        message: "Menu item not found"
    });
}
   

return res.status(200).json({
    success : true,
    message : "vote updated",
    data : result
})}

//fliter 

