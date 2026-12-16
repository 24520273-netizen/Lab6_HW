import mongoose from "mongoose";
import { PostModel } from "./post.js";
import { TicketModel } from "./ticket.js";

export async function connectDatabase(uri: string) {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    autoIndex: true
  });

  await Promise.all([
    PostModel.init(),
    TicketModel.init()
  ]);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
