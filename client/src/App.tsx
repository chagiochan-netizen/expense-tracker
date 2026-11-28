import { useEffect, useState } from 'react';

type Expense = {
  id: number;
  description: string;
  amount: number;
};

export default function App() {
  const [description, setDescription] = useState('');
  const [amountText, setAmountText] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editAmountText, setEditAmountText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBusy = isSubmitting || savingId !== null || deletingId !== null;
  const [loadError, setLoadError] = useState('');

  const [searchText, setSearchText] = useState('');

  const searchTerm = searchText.trim().toLowerCase();

  const filteredExpenses = expenses.filter(expense =>
    expense.description.toLowerCase().includes(searchTerm)
  );

  const expenseCount = filteredExpenses.length;

  const totalAmount = filteredExpenses.reduce((total, expense) => {
    return total + expense.amount;
  }, 0);

  useEffect(() => {
    let ignore = false;

    async function loadExpenses() {
      try {
        const response = await fetch('/expenses');

        if (!response.ok) {
          throw new Error(`GET /expenses trả ${response.status}`);
        }

        const savedExpenses: Expense[] = await response.json();
        if (!ignore) setExpenses(savedExpenses);
      } catch (error) {
        if (!ignore) {
          console.error('Không tải được danh sách', error);
          setLoadError('Không tải được danh sách khoản chi. Hãy tải lại trang.');
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadExpenses();

    return () => {
      ignore = true;
    };
  }, []);

  async function saveExpenseAmount(id: number) {
    if (savingId !== null || deletingId !== null) return;

    setSavingId(id);
    setErrorMessage('');

    try {
      const response = await fetch(`/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(editAmountText) }),
      });

      if (!response.ok) {
        setErrorMessage(`Không lưu được khoản chi. Mã lỗi ${response.status}.`);
        return;
      }

      const updatedExpense: Expense = await response.json();

      setExpenses(current =>
        current.map(expense => expense.id === id ? updatedExpense : expense)
      );

      setEditingId(current => current === id ? null : current);
    } catch (error) {
      console.error(error);
      setErrorMessage('Không lưu được khoản chi. Hãy thử lại.');
    } finally {
      setSavingId(null);
    }
  }

  async function deleteExpense(id: number) {
    if (deletingId !== null || savingId !== null) return;

    setDeletingId(id);
    setErrorMessage('');

    try {
      const response = await fetch(`/expenses/${id}`, {
        method: 'DELETE',
      });

      if (response.status !== 204) {
        setErrorMessage(
          `Không xóa được khoản chi. Mã lỗi ${response.status}.`
        );
        return;
      }

      setExpenses(current =>
        current.filter(expense => expense.id !== id)
      );

      setEditingId(current => current === id ? null : current);
    } catch (error) {
      console.error(error);
      setErrorMessage('Không kết nối được máy chủ. Hãy thử lại.');
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main>
      <h1>Expense Tracker</h1>

      {errorMessage && (
        <p role="alert">{errorMessage}</p>
      )}

      <form onSubmit={async (event) => {
        event.preventDefault();

        if (isLoading || isBusy) return;

        setIsSubmitting(true);
        setErrorMessage('');

        try {
          const response = await fetch('/expenses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              description,
              amount: Number(amountText)
            })
          });

          if (!response.ok) {
            setErrorMessage(`Không thêm được khoản chi. Mã lỗi ${response.status}.`);
            return;
          }

          const expense: Expense = await response.json();
          setExpenses(current => [expense, ...current]);
        } catch (error) {
          console.error('Không gửi được yêu cầu', error);
          setErrorMessage('Không thêm được khoản chi. Hãy thử lại.');
        } finally {
          setIsSubmitting(false);
        }
      }}>
        <label>
          Mô tả
          <input
            value={description}
            onChange={event => setDescription(event.target.value)}
          />
        </label>

        <label>
          Số tiền (VND)
          <input
            type="number"
            value={amountText}
            onChange={event => setAmountText(event.target.value)}
          />
        </label>

        <button type="submit" disabled={isLoading || isBusy}>
          {isSubmitting ? 'Đang thêm...' : 'Thêm khoản chi'}
        </button>

      </form>

      <label>
        Tìm theo mô tả
        <input
          type="search"
          value={searchText}
          onChange={event => setSearchText(event.target.value)}
        />
      </label>

      {isLoading && <p>Đang tải danh sách...</p>}

      {loadError && <p role="alert">{loadError}</p>}

      {!isLoading && !loadError && expenses.length === 0 && (
        <p>Chưa có khoản chi nào.</p>
      )}

      {!isLoading && !loadError && expenses.length > 0 && filteredExpenses.length === 0 && (
        <p>Không tìm thấy khoản chi phù hợp.</p>
      )}

      {!isLoading && !loadError && (
        <p>
          Đang hiển thị {expenseCount} khoản chi ·
          Tổng {totalAmount.toLocaleString('vi-VN')} đ
        </p>
      )}

      <ul>
        {filteredExpenses.map(expense => (
          <li key={expense.id}>
            {expense.description} — {expense.amount} đ
            <button
              type="button"
              disabled={savingId !== null || deletingId !== null}
              onClick={() => {
                setEditingId(expense.id);
                setEditAmountText(String(expense.amount));
              }}>
              Sửa
            </button>

            <button
              type="button"
              disabled={savingId !== null || deletingId !== null}
              onClick={() => deleteExpense(expense.id)}
            >
              {deletingId === expense.id ? 'Đang xóa...' : 'Xóa'}
            </button>

            {editingId === expense.id && (
              <>
                <input
                  type="number"
                  aria-label="Số tiền mới"
                  disabled={savingId !== null || deletingId !== null}
                  value={editAmountText}
                  onChange={e => setEditAmountText(e.target.value)}
                />
                <button
                  type="button"
                  disabled={savingId !== null || deletingId !== null}
                  onClick={() => saveExpenseAmount(expense.id)}
                >
                  {savingId === expense.id ? 'Đang lưu...' : 'Lưu'}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}