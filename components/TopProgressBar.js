export default function TopProgressBar() {
  return null;
}

/*
function ProgressBarContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setLoading(false);
    setProgress(100);
    const timer = setTimeout(() => {
      setProgress(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleAnchorClick = (e) => {
      const target = e.currentTarget;
      const href = target.getAttribute('href');
      if (href && href.startsWith('/') && href !== pathname) {
        setLoading(true);
        setProgress(20);
        setTimeout(() => setProgress(65), 150);
        setTimeout(() => setProgress(85), 400);
      }
    };

    const links = document.querySelectorAll('a[href^="/"]');
    links.forEach((link) => link.addEventListener('click', handleAnchorClick));

    return () => {
      links.forEach((link) => link.removeEventListener('click', handleAnchorClick));
    };
  }, [pathname]);

  if (!loading && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        zIndex: 999999,
        pointerEvents: 'none',
        background: 'transparent'
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #ff7a59, var(--blue, #243c8f), #6a5cff)',
          boxShadow: '0 0 10px rgba(36, 60, 143, 0.5)',
          transition: progress === 100 ? 'width 0.2s ease, opacity 0.4s ease' : 'width 0.4s cubic-bezier(0.1, 0.7, 0.1, 1)',
          opacity: progress === 100 ? 0 : 1
        }}
      />
    </div>
  );
}

*/
