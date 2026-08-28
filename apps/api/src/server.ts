import { env } from './config/env'
import { crearApp } from './app'

const app = crearApp()

app.listen(env.puerto, () => {
  // eslint-disable-next-line no-console
  console.log(`ParkFlow API escuchando en el puerto ${env.puerto}`)
})
