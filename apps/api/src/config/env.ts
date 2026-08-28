import { config } from 'dotenv'

config()

export const env = {
  puerto: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  // Secreto para firmar los JWT. En producción debe proveerse vía entorno.
  jwtSecret: process.env.JWT_SECRET ?? 'parkflow_dev_secret_no_usar_en_produccion',
  jwtExpiraEn: process.env.JWT_EXPIRA_EN ?? '8h',
  databaseUrl: process.env.DATABASE_URL ?? 'postgresql://parkflow:parkflow_dev_password@localhost:5433/parkflow',
}
