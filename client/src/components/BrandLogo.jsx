import logoDark from '../assets/ak-motors-logo-dark.png';
import logoLight from '../assets/ak-motors-logo-light.png';

// Shared AK Motors brand logo: dark ink on light surfaces, light ink on dark surfaces.
export default function BrandLogo({ tone = 'light', className = 'h-11 w-auto' }) {
  const src = tone === 'dark' ? logoDark : logoLight;

  return (
    <img
      src={src}
      alt="AK Motors"
      width={1012}
      height={436}
      decoding="async"
      className={`block object-contain select-none ${className}`}
    />
  );
}
