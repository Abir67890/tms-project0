export function Card({ className = "", children }) {
  return <div className={`rounded-2xl border p-4 ${className}`}>{children}</div>;
}

export function CardContent({ className = "", children }) {
  return <div className={className}>{children}</div>;
}

export function Button({ className = "", children, ...props }) {
  return (
    <button className={`px-4 py-2 rounded bg-black text-white ${className}`} {...props}>
      {children}
    </button>
  );
} 
