export const metadata = { title: 'Admin', robots: { index: false } };

export default function L({ children }) {
  return (
    <div className="wrap" style={{ padding: '32px 20px' }}>
      <style dangerouslySetInnerHTML={{ __html: `body { padding-top: 0 !important; background: #F6F6F3; }` }} />
      {children}
    </div>
  );
}
