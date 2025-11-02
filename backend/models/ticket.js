import { Schema, model } from "mongoose";

const ticketSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ["TODO", "IN_PROGRESS", "DONE"], default: "TODO" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", default: null },
    priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM" },
    deadline: { type: Date },
    helpfulNotes: { type: String },
    relatedSkill: [{ type: String }], // allows multiple skills
  },
  { timestamps: true }
);

const Ticket = model("Ticket", ticketSchema);
export default Ticket;
