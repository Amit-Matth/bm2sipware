import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr-in">
        <div>
          <b className="logo">BM2 Sipware</b>
          <p>Bringing Creativity, Personalization, and Happiness Together to Make Every Gift Truly Special.</p>
        </div>
        <div>
          <h4>Shop Niches</h4>
          <Link href="/shop?niche=Roots">Roots</Link>
          <Link href="/shop?niche=Wealth">Wealth</Link>
          <Link href="/shop?niche=Relationships">Relationships</Link>
          <Link href="/shop?niche=Technology">Technology</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link href="/contact">Contact</Link>
          <Link href="/custom-print">Custom Prints</Link>
          <Link href="/policy/shipping">Shipping Policy</Link>
          <Link href="/policy/returns">Returns &amp; Refunds</Link>
        </div>
        <div>
          <h4>Legal</h4>
          <Link href="/policy/privacy">Privacy Policy</Link>
          <Link href="/policy/terms">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
