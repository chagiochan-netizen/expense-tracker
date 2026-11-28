import { app } from './app.ts'

const port: number = 3000

app.listen(port, () => {
    console.log(`Expense Tracker đang chạy tại http://localhost:${port}`)
})