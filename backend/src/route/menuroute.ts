import express from "express";

import { getAllMenuItem  ,  getMenuByIdController , addMenuItemController , updateMenuController , delMenuController , voteController  } from "../controllers/menucontroller.js";
const route =  express.Router();

//route for menu get
route.get('/', getAllMenuItem);

route.get(("/:id") , getMenuByIdController);

//route for menu add
route.post(("/add"), addMenuItemController);

//route for menu update 
route.put(("/:id") , updateMenuController); 

//route for menu delete 
route.delete(("/:id") , delMenuController);

//Feature - 

route.patch(("/:id/vote"), voteController);

export default route;
