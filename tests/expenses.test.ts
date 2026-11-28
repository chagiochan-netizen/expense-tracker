import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { app } from '../src/app.ts';
import { pool } from '../src/db.ts'


test('POST /expenses trả 400 khi số tiền âm', async (t) => {
    const server = app.listen(0, '127.0.0.1');

    t.after(async () => {
        console.log('[4] Đang đóng server')
        const closed = once(server, 'close');
        server.close();
        await closed;
        console.log('[5] Đã đóng server')
    });

    await once(server, 'listening');
    console.log('[1] Đang đợi server mở')
    const address = server.address();
    assert.ok(address && typeof address === 'object');

    const baseURL = `http://127.0.0.1:${address.port}`;
    console.log('[2] Server đã mở', baseURL)

    // Bạn viết phần fetch và assert status ở đây.
    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: 'Ăn trưa',
            amount: -45000
        })
    })

    console.log('[3] Đã nhận status', postRes.status)

    assert.equal(postRes.status, 400)
});

test('POST /expenses trả 400 khi mô tả chỉ có khoảng trắng', async (t) => {
    const server = app.listen(0, '127.0.0.1');

    t.after(async () => {
        const closed = once(server, 'close');
        server.close();
        await closed;
    });

    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address === 'object');

    const baseURL = `http://127.0.0.1:${address.port}`;

    // Bạn viết phần fetch và assert status ở đây.
    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: '  ',
            amount: 45000
        })
    })

    assert.equal(postRes.status, 400)
});

test('POST /expenses trả 201 khi tạo khoản chi hợp lệ', async (t) => {
    const server = app.listen(0, '127.0.0.1');

    t.after(async () => {
        const closed = once(server, 'close');
        server.close();
        await closed;
    });

    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address === 'object');

    const baseURL = `http://127.0.0.1:${address.port}`;

    // Bạn viết phần fetch và assert status ở đây.
    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: '  Ăn trưa  ',
            amount: 45000
        })
    })

    assert.equal(postRes.status, 201)

    const expense: unknown = await postRes.json();

    //assert.ok(...) yêu cầu biểu thức bên trong phải đúng. Nếu sai, nó ném lỗi và bài kiểm tra thất bại.
    assert.ok(expense !== null && typeof expense === 'object' && 'id' in expense);

    const id = expense.id;
    assert.ok(typeof id === 'number' && Number.isInteger(id) && id > 0);

    //assert.deepEqual() so sánh nội dung của hai giá trị. Ở đây, dữ liệu trả về phải khớp với object mong đợi
    assert.deepEqual(expense, {
        id,
        description: 'Ăn trưa',
        amount: 45000
    });
});

test('GET /expenses trả về khoản chi vừa tạo', async (t) => {
    const server = app.listen(0, '127.0.0.1');

    t.after(async () => {
        const closed = once(server, 'close');
        server.close();
        await closed;
    });

    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address === 'object');

    const baseURL = `http://127.0.0.1:${address.port}`;

    // Bạn viết phần fetch và assert status ở đây.
    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: '  Ăn trưa  ',
            amount: 45000
        })
    })

    assert.equal(postRes.status, 201)

    const expense: unknown = await postRes.json();

    //assert.ok(...) yêu cầu biểu thức bên trong phải đúng. Nếu sai, nó ném lỗi và bài kiểm tra thất bại.
    assert.ok(expense !== null && typeof expense === 'object' && 'id' in expense);

    const id = expense.id;
    assert.ok(typeof id === 'number' && Number.isInteger(id) && id > 0);

    t.after(async () => {
        await pool.query('DELETE FROM public.expenses WHERE id = $1', [id]);
    });

    const listRes = await fetch(`${baseURL}/expenses`);
    assert.equal(listRes.status, 200);

    const expenses: unknown = await listRes.json();
    assert.ok(Array.isArray(expenses));

    const savedExpense = expenses.find(item => item?.id === id);
    assert.deepEqual(savedExpense, expense);

    //assert.deepEqual() so sánh nội dung của hai giá trị. Ở đây, dữ liệu trả về phải khớp với object mong đợi
    assert.deepEqual(expense, {
        id,
        description: 'Ăn trưa',
        amount: 45000
    });
});

test('PATCH /expenses/:id cập nhật số tiền muốn thay đổi và giữ phần mô tả', async (t) => {
    const server = app.listen(0, '127.0.0.1');

    t.after(async () => {
        const closed = once(server, 'close');
        server.close();
        await closed;
    });

    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address === 'object');

    const baseURL = `http://127.0.0.1:${address.port}`;

    // Bạn viết phần fetch và assert status ở đây.
    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: '  Ăn trưa  ',
            amount: 45000
        })
    })

    assert.equal(postRes.status, 201)

    const expense: unknown = await postRes.json();

    //assert.ok(...) yêu cầu biểu thức bên trong phải đúng. Nếu sai, nó ném lỗi và bài kiểm tra thất bại.
    assert.ok(expense !== null && typeof expense === 'object' && 'id' in expense);

    const id = expense.id;
    assert.ok(typeof id === 'number' && Number.isInteger(id) && id > 0);

    t.after(async () => {
        await pool.query('DELETE FROM public.expenses WHERE id = $1', [id]);
    });

    const patchRes = await fetch(`${baseURL}/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 50000 }),
    })

    assert.equal(patchRes.status, 200)

    const updatedExpense: unknown = await patchRes.json()

    assert.deepEqual(updatedExpense, {
        id,
        description: 'Ăn trưa',
        amount: 50000,
    })

    const listRes = await fetch(`${baseURL}/expenses`)
    assert.equal(listRes.status, 200)

    const expenses: unknown = await listRes.json()
    assert.ok(Array.isArray(expenses))

    const savedExpense = expenses.find(item => item?.id === id)
    assert.deepEqual(savedExpense, updatedExpense)
});

test('PATCH /expenses/:id từ chối số tiền âm và giữ nguyên khoản chi', async (t) => {
    const server = app.listen(0, '127.0.0.1');

    t.after(async () => {
        const closed = once(server, 'close');
        server.close();
        await closed;
    });

    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address === 'object');

    const baseURL = `http://127.0.0.1:${address.port}`;

    // Bạn viết phần fetch và assert status ở đây.
    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: '  Ăn trưa  ',
            amount: 45000
        })
    })

    assert.equal(postRes.status, 201)

    const expense: unknown = await postRes.json();

    //assert.ok(...) yêu cầu biểu thức bên trong phải đúng. Nếu sai, nó ném lỗi và bài kiểm tra thất bại.
    assert.ok(expense !== null && typeof expense === 'object' && 'id' in expense);

    const id = expense.id;
    assert.ok(typeof id === 'number' && Number.isInteger(id) && id > 0);

    t.after(async () => {
        await pool.query('DELETE FROM public.expenses WHERE id = $1', [id]);
    });

    const patchRes = await fetch(`${baseURL}/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: -50000 }),
    })

    assert.equal(patchRes.status, 400)

    const errorBody: unknown = await patchRes.json()

    assert.deepEqual(errorBody, {
        message: 'Invalid amount'
    })

    const listRes = await fetch(`${baseURL}/expenses`)
    assert.equal(listRes.status, 200)

    const expenses: unknown = await listRes.json()
    assert.ok(Array.isArray(expenses))

    const savedExpense = expenses.find(item => item?.id === id)
    assert.deepEqual(savedExpense, expense)
});

test('DELETE /expenses/:id xóa khoản chi đã tạo', async (t) => {
    const server = app.listen(0, '127.0.0.1')

    t.after(async () => {
        const closed = once(server, 'close')
        server.close()
        await closed
    })

    await once(server, 'listening')
    const address = server.address()
    assert.ok(address && typeof address === 'object')

    const baseURL = `http://127.0.0.1:${address.port}`

    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: 'Ăn trưa',
            amount: 45000
        })
    })

    assert.equal(postRes.status, 201)

    const expense: unknown = await postRes.json();

    assert.ok(expense !== null && typeof expense === 'object' && 'id' in expense);

    const id = expense.id;
    assert.ok(typeof id === 'number' && Number.isInteger(id) && id > 0);

    t.after(async () => {
        await pool.query(
            'DELETE FROM public.expenses WHERE id = $1', [id]
        )
    })

    const deleteRes = await fetch(`${baseURL}/expenses/${id}`, {
        method: 'DELETE',
    });

    assert.equal(deleteRes.status, 204);
    assert.equal(await deleteRes.text(), '');

    const listRes = await fetch(`${baseURL}/expenses`);
    assert.equal(listRes.status, 200);

    const expenses: unknown = await listRes.json();
    assert.ok(Array.isArray(expenses));

    const deletedExpense = expenses.find(item => item?.id === id);
    assert.equal(deletedExpense, undefined);

});

test('DELETE /expenses/:id trả 404 khi khoản chi đã bị xóa', async (t) => {
    const server = app.listen(0, '127.0.0.1')

    t.after(async () => {
        const closed = once(server, 'close')
        server.close()
        await closed
    })

    await once(server, 'listening')
    const address = server.address()
    assert.ok(address && typeof address === 'object')

    const baseURL = `http://127.0.0.1:${address.port}`

    const postRes = await fetch(`${baseURL}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            description: 'Ăn trưa',
            amount: 45000
        })
    })

    assert.equal(postRes.status, 201)

    const expense: unknown = await postRes.json();

    assert.ok(expense !== null && typeof expense === 'object' && 'id' in expense);

    const id = expense.id;
    assert.ok(typeof id === 'number' && Number.isInteger(id) && id > 0);

    t.after(async () => {
        await pool.query(
            'DELETE FROM public.expenses WHERE id = $1', [id]
        )
    })

    const deleteRes = await fetch(`${baseURL}/expenses/${id}`, {
        method: 'DELETE',
    });

    assert.equal(deleteRes.status, 204);
    assert.equal(await deleteRes.text(), '');

    const listRes = await fetch(`${baseURL}/expenses`);
    assert.equal(listRes.status, 200);

    const expenses: unknown = await listRes.json();
    assert.ok(Array.isArray(expenses));

    const deletedExpense = expenses.find(item => item?.id === id);
    assert.equal(deletedExpense, undefined);

    const secondDeleteRes = await fetch(`${baseURL}/expenses/${id}`, {
        method: 'DELETE',
    });

    assert.equal(secondDeleteRes.status, 404);

    const errorBody: unknown = await secondDeleteRes.json();

    assert.deepEqual(errorBody, {
        message: 'Expense not found',
    });

});

after(async () => {
    await pool.end();
});