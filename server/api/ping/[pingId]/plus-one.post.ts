export default defineEventHandler(async (event) => {
  const pingId = getRouterParam(event, "pingId")!;

  // updateManyAndReturn doesn't throw when the ping is already gone
  const [ping] = await prisma.ping.updateManyAndReturn({
    where: { id: pingId },
    data: { plusOneCount: { increment: 1 } },
  });

  if (!ping) {
    throw createError({
      statusCode: 404,
      message: "Ping not found",
    });
  }

  return { plusOneCount: ping.plusOneCount };
});
