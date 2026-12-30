import { MobileNavigationBarScrollEffect } from '@/navigation/components/MobileNavigationBarScrollEffect';
import { useMobileNavigationBarItems } from '@/navigation/hooks/useMobileNavigationBarItems';
import { isMobileNavigationBarVisibleState } from '@/navigation/states/isMobileNavigationBarVisibleState';
import { isSidePanelOpenedState } from '@/side-panel/states/isSidePanelOpenedState';
import { StyledNavigationDrawerAttentionDot } from '@/navigation/components/StyledNavigationDrawerAttentionDot';
import { RootStackingContextZIndices } from '@/ui/layout/constants/RootStackingContextZIndices';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { css } from '@linaria/core';
import { styled } from '@linaria/react';
import { useLocation } from 'react-router-dom';
import { INBOX_ATTENTION_LEVEL } from 'twenty-shared/ai';
import { themeCssVariables } from 'twenty-ui/theme';
import { isAiChatPath } from '~/utils/isAiChatPath';

// A tab bar, as in a phone app: full width, each tab an icon over its name.
const StyledFloatingContainer = styled.div`
  bottom: 0;
  left: 0;
  pointer-events: none;
  position: absolute;
  right: 0;
  z-index: ${RootStackingContextZIndices.MobileNavigationBar};

  @media print {
    display: none;
  }
`;

const StyledNavigationBar = styled.nav`
  background: ${themeCssVariables.background.primary};
  border-top: 1px solid ${themeCssVariables.border.color.medium};
  box-sizing: border-box;
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  padding: ${themeCssVariables.spacing[1]} ${themeCssVariables.spacing[2]};
  padding-bottom: calc(
    ${themeCssVariables.spacing[1]} + env(safe-area-inset-bottom, 0px)
  );
  pointer-events: auto;
  transition:
    opacity calc(${themeCssVariables.animation.duration.normal} * 1s) ease,
    transform calc(${themeCssVariables.animation.duration.normal} * 1s) ease,
    visibility calc(${themeCssVariables.animation.duration.normal} * 1s);

  &[data-hidden] {
    opacity: 0;
    pointer-events: none;
    transform: translateY(100%);
    visibility: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const StyledTab = styled.button`
  align-items: center;
  appearance: none;
  background: none;
  border: 0;
  border-radius: ${themeCssVariables.border.radius.md};
  color: ${themeCssVariables.font.color.secondary};
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-family: ${themeCssVariables.font.family};
  font-size: 11px;
  font-weight: ${themeCssVariables.font.weight.regular};
  gap: 2px;
  height: 48px;
  justify-content: center;
  line-height: 14px;
  min-width: 0;
  padding: 0 ${themeCssVariables.spacing[1]};

  &[aria-current='page'] {
    color: ${themeCssVariables.font.color.primary};
    font-weight: ${themeCssVariables.font.weight.medium};
  }

  &:focus-visible {
    outline: 2px solid ${themeCssVariables.font.color.primary};
    outline-offset: -2px;
  }
`;

const StyledTabLabel = styled.span`
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledIconContainer = styled.span`
  display: flex;
  position: relative;
`;

const navigationIconClassName = css`
  block-size: 22px;
  inline-size: 22px;
`;

export const MobileNavigationBar = () => {
  const { pathname } = useLocation();
  const isSidePanelOpened = useAtomStateValue(isSidePanelOpenedState);
  const isMobileNavigationBarVisible = useAtomStateValue(
    isMobileNavigationBarVisibleState,
  );
  const { items, activeItemName } = useMobileNavigationBarItems();

  // The chat page keeps the keyboard up and carries its own close button.
  const isHidden =
    isSidePanelOpened ||
    !isMobileNavigationBarVisible ||
    isAiChatPath(pathname);

  return (
    <>
      <MobileNavigationBarScrollEffect />
      <StyledFloatingContainer>
        <StyledNavigationBar
          data-hidden={isHidden ? '' : undefined}
          aria-hidden={isHidden}
          inert={isHidden || undefined}
        >
          {items.map(
            ({
              Icon,
              name,
              label,
              onClick,
              attentionLevel = INBOX_ATTENTION_LEVEL.NONE,
            }) => (
              <StyledTab
                key={name}
                type="button"
                aria-current={activeItemName === name ? 'page' : undefined}
                onClick={onClick}
                tabIndex={isHidden ? -1 : 0}
              >
                <StyledIconContainer>
                  <Icon className={navigationIconClassName} aria-hidden />
                  {attentionLevel !== INBOX_ATTENTION_LEVEL.NONE && (
                    <StyledNavigationDrawerAttentionDot
                      data-attention-level={attentionLevel}
                      aria-hidden
                    />
                  )}
                </StyledIconContainer>
                <StyledTabLabel>{label}</StyledTabLabel>
              </StyledTab>
            ),
          )}
        </StyledNavigationBar>
      </StyledFloatingContainer>
    </>
  );
};
