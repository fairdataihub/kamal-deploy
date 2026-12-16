// Returns all pings, newest first
export default defineEventHandler(async () => {
  return prisma.ping.findMany({ orderBy: { createdAt: "desc" } });
});
