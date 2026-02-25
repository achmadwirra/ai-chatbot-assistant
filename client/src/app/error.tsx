'use client';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h2>Something went wrong!</h2>
            <p style={{ color: '#666', margin: '1rem 0' }}>
                {error.message || 'An unexpected error occurred.'}
            </p>
            <button
                onClick={reset}
                style={{
                    padding: '0.5rem 1.5rem',
                    backgroundColor: '#4F46E5',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    fontSize: '1rem',
                }}
            >
                Try again
            </button>
        </div>
    );
}
