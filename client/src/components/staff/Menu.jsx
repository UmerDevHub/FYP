import { CheckIcon, DotsThreeIcon } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

const GAP = 4;
const STEPS = { ArrowDown: 1, ArrowUp: -1 };

// items: [{ label, to }] for a link or [{ label, onSelect, isDanger, isChosen }] for an action
export default function Menu({ label, button, buttonClassName, header, items, align = 'right' }) {
  const id = useId();
  const opener = useRef(null);
  const list = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  function place() {
    const box = opener.current.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = list.current;
    const fitsUnder = box.bottom + GAP + height < window.innerHeight;
    const left = align === 'right' ? box.right - width : box.left;
    list.current.style.left = `${Math.max(8, left)}px`;
    list.current.style.top = `${fitsUnder ? box.bottom + GAP : box.top - GAP - height}px`;
  }

  function handleToggle(event) {
    const opened = event.newState === 'open';
    setIsOpen(opened);
    if (opened) {
      place();
      list.current.querySelector('a, button').focus({ preventScroll: true });
    }
  }

  // The list does not travel with the page, so scrolling closes it.
  useEffect(() => {
    if (!isOpen) return undefined;
    const close = (event) => {
      if (!list.current?.contains(event.target)) list.current?.hidePopover();
    };
    window.addEventListener('scroll', close, { capture: true, passive: true });
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, { capture: true });
      window.removeEventListener('resize', close);
    };
  }, [isOpen]);

  function handleKeys(event) {
    if (!STEPS[event.key]) return;
    event.preventDefault();
    const choices = [...list.current.querySelectorAll('a, button')];
    const next = choices.indexOf(document.activeElement) + STEPS[event.key];
    choices.at(next % choices.length).focus();
  }

  function select(item) {
    list.current.hidePopover();
    item.onSelect?.();
  }

  return (
    <>
      <button
        ref={opener}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        popoverTarget={id}
        className={buttonClassName}
      >
        {button}
      </button>
      <div
        ref={list}
        id={id}
        popover="auto"
        onToggle={handleToggle}
        onKeyDown={handleKeys}
        className="fixed inset-auto m-0 max-h-[70dvh] min-w-44 overflow-y-auto rounded-[14px] bg-(--ws-float) p-1.5 text-left whitespace-normal text-ink shadow-[var(--ws-shadow)]"
      >
        {header}
        {items.map((item) =>
          item.to ? (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => select(item)}
              className="ws-menu-item"
            >
              {item.label}
            </Link>
          ) : (
            <button
              key={item.label}
              type="button"
              onClick={() => select(item)}
              aria-current={item.isChosen ? 'true' : undefined}
              className={`ws-menu-item ${item.isDanger ? 'text-fail!' : ''}`}
            >
              {item.label}
              {item.isChosen && (
                <CheckIcon aria-hidden="true" weight="bold" className="size-4 shrink-0" />
              )}
            </button>
          ),
        )}
      </div>
    </>
  );
}

export function RowMenu({ label, items }) {
  return (
    <Menu
      label={label}
      items={items}
      buttonClassName="ws-icon-button"
      button={<DotsThreeIcon aria-hidden="true" weight="bold" className="size-5" />}
    />
  );
}
