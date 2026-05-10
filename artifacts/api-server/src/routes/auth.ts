import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetMeResponse } from "@workspace/api-zod";

const router = Router();

router.get("/auth/me", async (req, res): Promise<void> => {
  try {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, 1)).limit(1);
    if (users.length === 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const user = users[0];
    res.json(GetMeResponse.parse({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar ?? null,
      githubUsername: user.githubUsername ?? null,
      createdAt: user.createdAt.toISOString(),
    }));
  } catch (err) {
    req.log.error({ err }, "Error fetching user");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
