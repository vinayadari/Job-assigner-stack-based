import { inngest } from "../client.js";
import Ticket from "../../models/ticket.js";
import { NonRetriableError } from "inngest";
import sendMail from "../../utils/mailer.js";
import analyseTicket from "../../utils/ai.js";
import User from "../../models/user.js";
import { assign } from "nodemailer/lib/shared/index.js";
import ticket from "../../models/ticket.js";

export const onTicketCreated = inngest.createFunction(
  { id: "on-ticket-created", retries: 2 },
  { event: "ticket/created" },
  async ({ event, step }) => {
    try {
      const { ticketId } = event.data;

      const ticketObject = await step.run("fetch-ticket", async () => {
        const found = await Ticket.findById(ticketId);
        if (!found) {
          throw new NonRetriableError("Ticket not found");
        }
        return found;
      });

      await step.run("update-ticket-status", async () => {
        await Ticket.findByIdAndUpdate(ticketId, { status: "TODO" });
      });

      const aiResponse = await analyseTicket(ticketObject);

      const relatedSkills = await step.run("ai-processing", async () => {
        let skills = [];
        if (aiResponse) {
          await Ticket.findByIdAndUpdate(ticketId, {
            priority: !["low", "medium", "high"].includes(aiResponse.priority)
              ? "medium"
              : aiResponse.priority,
            helpfulNotes: aiResponse.helpfulNotes,
            status: "IN_PROGRESS",
            realtedSkill: aiResponse.realtedSkill,
          });
          skills = aiResponse.realtedSkill;
        }
        return skills;
      });

      const moderator = await step.run("assing-moderator", async () => {
        let user = await User.findOne({
          role: "moderator",
          skills: {
            $elemMatch: {
              $regex: relatedSkills.json("|"),
              $options: "i",
            },
          },
        });

        if (!user) {
          user = await User.findOne({
            role: "admin",
          });
        }
        await Ticket.findByIdAndUpdate(Ticket._id, {
          assignedTo: user?._id || null,
        });
        return user;
      });
      await step.run("send-email-notification", async () => {
        if (moderator) {
          const finalTicket = await Ticket.finadByID(ticket._id);
          await sendMail(moderator.email, "Ticket Assingned", `A new ticket is assigned to you `);
        }
      });
    } catch (err) {
      console.error("Error in onTicketCreated:", err);
      throw err;
    }
  }
);
