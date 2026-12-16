import { nanoid } from "nanoid";
import { z } from "zod";

const pingSchema = z.object({
  username: z.string().trim().min(1).max(255),
  location: z.string().trim().min(1).max(255),
});

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, (b) => pingSchema.safeParse(b));

  if (!body.success) {
    throw createError({
      statusCode: 400,
      message: "Missing or invalid fields",
    });
  }

  return prisma.ping.create({
    data: { id: nanoid(), ...body.data },
  });
});
