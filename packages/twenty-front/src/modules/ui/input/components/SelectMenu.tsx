import { styled } from '@linaria/react';
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { isDefined } from 'twenty-shared/utils';
import { MOBILE_VIEWPORT, themeCssVariables } from 'twenty-ui/theme';

import { DropdownClickOutsideListenerExclusion } from '@/ui/layout/dropdown/components/DropdownClickOutsideListenerExclusion';
import { ParentClickOutsideIdContext } from '@/ui/utilities/pointer-event/contexts/ParentClickOutsideIdContext';

export type SelectMenuRow = {
  id: string;
  label: string;
  content: ReactNode;
  startContent?: ReactNode;
  contextualText?: string;
  description?: string | null;
  disabled?: boolean;
  isSelected: boolean;
  hasSeparatorAfter?: boolean;
  keepOpenOnChoose?: boolean;
};

type SelectMenuProps = {
  anchorRef: RefObject<HTMLElement | null>;
  menuRef: RefObject<HTMLDivElement | null>;
  rows: SelectMenuRow[];
  onChoose: (row: SelectMenuRow) => void;
  onClose: () => void;
  ariaLabel: string;
  width: number | 'anchor';
  sideOffset: number;
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
  };
  emptyText: string;
};

const GAP = 4;
const EDGE = 8;
const MAX_HEIGHT = 320;
const TYPEAHEAD_RESET_MS = 700;

const StyledMenu = styled.div`
  background: ${themeCssVariables.background.primary};
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.md};
  box-shadow: ${themeCssVariables.boxShadow.strong};
  box-sizing: border-box;
  color: ${themeCssVariables.font.color.primary};
  display: flex;
  flex-direction: column;
  font-family: ${themeCssVariables.font.family};
  font-size: ${themeCssVariables.font.size.md};
  outline: none;
  overflow: hidden;
  position: fixed;
  z-index: 2147480001;

  &[data-sheet] {
    border-radius: 16px;
  }
`;

const StyledSearch = styled.input`
  background: transparent;
  border: 0;
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  box-sizing: border-box;
  color: ${themeCssVariables.font.color.primary};
  flex: none;
  font-family: inherit;
  font-size: ${themeCssVariables.font.size.md};
  height: 36px;
  outline: none;
  padding: 0 ${themeCssVariables.spacing[3]};
  width: 100%;

  &::placeholder {
    color: ${themeCssVariables.font.color.light};
  }

  @media (max-width: ${MOBILE_VIEWPORT}px) {
    font-size: 16px;
    height: 48px;
  }
`;

const StyledRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: ${themeCssVariables.spacing[1]};
`;

const StyledRow = styled.div`
  align-items: center;
  border-radius: ${themeCssVariables.border.radius.sm};
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  flex: none;
  gap: ${themeCssVariables.spacing[2]};
  min-height: 32px;
  padding: 0 ${themeCssVariables.spacing[2]};
  user-select: none;

  &[data-active] {
    background: ${themeCssVariables.background.transparent.light};
  }

  &[aria-selected='true'] {
    font-weight: ${themeCssVariables.font.weight.medium};
  }

  &[aria-disabled='true'] {
    color: ${themeCssVariables.font.color.light};
    cursor: default;
  }

  [data-sheet] & {
    font-size: 16px;
    min-height: 48px;
    padding: 0 ${themeCssVariables.spacing[3]};
  }
`;

const StyledRowLabel = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledRowStart = styled.span`
  align-items: center;
  display: inline-flex;
  flex: none;
  gap: ${themeCssVariables.spacing[1]};

  &:empty {
    display: none;
  }
`;

const StyledContextualText = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  flex: none;
  font-weight: ${themeCssVariables.font.weight.regular};
  max-width: 50%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledSeparator = styled.div`
  background: ${themeCssVariables.border.color.light};
  flex: none;
  height: 1px;
  margin: ${themeCssVariables.spacing[1]} 0;
`;

const StyledEmpty = styled.div`
  color: ${themeCssVariables.font.color.tertiary};
  padding: ${themeCssVariables.spacing[2]};
`;

const CheckMark = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flex: 'none' }}
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

// A pop-up opened inside another pop-up has to live inside it: the outer one makes the rest of the page inert
// and would read a press anywhere else as a press outside.
const getPortalContainer = (anchor: HTMLElement | null) =>
  anchor?.closest<HTMLElement>('[data-dropdown-content]') ??
  anchor?.closest<HTMLElement>('[role="dialog"]') ??
  document.body;

// The list of a dropdown: under its control on a desktop (above when there is no room), a sheet at the bottom of
// the screen on a phone. Arrow keys, Home, End, Enter, Escape and typing a name all work.
export const SelectMenu = ({
  anchorRef,
  menuRef,
  rows,
  onChoose,
  onClose,
  ariaLabel,
  width,
  sideOffset,
  search,
  emptyText,
}: SelectMenuProps) => {
  const parentClickOutsideId = useContext(ParentClickOutsideIdContext);
  const rowsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typeaheadRef = useRef({ text: '', at: 0 });
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      rows.findIndex((row) => row.isSelected && row.disabled !== true),
    ),
  );
  const [portalContainer] = useState(() =>
    getPortalContainer(anchorRef.current),
  );
  const isSheet =
    typeof window.matchMedia === 'function' &&
    window.matchMedia(`(max-width: ${MOBILE_VIEWPORT}px)`).matches;
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, rows.length - 1));

  const place = () => {
    const menu = menuRef.current;
    const anchor = anchorRef.current;

    if (menu === null || anchor === null) {
      return;
    }

    const anchorRect = anchor.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Phones draw the page enlarged (zoom), so a size written in CSS comes out bigger on screen.
    // Measure that factor once and write every size divided by it.
    menu.style.maxHeight = '';
    menu.style.width = '100px';
    const scale = menu.getBoundingClientRect().width / 100 || 1;
    const setWidth = (onScreen: number) => {
      menu.style.width = `${onScreen / scale}px`;
    };
    const setMaxHeight = (onScreen: number) => {
      menu.style.maxHeight = `${onScreen / scale}px`;
    };
    const heightOnScreen = () => menu.getBoundingClientRect().height;

    let left: number;
    let top: number;

    if (isSheet) {
      setWidth(viewportWidth - EDGE * 2);
      setMaxHeight(Math.round(viewportHeight * 0.7));
      left = EDGE;
      top = viewportHeight - heightOnScreen() - EDGE;
    } else {
      const menuWidth = Math.min(
        width === 'anchor' ? anchorRect.width : Math.max(width, 120),
        viewportWidth - EDGE * 2,
      );
      setWidth(menuWidth);

      const roomBelow = viewportHeight - anchorRect.bottom - GAP - EDGE;
      const roomAbove = anchorRect.top - GAP - EDGE;
      const wanted = Math.min(menu.scrollHeight * scale + 2, MAX_HEIGHT);
      const opensUp =
        roomBelow < Math.min(wanted, 160) && roomAbove > roomBelow;

      setMaxHeight(
        Math.max(96, Math.min(MAX_HEIGHT, opensUp ? roomAbove : roomBelow)),
      );
      left = Math.max(
        EDGE,
        Math.min(anchorRect.left, viewportWidth - menuWidth - EDGE),
      );
      top = opensUp
        ? anchorRect.top - GAP - sideOffset - heightOnScreen()
        : anchorRect.bottom + GAP + sideOffset;
    }

    menu.style.left = `${left / scale}px`;
    menu.style.top = `${top / scale}px`;

    // Inside a moved (transformed) pop-up, "fixed" is measured from that pop-up and not from the screen:
    // measure where the menu really landed and take the difference out.
    const landed = menu.getBoundingClientRect();
    const offLeft = left - landed.left;
    const offTop = top - landed.top;

    if (Math.abs(offLeft) > 0.5 || Math.abs(offTop) > 0.5) {
      menu.style.left = `${(left + offLeft) / scale}px`;
      menu.style.top = `${(top + offTop) / scale}px`;
    }

    menu.style.visibility = 'visible';
  };

  useLayoutEffect(() => {
    place();
  });

  useEffect(() => {
    (searchRef.current ?? menuRef.current)?.focus({ preventScroll: true });

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target;

      if (
        target instanceof Node &&
        (menuRef.current?.contains(target) === true ||
          anchorRef.current?.contains(target) === true)
      ) {
        return;
      }

      onClose();
    };
    const handleMove = (event: Event) => {
      if (
        event.target instanceof Node &&
        menuRef.current?.contains(event.target) === true
      ) {
        return;
      }

      place();
    };

    document.addEventListener('mousedown', handlePointerDown, true);
    window.addEventListener('resize', handleMove);
    window.addEventListener('scroll', handleMove, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown, true);
      window.removeEventListener('resize', handleMove);
      window.removeEventListener('scroll', handleMove, true);
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    rowsRef.current
      ?.querySelector<HTMLElement>('[data-active]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [safeActiveIndex, rows.length]);

  const moveActive = (from: number, step: 1 | -1) => {
    let next = from;

    for (let tries = 0; tries < rows.length; tries += 1) {
      next = Math.max(0, Math.min(rows.length - 1, next + step));

      if (rows[next]?.disabled !== true) {
        setActiveIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key } = event;
    const isTypingInSearch = event.target === searchRef.current;

    if (key === 'Escape' || key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }

    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      moveActive(safeActiveIndex, key === 'ArrowDown' ? 1 : -1);
      return;
    }

    if ((key === 'Home' || key === 'End') && !isTypingInSearch) {
      event.preventDefault();
      event.stopPropagation();
      moveActive(key === 'Home' ? -1 : rows.length, key === 'Home' ? 1 : -1);
      return;
    }

    if (key === 'Enter' || (key === ' ' && !isTypingInSearch)) {
      event.preventDefault();
      event.stopPropagation();

      const row = rows[safeActiveIndex];

      if (isDefined(row) && row.disabled !== true) {
        onChoose(row);
      }
      return;
    }

    // Everything typed here stays here: the page's own shortcuts must not fire behind an open list
    event.stopPropagation();

    if (isTypingInSearch || key.length !== 1 || event.metaKey || event.ctrlKey) {
      return;
    }

    const now = Date.now();
    const text =
      (now - typeaheadRef.current.at < TYPEAHEAD_RESET_MS
        ? typeaheadRef.current.text
        : '') + key.toLowerCase();

    typeaheadRef.current = { text, at: now };

    const match = rows.findIndex(
      (row) =>
        row.disabled !== true && row.label.toLowerCase().startsWith(text),
    );

    if (match >= 0) {
      setActiveIndex(match);
    }
  };

  return createPortal(
    <StyledMenu
      ref={menuRef}
      role="dialog"
      aria-label={ariaLabel}
      tabIndex={-1}
      data-sheet={isSheet || undefined}
      data-select-menu=""
      data-click-outside-id={parentClickOutsideId}
      style={{ visibility: 'hidden', left: 0, top: 0 }}
      onKeyDown={handleKeyDown}
    >
      <DropdownClickOutsideListenerExclusion>
        {isDefined(search) && (
          <StyledSearch
            ref={searchRef}
            type="text"
            value={search.value}
            placeholder={search.placeholder}
            aria-label={search.placeholder}
            onChange={(event) => {
              search.onChange(event.target.value);
              setActiveIndex(0);
            }}
          />
        )}
        <StyledRows ref={rowsRef} role="listbox" aria-label={ariaLabel}>
          {rows.length === 0 && <StyledEmpty>{emptyText}</StyledEmpty>}
          {rows.map((row, rowIndex) => (
            <div key={row.id} style={{ display: 'contents' }}>
              <StyledRow
                role="option"
                aria-selected={row.isSelected}
                aria-disabled={row.disabled === true || undefined}
                data-active={rowIndex === safeActiveIndex ? '' : undefined}
                title={row.description ?? undefined}
                onMouseEnter={() => {
                  if (row.disabled !== true) {
                    setActiveIndex(rowIndex);
                  }
                }}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (row.disabled !== true) {
                    onChoose(row);
                  }
                }}
              >
                <StyledRowStart>{row.startContent}</StyledRowStart>
                <StyledRowLabel>{row.content}</StyledRowLabel>
                {isDefined(row.contextualText) && (
                  <StyledContextualText>
                    {row.contextualText}
                  </StyledContextualText>
                )}
                {row.isSelected && <CheckMark />}
              </StyledRow>
              {row.hasSeparatorAfter === true && <StyledSeparator />}
            </div>
          ))}
        </StyledRows>
      </DropdownClickOutsideListenerExclusion>
    </StyledMenu>,
    portalContainer,
  );
};
