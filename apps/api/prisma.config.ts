import "dotenv/config"
import { defineConfig } from "prisma/config"
import { PrismaPg } from "@prisma/adapter-pg"

const DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://parkflow:parkflow_dev_password@localhost:5433/parkflow"

const adapter = new PrismaPg({
  connectionString: DATABASE_URL,
})

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: DATABASE_URL,
  },
  migrate: {
    adapter,
  },
})
