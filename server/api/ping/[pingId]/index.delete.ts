export default defineEventHandler(async (event) => {
  const pingId = getRouterParam(event, "pingId")!;

  // deleteMany doesn't throw when the ping is already gone
  const { count } = await prisma.ping.deleteMany({
    where: { id: pingId },
  });

  if (count === 0) {
    throw createError({
      statusCode: 404,
      message: "Ping not found",
    });
  }

  return { id: pingId };
});
