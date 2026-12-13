// Once faded each section in as it scrolled into view. The home page now keeps its motion to one
// moment, the hero slides, so content simply shows. The wrapper stays so pages need no change.
export default function ScrollReveal({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}
