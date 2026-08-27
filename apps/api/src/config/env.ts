import { config } from 'dotenv'

config()

export const env = {
  puerto: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
}
