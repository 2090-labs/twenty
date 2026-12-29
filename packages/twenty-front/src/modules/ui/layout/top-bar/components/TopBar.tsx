import { styled } from '@linaria/react';
import { type ReactNode } from 'react';
import { themeCssVariables } from 'twenty-ui/theme';

type TopBarProps = {
  className?: string;
  leftComponent?: ReactNode;
  rightComponent?: ReactNode;
  bottomComponent?: ReactNode;
  displayBottomBorder?: boolean;
};

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;

  margin-left: ${themeCssVariables.spacing[4]};
`;

const StyledTopBar = styled.div`
  align-items: center;

  box-sizing: border-box;
  color: ${themeCssVariables.font.color.secondary};
  display: flex;
  flex-direction: row;
  font-weight: ${themeCssVariables.font.weight.medium};
  height: ${themeCssVariables.spacing[12]};
  justify-content: space-between;
  margin-left: ${themeCssVariables.spacing[1]};
  padding-right: ${themeCssVariables.spacing[4]};

  z-index: 7;
`;

const StyledLeftSection = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  overflow: hidden;

  /* The dropdown wrappers around the view chip must be allowed to shrink, so the name ends in an ellipsis instead of being cut */
  & > *,
  & > * > *,
  & > * > * > * {
    max-width: 100%;
    min-width: 0;
  }
`;

const StyledRightSection = styled.div`
  display: flex;
  flex-shrink: 0;
  font-weight: ${themeCssVariables.font.weight.regular};
  gap: ${themeCssVariables.spacing[2]};
`;

export const TopBar = ({
  className,
  leftComponent,
  rightComponent,
  bottomComponent,
}: TopBarProps) => (
  <StyledContainer className={className}>
    <StyledTopBar>
      <StyledLeftSection>{leftComponent}</StyledLeftSection>
      <StyledRightSection>{rightComponent}</StyledRightSection>
    </StyledTopBar>
    {bottomComponent}
  </StyledContainer>
);
