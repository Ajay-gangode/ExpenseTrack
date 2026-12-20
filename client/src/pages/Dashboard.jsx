import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from '../components/Header.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import SpendingOverview from '../components/SpendingOverview.jsx';
import TransactionFilters from '../components/TransactionFilters.jsx';
import TransactionList from '../components/TransactionList.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Toast from '../components/Toast.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { EMPTY_FILTERS } from '../utils/constants.js';
import {
  createTransaction,
  deleteTransaction,
  getSummary,
  getTransactions,
  updateTransaction,
} from '../services/transactionService.js';

export default function Dashboard() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 300);

  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [listError, setListError] = useState('');
  const [summaryError, setSummaryError] = useState('');

  const [formState, setFormState] = useState(null); // null (closed) or { transaction: object | null }
  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);
  const [toast, setToast] = useState(null);

  // Request counters make sure a slow, older response can never overwrite a newer one.
  const listRequest = useRef(0);
  const summaryRequest = useRef(0);

  const query = useMemo(
    () => ({
      type: filters.type,
      category: filters.category,
      from: filters.from,
      to: filters.to,
      search: debouncedSearch.trim(),
    }),
    [filters.type, filters.category, filters.from, filters.to, debouncedSearch]
  );

  const loadTransactions = useCallback(async () => {
    const id = ++listRequest.current;
    setListLoading(true);
    setListError('');
    try {
      const data = await getTransactions(query);
      if (id !== listRequest.current) return;
      setTransactions(data);
      setHasLoaded(true);
    } catch (err) {
      if (id !== listRequest.current) return;
      setListError(err.message);
      setHasLoaded(false);
    } finally {
      if (id === listRequest.current) setListLoading(false);
    }
  }, [query]);

  const loadSummary = useCallback(async () => {
    const id = ++summaryRequest.current;
    setSummaryLoading(true);
    setSummaryError('');
    try {
      const data = await getSummary();
      if (id === summaryRequest.current) setSummary(data);
    } catch (err) {
      if (id === summaryRequest.current) setSummaryError(err.message);
    } finally {
      if (id === summaryRequest.current) setSummaryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const refreshAll = () => Promise.all([loadTransactions(), loadSummary()]);
  const showToast = (kind, message) => setToast({ kind, message, id: Date.now() });
  const dismissToast = useCallback(() => setToast(null), []);

  const handleSave = async (data) => {
    const editing = formState?.transaction;
    // If this throws, the form stays open and shows the error.
    if (editing) await updateTransaction(editing._id, data);
    else await createTransaction(data);

    setFormState(null);
    showToast('success', editing ? 'Transaction updated' : 'Transaction added');
    await refreshAll(); // totals and list reflect what the API has actually saved
  };

  const confirmDelete = async () => {
    setDeletePending(true);
    try {
      await deleteTransaction(deleting._id);
      setDeleting(null);
      showToast('success', 'Transaction deleted');
      await refreshAll();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setDeletePending(false);
    }
  };

  const hasFilters = Object.values(filters).some(Boolean);

  const renderTransactions = () => {
    if (listError) return <ErrorState message={listError} onRetry={refreshAll} />;
    if (listLoading && !hasLoaded) return <LoadingState />;

    if (transactions.length === 0) {
      return hasFilters ? (
        <EmptyState
          title="No matching transactions"
          message="Try a different search or clear the filters."
          actionLabel="Clear filters"
          onAction={() => setFilters({ ...EMPTY_FILTERS })}
        />
      ) : (
        <EmptyState
          title="No transactions yet"
          message="Add your first income or expense to start tracking."
          actionLabel="+ Add transaction"
          onAction={() => setFormState({ transaction: null })}
        />
      );
    }

    return (
      <div className={listLoading ? 'is-refreshing' : undefined}>
        <TransactionList
          transactions={transactions}
          onEdit={(transaction) => setFormState({ transaction })}
          onDelete={setDeleting}
        />
      </div>
    );
  };

  return (
    <>
      <Header onAdd={() => setFormState({ transaction: null })} />

      {summaryError && !listError && (
        <div className="alert alert-error" role="alert">
          Could not load totals: {summaryError}{' '}
          <button type="button" className="link-btn" onClick={loadSummary}>
            Retry
          </button>
        </div>
      )}

      <SummaryCards summary={summary} loading={summaryLoading} />
      <SpendingOverview categories={summary?.expenseByCategory} totalExpenses={summary?.totalExpenses} />

      <section className="card transactions" aria-label="Transactions">
        <div className="section-head">
          <h2 className="section-title">Transactions</h2>
          {hasLoaded && !listError && (
            <span className="muted small">
              {transactions.length} {transactions.length === 1 ? 'result' : 'results'}
            </span>
          )}
        </div>
        <TransactionFilters filters={filters} onChange={setFilters} />
        {renderTransactions()}
      </section>

      {formState && (
        <TransactionForm
          transaction={formState.transaction}
          onSubmit={handleSave}
          onCancel={() => setFormState(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          transaction={deleting}
          pending={deletePending}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
