import { Router } from "express";
import { db } from "@workspace/db";
import { achievementsTable, userAchievementsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/achievements", async (req, res): Promise<void> => {
  try {
    const all = await db.select().from(achievementsTable);
    const earned = await db.select().from(userAchievementsTable).where(eq(userAchievementsTable.userId, 1));
    const earnedMap = new Map(earned.map(e => [e.achievementId, e.earnedAt]));
    res.json(all.map(a => ({
      id: a.id,
      title: a.title,
      description: a.description,
      icon: a.icon,
      earned: earnedMap.has(a.id),
      earnedAt: earnedMap.get(a.id)?.toISOString() ?? null,
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching achievements");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
