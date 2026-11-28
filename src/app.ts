import express from 'express'
import { pool } from './db.ts'

const app = express()

app.use(express.json())

app.post('/expenses', async (req, res) => {
    const body: unknown = req.body;

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400)
            .json({ message: 'Invalid body' });
    }

    const amount = 'amount' in body ? body.amount : undefined;

    // Bạn tự viết điều kiện ở đây.
    // Trả 400 với { message: 'Invalid amount' } nếu amount
    // sai kiểu, không phải số nguyên an toàn hoặc nhỏ hơn hay bằng 0.
    if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) {
        return res.status(400)
            .json({ message: 'Invalid amount' })
    }

    const description = 'description' in body ? body.description : undefined

    if (typeof description !== 'string' || description.trim() === '') {
        return res.status(400)
            .json({ message: 'Invalid description' })
    }

    try {
        const result = await pool.query(
            `INSERT INTO public.expenses (description, amount)
         VALUES ($1, $2)
         RETURNING id, description, amount::text AS amount`,
            [description.trim(), amount]
        );

        const expense = result.rows[0];

        return res.status(201).json({
            id: expense.id,
            description: expense.description,
            amount: Number(expense.amount)
        });
    } catch (error) {
        console.error('Failed to create expense', error);
        return res.status(500).json({ message: 'Failed to create expense' });
    }
});

app.get('/expenses', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, description, amount::text AS amount
             FROM public.expenses
             ORDER BY id DESC`
        );

        const expenses = result.rows.map(row => ({
            id: row.id,
            description: row.description,
            amount: Number(row.amount)
        }));

        return res.status(200)
            .json(expenses);
    } catch (error) {
        console.error('Failed to list expenses', error);
        return res.status(500)
            .json({ message: 'Failed to list expenses' });
    }
});

app.patch('/expenses/:id', async (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(400)
            .json({ message: 'Invalid expense id' })
    }

    const body: unknown = req.body

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400)
            .json({ message: 'Invalid body' })
    }

    const amount = 'amount' in body ? body.amount : undefined

    if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) {
        return res.status(400)
            .json({ message: 'Invalid amount' })
    }

    try {
        const result = await pool.query('UPDATE public.expenses SET amount = $1 WHERE id = $2 RETURNING id, description, amount::text AS amount', [amount, id])

        const expense = result.rows[0]

        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        return res.status(200)
            .json({
                id: expense.id,
                description: expense.description,
                amount: Number(expense.amount)
            })

    } catch (error) {
        console.error(error);
        return res.status(500)
            .json({ message: 'Database query failed' });
    }
})

app.delete('/expenses/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(400).json({ message: 'Invalid expense id' });
    }

    try {
        const result = await pool.query(
            'DELETE FROM public.expenses WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        return res.status(204).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Database query failed' });
    }
});

export { app }