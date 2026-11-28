import { app } from './app.ts'
import express from 'express';
import { resolve } from 'node:path';

const port = Number(process.env.PORT ?? 3000);

app.use(express.static(resolve(import.meta.dirname, '../client/dist')));

app.listen(port, () => {
    console.log(`Expense Tracker đang chạy tại http://localhost:${port}`)
})