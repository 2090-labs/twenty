import { SidePanelRouter } from '@/side-panel/components/SidePanelRouter';
import { SidePanelWidthEffect } from '@/side-panel/components/SidePanelWidthEffect';
import { SIDE_PANEL_CLICK_OUTSIDE_ID } from '@/side-panel/constants/SidePanelClickOutsideId';
import { useSidePanelCloseAnimationCompleteCleanup } from '@/side-panel/hooks/useSidePanelCloseAnimationCompleteCleanup';
import { useSidePanelMenu } from '@/side-panel/hooks/useSidePanelMenu';
import { isSidePanelClosingState } from '@/side-panel/states/isSidePanelClosingState';
import { isSidePanelOpenedState } from '@/side-panel/states/isSidePanelOpenedState';
import { isSidePanelShrinkingFromFullWidthState } from '@/side-panel/states/isSidePanelShrinkingFromFullWidthState';
import { RootStackingContextZIndices } from '@/ui/layout/constants/RootStackingContextZIndices';
import { DialogContainerContext } from '@/ui/layout/dialog/contexts/DialogContainerContext';
import { ParentClickOutsideIdContext } from '@/ui/utilities/pointer-event/contexts/ParentClickOutsideIdContext';
import { useAtomState } from '@/ui/utilities/state/jotai/hooks/useAtomState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { styled } from '@linaria/react';
import { useStore } from 'jotai';
import {
  type MouseEvent,
  type TransitionEvent,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { themeCssVariables } from 'twenty-ui/theme';

// The panel opens as a window in the middle of the page, over a dimmed
// backdrop, instead of a column at the side. It keeps its router, its
// click-outside id and its close cleanup, so everything that opens "in the
// side panel" opens here.
const StyledBackdrop = styled.div<{ isOpen: boolean }>`
  align-items: center;
  background: ${themeCssVariables.background.overlaySecondary};
  display: flex;
  inset: 0;
  justify-content: center;
  opacity: ${({ isOpen }) => (isOpen ? 1 : 0)};
  pointer-events: ${({ isOpen }) => (isOpen ? 'auto' : 'none')};
  position: fixed;
  transition:
    opacity calc(${themeCssVariables.animation.duration.normal} * 1s),
    visibility calc(${themeCssVariables.animation.duration.normal} * 1s);
  visibility: ${({ isOpen }) => (isOpen ? 'visible' : 'hidden')};
  z-index: ${RootStackingContextZIndices.SidePanel};
`;

const StyledWindow = styled.aside`
  background: ${themeCssVariables.background.primary};
  border-radius: ${themeCssVariables.border.radius.xl};
  box-shadow: ${themeCssVariables.boxShadow.strong};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  /* Viewport units do not shrink with the interface scale, so divide by it */
  height: min(880px, calc(100dvh / var(--t-zoom, 1) - 64px));
  overflow: hidden;
  position: relative;
  width: min(1040px, calc(100vw / var(--t-zoom, 1) - 96px));
`;

const StyledModalContainer = styled.div`
  height: 100%;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 1;
`;

export const SidePanelForDesktop = () => {
  const store = useStore();
  const isSidePanelOpened = useAtomStateValue(isSidePanelOpenedState);
  const { closeSidePanelMenu } = useSidePanelMenu();
  const { sidePanelCloseAnimationCompleteCleanup } =
    useSidePanelCloseAnimationCompleteCleanup();

  const [modalContainer, setModalContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const [shouldRenderContent, setShouldRenderContent] =
    useState(isSidePanelOpened);
  const [
    isSidePanelShrinkingFromFullWidth,
    setIsSidePanelShrinkingFromFullWidth,
  ] = useAtomState(isSidePanelShrinkingFromFullWidthState);

  // A window has no "shrink from full width" animation to wait for.
  useEffect(() => {
    if (isSidePanelShrinkingFromFullWidth) {
      setIsSidePanelShrinkingFromFullWidth(false);
    }
  }, [isSidePanelShrinkingFromFullWidth, setIsSidePanelShrinkingFromFullWidth]);

  const shouldShowContent = isSidePanelOpened || shouldRenderContent;

  if (isSidePanelOpened && !shouldRenderContent) {
    setShouldRenderContent(true);
  }

  const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || isSidePanelOpened) {
      return;
    }

    setShouldRenderContent(false);

    if (store.get(isSidePanelClosingState.atom)) {
      sidePanelCloseAnimationCompleteCleanup();
    }
  };

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      closeSidePanelMenu();
    }
  };

  const handleModalContainerRef = useCallback(
    (element: HTMLDivElement | null) => {
      setModalContainer(element);
    },
    [],
  );

  return (
    <>
      <SidePanelWidthEffect />
      <StyledBackdrop
        isOpen={isSidePanelOpened}
        onTransitionEnd={handleTransitionEnd}
        onMouseDown={handleBackdropMouseDown}
        data-side-panel=""
        data-click-outside-id={SIDE_PANEL_CLICK_OUTSIDE_ID}
      >
        <StyledWindow>
          <StyledModalContainer ref={handleModalContainerRef} />
          <DialogContainerContext.Provider
            value={{ container: modalContainer }}
          >
            <ParentClickOutsideIdContext.Provider
              value={SIDE_PANEL_CLICK_OUTSIDE_ID}
            >
              {shouldShowContent && <SidePanelRouter />}
            </ParentClickOutsideIdContext.Provider>
          </DialogContainerContext.Provider>
        </StyledWindow>
      </StyledBackdrop>
    </>
  );
};
