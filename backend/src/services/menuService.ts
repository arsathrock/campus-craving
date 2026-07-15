
import {MenuItem, updateMenuItem } from "../schemas/menuSchemas.js";
import { db } from "../config/mongodb.js";


// Get all menu items - 
 const menuCollection = db.collection("menus");
export const getAllMenuItems = async ()  => {
  await checkResetDate();
  return  await menuCollection.find().toArray();
}


//get menu using id 
export const getMenuById = async (id: string) => {
  await checkResetDate();

return  menuCollection.findOne({id})
}

//add new item
export const  addMenuItem = async ( newMenu: MenuItem) =>{
  const result = await menuCollection.insertOne( newMenu);
return {
  ...newMenu, // ithu than spread operator 
  _id : result.insertedId
}



}
//update the item in mneu
export const updateMenu = async (id: string, updatedData: updateMenuItem) => {
const updatedMenu = await menuCollection.findOneAndUpdate(
    { id },
    { $set: updatedData},
    { returnDocument: "after" }
  );

  if (!updatedMenu) {
    return undefined;
  }

  return updatedMenu;
};

//Delete it from menu
export const delMenu = async (id : string) => {
  const delmenu = await menuCollection.findOneAndDelete(
    { id}

  )

    if (!delmenu) {
    return undefined;
  }

  return delmenu;

}


// feature 
export const voteMenuItem = async  (  id: string , vote: "available" | "unavailable") => {
  if (vote === "available") {
    return await menuCollection.findOneAndUpdate(
        { id },
        {$inc: {votesAvailable: 1}},
        { returnDocument: "after"}
    );
} else {
    return await menuCollection.findOneAndUpdate(
        { id },
        {$inc: {votesUnavailable: 1}},
        {returnDocument: "after"}
    );
}
}



//reset

const resetCollection = db.collection("resetvote");

async function checkResetDate(){
const today = new Date().toLocaleDateString("en-CA")
const resetData = await resetCollection.findOne({
    id: "voteReset"
});

    if (!resetData) return;

if (resetData.lastReset !== today) {
  await menuCollection.updateMany(
    {},
    {
        $set: {
            votesAvailable: 0,
            votesUnavailable: 0
        }
    }
);
}

await resetCollection.updateOne(
    { id: "voteReset" },
    {$set: { lastReset: today}}
);
}
