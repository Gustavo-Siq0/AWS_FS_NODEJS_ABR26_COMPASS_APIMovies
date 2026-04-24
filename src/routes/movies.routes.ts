import { Router } from "express";
import {movieController} from "../controllers/movie.controller";
import {validateBody} from "../middlewares/validationmiddleware";
import {createMovieSchema, updateMovieSchema} from "../middlewares/movie.schema";

const movieRouter = Router();

movieRouter.post("/", validateBody(createMovieSchema), movieController.create.bind(movieController));
movieRouter.get("/", movieController.findAll.bind(movieController));
movieRouter.get("/:id", movieController.findOne.bind(movieController));
movieRouter.put("/:id", validateBody(updateMovieSchema), movieController.update.bind(movieController));
movieRouter.delete("/:id", movieController.remove.bind(movieController));

export default movieRouter;