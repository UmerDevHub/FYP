// tone: neutral, pass, info, warn, fail or brand (app/workspace.css)
export default function IconTile({ Icon, tone = 'neutral', className = 'size-8' }) {
  return (
    <span aria-hidden="true" data-tone={tone} className={`ws-tile ${className}`}>
      <Icon weight="fill" className="size-[62%]" />
    </span>
  );
}
