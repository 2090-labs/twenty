import { themeCssVariables } from 'twenty-ui/theme';
import { styled } from '@linaria/react';

type StyledDropdownButtonProps = {
  isUnfolded: boolean;
  isActive?: boolean;
  transparentBackground?: boolean;
};

// The current view reads as a black chip: it is the one thing in the row that says where you are.
export const StyledDropdownButtonContainer = styled.div<StyledDropdownButtonProps>`
  align-items: center;
  background: ${({ transparentBackground }) =>
    transparentBackground
      ? 'none'
      : themeCssVariables.background.primaryInverted};
  border-radius: ${themeCssVariables.border.radius.sm};
  box-sizing: border-box;
  color: ${({ transparentBackground }) =>
    transparentBackground
      ? themeCssVariables.font.color.secondary
      : themeCssVariables.font.color.inverted};
  cursor: pointer;
  display: flex;
  height: ${themeCssVariables.spacing[8]};
  max-width: 100%;
  min-width: 0;
  padding: 0 ${themeCssVariables.spacing[3]} 0 ${themeCssVariables.spacing[2]};
  transition: background 150ms ease;
  user-select: none;

  &:hover {
    background: ${({ transparentBackground }) =>
      transparentBackground
        ? 'transparent'
        : themeCssVariables.background.primaryInvertedHover};
  }
`;
