import { Router } from "express";
import { db } from "@workspace/db";
import { portfolioItemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreatePortfolioItemBody } from "@workspace/api-zod";

const router = Router();

// GET /portfolio
router.get("/portfolio", async (req, res): Promise<void> => {
  try {
    const items = await db.select().from(portfolioItemsTable).where(eq(portfolioItemsTable.userId, 1));
    res.json(items.map(i => ({
      id: i.id,
      userId: i.userId,
      title: i.title,
      type: i.type,
      description: i.description,
      repositoryUrl: i.repositoryUrl ?? null,
      fileUrl: i.fileUrl ?? null,
      createdAt: i.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Error fetching portfolio");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /portfolio
router.post("/portfolio", async (req, res): Promise<void> => {
  try {
    const parsed = CreatePortfolioItemBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
    const created = await db.insert(portfolioItemsTable).values({ userId: 1, ...parsed.data }).returning();
    const i = created[0];
    res.status(201).json({
      id: i.id, userId: i.userId, title: i.title, type: i.type,
      description: i.description, repositoryUrl: i.repositoryUrl ?? null,
      fileUrl: i.fileUrl ?? null, createdAt: i.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error creating portfolio item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
